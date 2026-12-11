import type {
  MockInterviewRecord,
  PracticeQuestion,
  ResumeAnalysis,
  StudentProfile,
  StudyTask,
  WorkspaceTab,
} from '../../types/planner';

interface DashboardOverviewProps {
  profile: StudentProfile;
  resumeAnalysis: ResumeAnalysis | null;
  mockHistory: MockInterviewRecord[];
  questions: PracticeQuestion[];
  masteredIds: string[];
  studyTasks: StudyTask[];
  onSwitchTab: (tab: WorkspaceTab) => void;
  onToggleTask: (taskId: string) => void;
}

export function DashboardOverview({
  profile,
  resumeAnalysis,
  mockHistory,
  questions,
  masteredIds,
  studyTasks,
  onSwitchTab,
  onToggleTask,
}: DashboardOverviewProps) {
  const completedMinutes = studyTasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.durationMinutes, 0);
  const completedHours = (completedMinutes / 60).toFixed(1);

  const avgScore =
    mockHistory.length > 0
      ? Math.round(mockHistory.reduce((sum, m) => sum + m.overallScore, 0) / mockHistory.length)
      : 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Simple Header */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Hi, {profile.fullName.split(' ')[0]}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Preparing for <strong className="text-light-on-surface dark:text-dark-on-surface">{profile.targetRole}</strong> ({profile.difficulty})
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSwitchTab('mock')}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            record_voice_over
          </span>
          <span>Start Mock Interview</span>
        </button>
      </div>

      {/* 3 Essential Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <button
          type="button"
          onClick={() => onSwitchTab('resume')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md p-gutter-md flex flex-col gap-1.5 transition-colors cursor-pointer"
        >
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Resume Score
          </span>
          <span className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
            {resumeAnalysis ? `${resumeAnalysis.overallReadiness}%` : 'Not scanned'}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {resumeAnalysis ? 'View skills & role matches' : 'Upload resume for feedback'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSwitchTab('mock')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md p-gutter-md flex flex-col gap-1.5 transition-colors cursor-pointer"
        >
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Mock Average
          </span>
          <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {mockHistory.length > 0 ? `${avgScore}%` : '—'}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {mockHistory.length} completed · {masteredIds.length}/{questions.length} questions mastered
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSwitchTab('planner')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md p-gutter-md flex flex-col gap-1.5 transition-colors cursor-pointer"
        >
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Weekly Study Goal
          </span>
          <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {completedHours} / {profile.weeklyHoursGoal} hrs
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {studyTasks.filter((t) => t.completed).length} of {studyTasks.length} tasks done
          </span>
        </button>
      </div>

      {/* 2 Clean Action Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {/* Recent Mock Scores */}
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Recent Mock Interviews
            </h2>
            <button
              type="button"
              onClick={() => onSwitchTab('mock')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              Open Mock
            </button>
          </div>

          {mockHistory.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No mock interviews yet. Start a short 3-question round to get your first score.
            </p>
          ) : (
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {mockHistory.slice(0, 4).map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                      {m.role} · {m.roundType}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {new Date(m.date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="font-mono text-title-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                    {m.overallScore}/100
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Next Study Tasks */}
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              This Week&apos;s Plan
            </h2>
            <button
              type="button"
              onClick={() => onSwitchTab('planner')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              View Planner
            </button>
          </div>

          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {studyTasks.slice(0, 4).map((task) => (
              <label key={task.id} className="py-3 flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleTask(task.id)}
                  className="mt-1 h-4 w-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`font-body text-body-md ${
                      task.completed
                        ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {task.day} · {task.durationMinutes} min
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
