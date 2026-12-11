import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type, type Schema } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

function isValidKey(val?: string): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  return (
    trimmed.length > 0 &&
    trimmed !== 'MY_GEMINI_API_KEY' &&
    trimmed !== 'undefined' &&
    trimmed !== 'null'
  );
}

function resolveGeminiApiKey(): string | null {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.API_KEY,
  ];
  for (const candidate of candidates) {
    if (isValidKey(candidate)) {
      return candidate.trim();
    }
  }

  // Re-check local .env files in case secrets were written after initial startup
  for (const envFile of ['.env.local', '.env']) {
    const envPath = path.resolve(__dirname, envFile);
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath, override: false });
      for (const keyName of ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'API_KEY']) {
        const val = process.env[keyName];
        if (isValidKey(val)) {
          return val.trim();
        }
      }
    }
  }

  return null;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    const err = new Error(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets and restart the preview server.'
    ) as Error & { status?: number };
    err.status = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractRawErrorDetails(error: unknown): { status: number; message: string; apiStatus?: string } {
  const err = error as { status?: number; message?: string };
  let status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 500;
  let message = err?.message || 'Unexpected error communicating with AI service.';
  let apiStatus: string | undefined;

  // @google/genai often serializes Google API errors as JSON strings inside err.message
  if (message.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(message) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error) {
        if (typeof parsed.error.code === 'number') status = parsed.error.code;
        if (parsed.error.message) message = parsed.error.message;
        if (parsed.error.status) apiStatus = parsed.error.status;
      }
    } catch {
      // Keep original message if not JSON
    }
  }

  return { status, message, apiStatus };
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const { status, message, apiStatus } = extractRawErrorDetails(error);
  const lower = message.toLowerCase();

  if (lower.includes('not configured on the server') || lower.includes('not configured in environment')) {
    return { status: 500, message };
  }

  if (
    status === 401 ||
    status === 403 ||
    apiStatus === 'PERMISSION_DENIED' ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid')
  ) {
    return {
      status,
      message:
        'Your Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  if (status === 429 || apiStatus === 'RESOURCE_EXHAUSTED') {
    return {
      status: 429,
      message:
        'AI rate limit or quota reached. Please wait a moment and try again, or check your Gemini API quota in Settings > Secrets.',
    };
  }

  if (status === 503 || apiStatus === 'UNAVAILABLE') {
    return {
      status: 503,
      message:
        'The AI service is temporarily experiencing high demand. Please try again in a few seconds.',
    };
  }

  if (status === 404 || apiStatus === 'NOT_FOUND') {
    return {
      status: 404,
      message: 'The selected AI model is currently unavailable. Please try again.',
    };
  }

  return { status, message };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseJsonResponse<T>(rawText: string | undefined, fallbackValue: T): T {
  const cleaned = (rawText ?? '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) {
    return fallbackValue;
  }
  return JSON.parse(cleaned) as T;
}

async function generateStructuredJson<T>(params: {
  contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'];
  responseSchema: Schema;
  fallbackValue: T;
}): Promise<T> {
  const ai = getGeminiClient();
  const modelsToTry = [PRIMARY_MODEL, ...FALLBACK_MODELS];
  let lastError: unknown;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: {
          ...(model === PRIMARY_MODEL
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
        },
      });
      return parseJsonResponse<T>(response.text, params.fallbackValue);
    } catch (err) {
      lastError = err;
      const { status, apiStatus, message } = extractRawErrorDetails(err);
      const shouldFallback =
        status === 503 ||
        status === 502 ||
        status === 504 ||
        status === 429 ||
        status === 404 ||
        apiStatus === 'UNAVAILABLE' ||
        apiStatus === 'RESOURCE_EXHAUSTED' ||
        apiStatus === 'NOT_FOUND';

      console.error(
        `Gemini request failed (model=${model}, status=${status}, apiStatus=${apiStatus ?? 'none'}): ${message}`
      );

      if (!shouldFallback) {
        throw err;
      }
      await sleep(150);
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasKey: Boolean(resolveGeminiApiKey()),
      model: PRIMARY_MODEL,
    });
  });

  // 1. AI Resume Analyzer (supports base64 PDF or plain text)
  app.post('/api/resume/analyze', async (req, res) => {
    try {
      const { pdfBase64, fileName, resumeText } = req.body as {
        pdfBase64?: string;
        fileName?: string;
        resumeText?: string;
      };

      const cleanBase64 = pdfBase64
        ? pdfBase64.replace(/^data:application\/pdf;base64,/i, '').trim()
        : '';

      if (!cleanBase64 && (!resumeText || !resumeText.trim())) {
        res.status(400).json({ error: 'Please upload a PDF resume or paste your resume text.' });
        return;
      }

      const promptText = `You are a campus placement career advisor for MCA, B.Tech, and BCA college students and freshers.
Analyze the provided candidate resume${fileName ? ` (${fileName})` : ''}.
Extract the candidate's name (or "Student Candidate" if omitted), verify academic/education details (degree, college/stream, graduation status, projects), categorize technical skills accurately, evaluate readiness for entry-level campus placements, recommend the best matching roles among: Python Developer, Java Developer, Web Developer, Data Analyst, and Software Engineer, and provide concrete strengths and actionable resume improvement steps.`;

      const contents = cleanBase64
        ? {
            parts: [
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: cleanBase64,
                },
              },
              { text: promptText },
            ],
          }
        : `${promptText}\n\nResume Content:\n${resumeText}`;

      interface RawResumeAnalysis {
        candidateName?: string;
        educationSummary?: string;
        educationVerified?: boolean;
        overallReadiness?: number;
        summaryFeedback?: string;
        extractedSkills?: Array<{ category?: string; items?: string[] }>;
        recommendedRoles?: Array<{ role?: string; matchPercent?: number; rationale?: string }>;
        strengths?: string[];
        improvementAreas?: string[];
      }

      const parsed = await generateStructuredJson<RawResumeAnalysis>({
        contents,
        fallbackValue: {},
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            candidateName: { type: Type.STRING },
            educationSummary: { type: Type.STRING },
            educationVerified: { type: Type.BOOLEAN },
            overallReadiness: { type: Type.INTEGER },
            summaryFeedback: { type: Type.STRING },
            extractedSkills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['category', 'items'],
              },
            },
            recommendedRoles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING },
                  matchPercent: { type: Type.INTEGER },
                  rationale: { type: Type.STRING },
                },
                required: ['role', 'matchPercent', 'rationale'],
              },
            },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvementAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'candidateName',
            'educationSummary',
            'educationVerified',
            'overallReadiness',
            'summaryFeedback',
            'extractedSkills',
            'recommendedRoles',
            'strengths',
            'improvementAreas',
          ],
        },
      });

      if (!parsed || typeof parsed.overallReadiness !== 'number' || !parsed.summaryFeedback) {
        res.status(502).json({
          error: 'Could not extract structured resume feedback. Please check your resume content and try again.',
        });
        return;
      }

      res.json({
        candidateName: parsed.candidateName?.trim() || 'Student Candidate',
        educationSummary: parsed.educationSummary?.trim() || 'Education details extracted from resume',
        educationVerified: Boolean(parsed.educationVerified),
        overallReadiness: Math.min(100, Math.max(0, Math.round(parsed.overallReadiness))),
        summaryFeedback: parsed.summaryFeedback.trim(),
        extractedSkills: Array.isArray(parsed.extractedSkills)
          ? parsed.extractedSkills
              .filter((g) => g && g.category && Array.isArray(g.items) && g.items.length > 0)
              .map((g) => ({ category: String(g.category), items: g.items!.map(String) }))
          : [],
        recommendedRoles: Array.isArray(parsed.recommendedRoles)
          ? parsed.recommendedRoles
              .filter((r) => r && r.role)
              .map((r) => ({
                role: String(r.role),
                matchPercent: Math.min(100, Math.max(0, Math.round(Number(r.matchPercent) || 70))),
                rationale: String(r.rationale || ''),
              }))
          : [],
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String) : [],
        improvementAreas: Array.isArray(parsed.improvementAreas)
          ? parsed.improvementAreas.map(String)
          : [],
      });
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 2. Role-Based Practice Question Generator
  app.post('/api/questions/generate', async (req, res) => {
    try {
      const {
        role = 'Software Engineer',
        difficulty = 'Fresher',
        roundType = 'Technical',
        resumeSkills,
        count = 4,
      } = (req.body || {}) as {
        role?: string;
        difficulty?: string;
        roundType?: string;
        resumeSkills?: string[];
        count?: number;
      };

      const safeCount = Math.min(Math.max(Number(count) || 4, 1), 8);
      const skillsContext =
        Array.isArray(resumeSkills) && resumeSkills.length > 0
          ? `Tailor where relevant to the student's known skills: ${resumeSkills.slice(0, 12).join(', ')}.`
          : '';

      const rawList = await generateStructuredJson<
        Array<{
          topic: string;
          prompt: string;
          hints: string[];
          modelAnswer: string;
          keyPoints: string[];
        }>
      >({
        contents: `Generate ${safeCount} realistic campus placement interview questions for an MCA/B.Tech/BCA student.
Target Role: ${role}
Experience Level: ${difficulty}
Round Type: ${roundType}
${skillsContext}
Include a concise topic label, clear question prompt, 2 helpful hints, a structured model answer (using STAR method if HR Behavioral, or clear code/concept explanation if Technical), and 3 key evaluation bullet points.`,
        fallbackValue: [],
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              prompt: { type: Type.STRING },
              hints: { type: Type.ARRAY, items: { type: Type.STRING } },
              modelAnswer: { type: Type.STRING },
              keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['topic', 'prompt', 'hints', 'modelAnswer', 'keyPoints'],
          },
        },
      });

      if (!Array.isArray(rawList) || rawList.length === 0) {
        res.status(502).json({
          error: 'The AI service returned an empty question list. Please try again.',
        });
        return;
      }

      const questions = rawList.map((q, idx) => ({
        id: `ai-${Date.now()}-${idx}`,
        role,
        difficulty,
        roundType,
        topic: q.topic || 'General',
        prompt: q.prompt,
        hints: Array.isArray(q.hints) ? q.hints : [],
        modelAnswer: q.modelAnswer || '',
        keyPoints: Array.isArray(q.keyPoints) ? q.keyPoints : [],
        isAiGenerated: true,
      }));

      res.json({ questions });
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 3. Practice Answer Quick AI Feedback
  app.post('/api/questions/feedback', async (req, res) => {
    try {
      const { questionPrompt, modelAnswer, userAnswer, role, difficulty } = req.body as {
        questionPrompt: string;
        modelAnswer: string;
        userAnswer: string;
        role: string;
        difficulty: string;
      };

      if (!userAnswer || userAnswer.trim().length < 5) {
        res.status(400).json({ error: 'Please write an answer before requesting feedback.' });
        return;
      }

      const feedback = await generateStructuredJson({
        contents: `Evaluate this student's interview practice answer for a ${difficulty} ${role} role.
Question: ${questionPrompt}
Reference Model Answer: ${modelAnswer}
Student Answer: ${userAnswer}
Provide a fair score (0-100), what they did well, concrete clarity/structure suggestions, and any missing key concepts.`,
        fallbackValue: {},
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['score', 'strengths', 'suggestions', 'missingConcepts'],
        },
      });

      res.json(feedback);
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 4. Mock Interview Session Start
  app.post('/api/interview/start', async (req, res) => {
    try {
      const { role, difficulty, roundType, questionCount = 3, resumeSkills } = req.body as {
        role: string;
        difficulty: string;
        roundType: string;
        questionCount?: number;
        resumeSkills?: string[];
      };

      const safeCount = Math.min(Math.max(Number(questionCount) || 3, 2), 6);
      const skillsNote =
        Array.isArray(resumeSkills) && resumeSkills.length > 0
          ? `Student resume includes: ${resumeSkills.slice(0, 10).join(', ')}. Include at least one question connecting their background.`
          : '';

      const items = await generateStructuredJson({
        contents: `Create a ${safeCount}-question campus placement mock interview for a ${difficulty} ${role} candidate in a ${roundType} round.
${skillsNote}
Progress from foundational to applied scenario questions. Keep prompts clear and interview-realistic.`,
        fallbackValue: [],
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              question: { type: Type.STRING },
              expectedFocus: { type: Type.STRING },
            },
            required: ['topic', 'question', 'expectedFocus'],
          },
        },
      });

      res.json({ questions: items });
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 5. Mock Interview Evaluation
  app.post('/api/interview/evaluate', async (req, res) => {
    try {
      const { role, difficulty, roundType, qaPairs } = req.body as {
        role: string;
        difficulty: string;
        roundType: string;
        qaPairs: Array<{ question: string; topic: string; answer: string }>;
      };

      if (!qaPairs || qaPairs.length === 0) {
        res.status(400).json({ error: 'No interview answers provided for evaluation.' });
        return;
      }

      const transcript = qaPairs
        .map(
          (item, idx) =>
            `Q${idx + 1} [${item.topic}]: ${item.question}\nCandidate Answer: ${item.answer.trim() || '(No answer submitted)'}`
        )
        .join('\n\n');

      const evaluation = await generateStructuredJson({
        contents: `You are a senior technical & HR campus placement interviewer evaluating a ${difficulty} ${role} (${roundType} round) mock interview.
Evaluate each answer honestly (give low scores for blank or superficial answers, high scores for accurate, structured answers with examples).
Provide overall scores (0-100), weak topics to revise, a concise executive summary, and per-question feedback with clarity tips and a crisp structured model answer.

Transcript:
${transcript}`,
        fallbackValue: {},
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            technicalAccuracy: { type: Type.INTEGER },
            clarityStructure: { type: Type.INTEGER },
            completeness: { type: Type.INTEGER },
            weakTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            summaryFeedback: { type: Type.STRING },
            perQuestionFeedback: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  feedback: { type: Type.STRING },
                  clarityTip: { type: Type.STRING },
                  modelAnswer: { type: Type.STRING },
                },
                required: ['question', 'topic', 'score', 'feedback', 'clarityTip', 'modelAnswer'],
              },
            },
          },
          required: [
            'overallScore',
            'technicalAccuracy',
            'clarityStructure',
            'completeness',
            'weakTopics',
            'summaryFeedback',
            'perQuestionFeedback',
          ],
        },
      });

      res.json(evaluation);
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  // 6. Weekly Study Planner Generator
  app.post('/api/planner/generate', async (req, res) => {
    try {
      const { targetRole, difficulty, weakTopics, weeklyHoursGoal, degreeTrack } = req.body as {
        targetRole: string;
        difficulty: string;
        weakTopics: string[];
        weeklyHoursGoal: number;
        degreeTrack: string;
      };

      const items = await generateStructuredJson<
        Array<{
          day: string;
          title: string;
          topic: string;
          category: string;
          durationMinutes: number;
          priority: string;
        }>
      >({
        contents: `Design a practical 7-day (Monday to Sunday) campus placement study plan for a ${degreeTrack} student targeting a ${difficulty} ${targetRole} role.
Target Weekly Study Hours: ${weeklyHoursGoal} hours (${Math.round(weeklyHoursGoal * 60)} minutes total across the week).
Priority Weak Topics to strengthen: ${weakTopics.length > 0 ? weakTopics.join(', ') : 'Core DSA, SQL, and Behavioral STAR storytelling'}.
Create 7 to 10 concrete, focused study blocks distributed across Monday through Sunday. Each block should have a realistic duration in minutes (30 to 90), priority (High, Medium, Low), category (Technical, Practice, Mock, HR), and clear action title.`,
        fallbackValue: [],
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING },
              title: { type: Type.STRING },
              topic: { type: Type.STRING },
              category: { type: Type.STRING },
              durationMinutes: { type: Type.INTEGER },
              priority: { type: Type.STRING },
            },
            required: ['day', 'title', 'topic', 'category', 'durationMinutes', 'priority'],
          },
        },
      });

      const tasks = items.map((item, idx) => ({
        id: `plan-${Date.now()}-${idx}`,
        day: item.day,
        title: item.title,
        topic: item.topic,
        category: item.category,
        durationMinutes: item.durationMinutes,
        priority: item.priority,
        completed: false,
      }));

      res.json({ tasks });
    } catch (error) {
      const { status, message } = formatGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `AI Interview Planner server listening on http://0.0.0.0:${PORT} (Gemini key configured: ${Boolean(resolveGeminiApiKey())})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
