import type {
  DifficultyLevel,
  MockInterviewRecord,
  MockQuestionItem,
  PracticeQuestion,
  QuestionFeedback,
  ResumeAnalysis,
  RoundType,
  StudyTask,
  TargetRole,
} from '../types/planner';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function analyzeResumeApi(payload: {
  pdfBase64?: string;
  fileName?: string;
  resumeText?: string;
}): Promise<ResumeAnalysis> {
  const result = await postJson<Omit<ResumeAnalysis, 'fileName' | 'analyzedAt'>>(
    '/api/resume/analyze',
    payload
  );
  return {
    ...result,
    fileName: payload.fileName || 'Pasted_Resume.txt',
    analyzedAt: new Date().toISOString(),
  };
}

export async function generateQuestionsApi(payload: {
  role: TargetRole | string;
  difficulty: DifficultyLevel | string;
  roundType: RoundType | string;
  resumeSkills?: string[];
  count?: number;
}): Promise<PracticeQuestion[]> {
  const result = await postJson<{ questions: PracticeQuestion[] }>('/api/questions/generate', payload);
  return result.questions;
}

export async function evaluatePracticeAnswerApi(payload: {
  questionPrompt: string;
  modelAnswer: string;
  userAnswer: string;
  role: string;
  difficulty: string;
}): Promise<QuestionFeedback> {
  return postJson<QuestionFeedback>('/api/questions/feedback', payload);
}

export async function startMockInterviewApi(payload: {
  role: TargetRole;
  difficulty: DifficultyLevel;
  roundType: RoundType;
  questionCount: number;
  resumeSkills?: string[];
}): Promise<MockQuestionItem[]> {
  const result = await postJson<{ questions: MockQuestionItem[] }>('/api/interview/start', payload);
  return result.questions;
}

export async function evaluateMockInterviewApi(payload: {
  role: TargetRole;
  difficulty: DifficultyLevel;
  roundType: RoundType;
  qaPairs: Array<{ question: string; topic: string; answer: string }>;
}): Promise<Omit<MockInterviewRecord, 'id' | 'date' | 'role' | 'difficulty' | 'roundType' | 'durationSeconds'>> {
  return postJson('/api/interview/evaluate', payload);
}

export async function generateStudyPlanApi(payload: {
  targetRole: TargetRole;
  difficulty: DifficultyLevel;
  weakTopics: string[];
  weeklyHoursGoal: number;
  degreeTrack: string;
}): Promise<StudyTask[]> {
  const result = await postJson<{ tasks: StudyTask[] }>('/api/planner/generate', payload);
  return result.tasks;
}
