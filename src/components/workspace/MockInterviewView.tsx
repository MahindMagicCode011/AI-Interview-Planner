import { useEffect, useState } from 'react';
import { ROUND_TYPES, TARGET_ROLES } from '../../data/starterData';
import { evaluateMockInterviewApi, startMockInterviewApi } from '../../lib/api';
import type {
  DifficultyLevel,
  MockInterviewRecord,
  MockQuestionItem,
  RoundType,
  TargetRole,
} from '../../types/planner';

interface MockInterviewViewProps {
  defaultRole: TargetRole;
  defaultDifficulty: DifficultyLevel;
  resumeSkills: string[];
  mockHistory: MockInterviewRecord[];
  onSaveSession: (record: MockInterviewRecord) => void;
  onPlanWeakTopics: (weakTopics: string[]) => void;
}

type SessionPhase = 'setup' | 'active' | 'report';

export function MockInterviewView({
  defaultRole,
  defaultDifficulty,
  resumeSkills,
  mockHistory,
  onSaveSession,
  onPlanWeakTopics,
}: MockInterviewViewProps) {
  const [phase, setPhase] = useState<SessionPhase>('setup');
  const [role, setRole] = useState<TargetRole>(defaultRole);
  const [roundType, setRoundType] = useState<RoundType>('Technical');
  const [questionCount, setQuestionCount] = useState<number>(3);

  const [questions, setQuestions] = useState<MockQuestionItem[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const [activeReport, setActiveReport] = useState<MockInterviewRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalBudgetSeconds = questionCount * 180;

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const formatTimer = (secs: number) => {
    const abs = Math.max(0, secs);
    const mins = Math.floor(abs / 60);
    const rem = abs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleStartMock = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const qs = await startMockInterviewApi({
        role,
        difficulty: defaultDifficulty,
        roundType,
        questionCount,
        resumeSkills,
      });
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(''));
      setCurrentIdx(0);
      setSecondsElapsed(0);
      setPhase('active');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start mock interview.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitMock = async () => {
    setErrorMsg(null);
    setEvaluating(true);
    try {
      const qaPairs = questions.map((q, idx) => ({
        question: q.question,
        topic: q.topic,
        answer: answers[idx] || '',
      }));

      const evalResult = await evaluateMockInterviewApi({
        role,
        difficulty: defaultDifficulty,
        roundType,
        qaPairs,
      });

      const record: MockInterviewRecord = {
        id: `mock-${Date.now()}`,
        date: new Date().toISOString(),
        role,
        difficulty: defaultDifficulty,
        roundType,
        durationSeconds: Math.max(15, secondsElapsed),
        ...evalResult,
      };

      onSaveSession(record);
      setActiveReport(record);
      setPhase('report');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to evaluate mock interview.');
    } finally {
      setEvaluating(false);
    }
  };

  const remainingSeconds = totalBudgetSeconds - secondsElapsed;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {errorMsg && (
        <div
          role="alert"
          className="px-gutter-md py-3 rounded bg-light-error-container text-light-on-error-container border border-light-error/30 flex items-center gap-2 font-body text-body-md"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            error
          </span>
          <span>{errorMsg}</span>
        </div>
      )}

      {phase === 'setup' && (
        <>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                AI Mock Interview
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Choose your role and round type, answer the questions, and get instant AI scores and model answers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="mock-role" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Target Role
                </label>
                <select
                  id="mock-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as TargetRole)}
                  className="px-3 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                >
                  {TARGET_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="mock-round" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Round Type
                </label>
                <select
                  id="mock-round"
                  value={roundType}
                  onChange={(e) => setRoundType(e.target.value as RoundType)}
                  className="px-3 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                >
                  {ROUND_TYPES.map((rt) => (
                    <option key={rt} value={rt}>
                      {rt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="mock-count" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Questions
                </label>
                <select
                  id="mock-count"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="px-3 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                >
                  <option value={3}>3 Questions (9 min)</option>
                  <option value={5}>5 Questions (15 min)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                disabled={loading}
                onClick={handleStartMock}
                className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {loading ? 'hourglass_top' : 'play_arrow'}
                </span>
                <span>{loading ? 'Starting...' : 'Start Interview'}</span>
              </button>
            </div>
          </div>

          {/* Past Sessions */}
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Past Sessions
            </h2>
            {mockHistory.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Your completed mock interviews will appear here.
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {mockHistory.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {item.role} · {item.roundType}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {new Date(item.date).toLocaleDateString()} · {Math.round(item.durationSeconds / 60)} min
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-mono text-title-md text-light-primary dark:text-dark-primary tabular-nums">
                        {item.overallScore}/100
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveReport(item);
                          setPhase('report');
                        }}
                        className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
                      >
                        View Feedback
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {phase === 'active' && questions[currentIdx] && (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <p className="font-label text-label-md text-light-primary dark:text-dark-primary">
                {role} · {roundType}
              </p>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                Question {currentIdx + 1} of {questions.length}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md tabular-nums flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  timer
                </span>
                <span>{remainingSeconds >= 0 ? formatTimer(remainingSeconds) : `+${formatTimer(-remainingSeconds)}`}</span>
              </div>

              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md hover:text-light-on-surface cursor-pointer"
              >
                Exit
              </button>
            </div>
          </div>

          <p className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface pt-1">
            {questions[currentIdx].question}
          </p>

          <textarea
            rows={7}
            value={answers[currentIdx] || ''}
            onChange={(e) => {
              const copy = [...answers];
              copy[currentIdx] = e.target.value;
              setAnswers(copy);
            }}
            placeholder="Write your answer clearly..."
            className="w-full px-3 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
          />

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                disabled={evaluating}
                onClick={handleSubmitMock}
                className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
              >
                <span>{evaluating ? 'Scoring...' : 'Submit Interview'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {phase === 'report' && activeReport && (
        <div className="flex flex-col gap-gutter-lg">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeReport.role} · {activeReport.roundType} · {new Date(activeReport.date).toLocaleDateString()}
                </p>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Score: <span className="text-light-primary dark:text-dark-primary tabular-nums">{activeReport.overallScore}/100</span>
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
              >
                New Mock Interview
              </button>
            </div>

            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {activeReport.summaryFeedback}
            </p>

            {activeReport.weakTopics.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <strong className="text-light-on-surface dark:text-dark-on-surface font-title">Topics to review:</strong>{' '}
                  {activeReport.weakTopics.join(', ')}
                </p>
                <button
                  type="button"
                  onClick={() => onPlanWeakTopics(activeReport.weakTopics)}
                  className="px-3 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer whitespace-nowrap"
                >
                  Add to Study Plan
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-gutter-md">
            {activeReport.perQuestionFeedback.map((item, idx) => (
              <div
                key={idx}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {idx + 1}. {item.question}
                  </h3>
                  <span className="font-mono text-title-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                    {item.score}/100
                  </span>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.feedback} {item.clarityTip}
                </p>

                <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                  <p className="font-label text-label-md text-light-primary dark:text-dark-primary mb-1">
                    Model Answer
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-pre-line">
                    {item.modelAnswer}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
