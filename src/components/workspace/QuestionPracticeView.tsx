import { useMemo, useState } from 'react';
import { DIFFICULTIES, ROUND_TYPES, TARGET_ROLES } from '../../data/starterData';
import { evaluatePracticeAnswerApi, generateQuestionsApi } from '../../lib/api';
import type {
  DifficultyLevel,
  PracticeQuestion,
  QuestionFeedback,
  TargetRole,
} from '../../types/planner';

interface QuestionPracticeViewProps {
  questions: PracticeQuestion[];
  masteredIds: string[];
  defaultRole: TargetRole;
  defaultDifficulty: DifficultyLevel;
  resumeSkills: string[];
  onAddQuestions: (newQuestions: PracticeQuestion[]) => void;
  onToggleMastered: (id: string) => void;
}

export function QuestionPracticeView({
  questions,
  masteredIds,
  defaultRole,
  defaultDifficulty,
  resumeSkills,
  onAddQuestions,
  onToggleMastered,
}: QuestionPracticeViewProps) {
  const [roleFilter, setRoleFilter] = useState<string>(defaultRole);
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [roundFilter, setRoundFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string | null>(questions[0]?.id ?? null);

  const [showSolution, setShowSolution] = useState(false);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [feedback, setFeedback] = useState<QuestionFeedback | null>(null);

  const [generating, setGenerating] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (roleFilter !== 'All' && q.role !== roleFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (roundFilter !== 'All' && q.roundType !== roundFilter) return false;
      return true;
    });
  }, [questions, roleFilter, difficultyFilter, roundFilter]);

  const activeQuestion =
    filteredQuestions.find((q) => q.id === selectedId) || filteredQuestions[0] || null;

  const handleSelectQuestion = (q: PracticeQuestion) => {
    setSelectedId(q.id);
    setShowSolution(false);
    setDraftAnswer('');
    setFeedback(null);
    setErrorMsg(null);
  };

  const handleGenerateMore = async () => {
    setErrorMsg(null);
    setGenerating(true);
    try {
      const targetRole = roleFilter === 'All' ? defaultRole : roleFilter;
      const targetDifficulty = difficultyFilter === 'All' ? defaultDifficulty : difficultyFilter;
      const targetRound = roundFilter === 'All' ? 'Technical' : roundFilter;

      const generated = await generateQuestionsApi({
        role: targetRole,
        difficulty: targetDifficulty,
        roundType: targetRound,
        resumeSkills,
        count: 4,
      });

      onAddQuestions(generated);
      if (generated[0]) {
        handleSelectQuestion(generated[0]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not generate questions.');
    } finally {
      setGenerating(false);
    }
  };

  const handleEvaluateAnswer = async () => {
    if (!activeQuestion) return;
    if (draftAnswer.trim().length < 5) {
      setErrorMsg('Write a short answer before checking.');
      return;
    }
    setErrorMsg(null);
    setEvaluating(true);
    try {
      const res = await evaluatePracticeAnswerApi({
        questionPrompt: activeQuestion.prompt,
        modelAnswer: activeQuestion.modelAnswer,
        userAnswer: draftAnswer,
        role: activeQuestion.role,
        difficulty: activeQuestion.difficulty,
      });
      setFeedback(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Simple Filter Bar */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Question Practice
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pick a role and round type, practice your response, and compare with the model answer.
            </p>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateMore}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {generating ? 'hourglass_top' : 'auto_awesome'}
            </span>
            <span>{generating ? 'Generating...' : 'New AI Questions'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
          >
            <option value="All">All Roles</option>
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by round type"
            value={roundFilter}
            onChange={(e) => setRoundFilter(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
          >
            <option value="All">All Rounds</option>
            {ROUND_TYPES.map((rt) => (
              <option key={rt} value={rt}>
                {rt}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
          >
            <option value="All">All Levels</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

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

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden">
          <div className="px-gutter-md py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
              Questions
            </span>
            <span className="font-mono text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {filteredQuestions.length}
            </span>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="p-gutter-lg text-center flex flex-col items-center gap-3">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No questions match these filters.
              </p>
              <button
                type="button"
                onClick={handleGenerateMore}
                className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
              >
                Generate Questions
              </button>
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-[520px] overflow-y-auto">
              {filteredQuestions.map((q) => {
                const isSelected = activeQuestion?.id === q.id;
                const isMastered = masteredIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleSelectQuestion(q)}
                    className={`w-full text-left px-gutter-md py-3 transition-colors cursor-pointer flex flex-col gap-1 ${
                      isSelected
                        ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high'
                        : 'hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span>{q.topic}</span>
                      {isMastered && (
                        <span className="text-success font-label text-label-sm">Done</span>
                      )}
                    </div>
                    <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface line-clamp-2">
                      {q.prompt}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          {activeQuestion ? (
            <>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeQuestion.role} · {activeQuestion.roundType} · {activeQuestion.difficulty}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleMastered(activeQuestion.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded border font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                    masteredIds.includes(activeQuestion.id)
                      ? 'bg-success-container text-on-success-container border-success/30'
                      : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  <span>{masteredIds.includes(activeQuestion.id) ? 'Mastered' : 'Mark Done'}</span>
                </button>
              </div>

              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                {activeQuestion.prompt}
              </h2>

              <textarea
                rows={4}
                value={draftAnswer}
                onChange={(e) => setDraftAnswer(e.target.value)}
                placeholder="Write your answer here..."
                className="w-full px-3 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={evaluating}
                  onClick={handleEvaluateAnswer}
                  className="inline-flex items-center gap-2 px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <span>{evaluating ? 'Checking...' : 'Check Answer'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSolution((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
                >
                  <span>{showSolution ? 'Hide Model Answer' : 'Show Model Answer'}</span>
                </button>
              </div>

              {feedback && (
                <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                      AI Feedback
                    </span>
                    <span className="font-mono text-title-sm text-light-primary dark:text-dark-primary tabular-nums">
                      {feedback.score}/100
                    </span>
                  </div>
                  <ul className="list-disc pl-5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant space-y-1">
                    {feedback.strengths.slice(0, 2).map((s, i) => (
                      <li key={`s-${i}`}>{s}</li>
                    ))}
                    {feedback.suggestions.slice(0, 2).map((s, i) => (
                      <li key={`tip-${i}`}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {showSolution && (
                <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
                  <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                    Model Answer
                  </span>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-pre-line">
                    {activeQuestion.modelAnswer}
                  </p>
                </div>
              )}
            </>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select a question on the left to begin.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
