import { useState } from 'react';
import { TARGET_ROLES } from '../data/starterData';
import type {
  AppRoute,
  MockInterviewRecord,
  PracticeQuestion,
  ResumeAnalysis,
  StudentProfile,
  StudyTask,
  TargetRole,
  WorkspaceTab,
} from '../types/planner';
import { DashboardOverview } from './workspace/DashboardOverview';
import { MockInterviewView } from './workspace/MockInterviewView';
import { QuestionPracticeView } from './workspace/QuestionPracticeView';
import { ResumeAnalyzerView } from './workspace/ResumeAnalyzerView';
import { StudyPlannerView } from './workspace/StudyPlannerView';

interface StudentWorkspaceProps {
  profile: StudentProfile;
  activeTab: WorkspaceTab;
  darkMode: boolean;
  resumeAnalysis: ResumeAnalysis | null;
  questions: PracticeQuestion[];
  masteredIds: string[];
  mockHistory: MockInterviewRecord[];
  studyTasks: StudyTask[];
  onSwitchTab: (tab: WorkspaceTab) => void;
  onNavigate: (route: AppRoute) => void;
  onToggleDarkMode: () => void;
  onUpdateTargetRole: (role: TargetRole) => void;
  onAnalysisComplete: (analysis: ResumeAnalysis) => void;
  onAddQuestions: (items: PracticeQuestion[]) => void;
  onToggleMastered: (id: string) => void;
  onSaveMockSession: (record: MockInterviewRecord) => void;
  onToggleTask: (id: string) => void;
  onAddTask: (task: StudyTask) => void;
  onDeleteTask: (id: string) => void;
  onReplaceTasks: (tasks: StudyTask[]) => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string; icon: string }> = [
  { id: 'overview', label: 'Dashboard', icon: 'dashboard' },
  { id: 'resume', label: 'Resume Analyzer', icon: 'description' },
  { id: 'practice', label: 'Question Practice', icon: 'quiz' },
  { id: 'mock', label: 'Mock Interviews', icon: 'record_voice_over' },
  { id: 'planner', label: 'Study Planner', icon: 'monitoring' },
];

export function StudentWorkspace({
  profile,
  activeTab,
  darkMode,
  resumeAnalysis,
  questions,
  masteredIds,
  mockHistory,
  studyTasks,
  onSwitchTab,
  onNavigate,
  onToggleDarkMode,
  onUpdateTargetRole,
  onAnalysisComplete,
  onAddQuestions,
  onToggleMastered,
  onSaveMockSession,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onReplaceTasks,
  onSignOut,
}: StudentWorkspaceProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const resumeSkills = resumeAnalysis
    ? resumeAnalysis.extractedSkills.flatMap((g) => g.items)
    : [];

  const activeNavLabel = NAV_ITEMS.find((item) => item.id === activeTab)?.label || 'Dashboard';

  const handlePlanWeakTopics = (weakTopics: string[]) => {
    const newBlocks: StudyTask[] = weakTopics.slice(0, 3).map((topic, idx) => ({
      id: `weak-${Date.now()}-${idx}`,
      day: ['Wednesday', 'Friday', 'Saturday'][idx % 3],
      title: `Revise & practice: ${topic}`,
      topic,
      category: 'Technical',
      durationMinutes: 60,
      priority: 'High',
      completed: false,
    }));
    onReplaceTasks([...newBlocks, ...studyTasks]);
    onSwitchTab('planner');
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <div className="h-16 px-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="flex items-center gap-gutter-sm cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  psychology
                </span>
              </span>
              <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                AI Interview Planner
              </span>
            </button>
          </div>

          <nav aria-label="Workspace navigation" className="p-gutter-sm flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSwitchTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Profile Footer */}
        <div className="p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div>
            <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
              {profile.fullName}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {profile.degreeTrack} · {profile.email}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="flex-1 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md hover:text-light-primary cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="flex-1 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md hover:text-light-error cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between p-gutter-md">
            <div>
              <div className="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  AI Interview Planner
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <nav className="mt-gutter-md flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSwitchTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('landing')}
                className="flex-1 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
              >
                Landing Page
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="flex-1 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-20 h-16 px-gutter-md lg:px-gutter-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="flex items-center gap-2 text-body-md truncate">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:inline">
                Student Workspace
              </span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                {activeNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <select
              aria-label="Target role"
              value={profile.targetRole}
              onChange={(e) => onUpdateTargetRole(e.target.value as TargetRole)}
              className="hidden sm:block px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md"
            >
              {TARGET_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              onClick={onToggleDarkMode}
              className="w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface inline-flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <DashboardOverview
              profile={profile}
              resumeAnalysis={resumeAnalysis}
              mockHistory={mockHistory}
              questions={questions}
              masteredIds={masteredIds}
              studyTasks={studyTasks}
              onSwitchTab={onSwitchTab}
              onToggleTask={onToggleTask}
            />
          )}

          {activeTab === 'resume' && (
            <ResumeAnalyzerView
              analysis={resumeAnalysis}
              onAnalysisComplete={onAnalysisComplete}
              onSelectRecommendedRole={(role) => {
                onUpdateTargetRole(role);
                onSwitchTab('practice');
              }}
            />
          )}

          {activeTab === 'practice' && (
            <QuestionPracticeView
              questions={questions}
              masteredIds={masteredIds}
              defaultRole={profile.targetRole}
              defaultDifficulty={profile.difficulty}
              resumeSkills={resumeSkills}
              onAddQuestions={onAddQuestions}
              onToggleMastered={onToggleMastered}
            />
          )}

          {activeTab === 'mock' && (
            <MockInterviewView
              defaultRole={profile.targetRole}
              defaultDifficulty={profile.difficulty}
              resumeSkills={resumeSkills}
              mockHistory={mockHistory}
              onSaveSession={onSaveMockSession}
              onPlanWeakTopics={handlePlanWeakTopics}
            />
          )}

          {activeTab === 'planner' && (
            <StudyPlannerView
              profile={profile}
              tasks={studyTasks}
              mockHistory={mockHistory}
              onToggleTask={onToggleTask}
              onAddTask={onAddTask}
              onDeleteTask={onDeleteTask}
              onReplaceTasks={onReplaceTasks}
            />
          )}
        </main>
      </div>
    </div>
  );
}
