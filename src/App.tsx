import { useEffect, useState } from 'react';
import { AuthPages } from './components/AuthPages';
import { LandingPage } from './components/LandingPage';
import { StudentWorkspace } from './components/StudentWorkspace';
import {
  DEFAULT_STUDENT_PROFILE,
  STARTER_MOCK_HISTORY,
  STARTER_QUESTIONS,
  STARTER_RESUME_ANALYSIS,
  STARTER_STUDY_TASKS,
} from './data/starterData';
import type {
  AppRoute,
  MockInterviewRecord,
  PracticeQuestion,
  ResumeAnalysis,
  StudentProfile,
  StudyTask,
  TargetRole,
  WorkspaceTab,
} from './types/planner';

const STORAGE_KEY = 'ai_interview_planner_state_v1';

interface StoredAccount extends StudentProfile {
  password: string;
}

interface PersistedState {
  route: AppRoute;
  activeTab: WorkspaceTab;
  darkMode: boolean;
  isAuthenticated: boolean;
  profile: StudentProfile;
  accounts: StoredAccount[];
  resumeAnalysis: ResumeAnalysis | null;
  questions: PracticeQuestion[];
  masteredIds: string[];
  mockHistory: MockInterviewRecord[];
  studyTasks: StudyTask[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        route: parsed.route || 'landing',
        activeTab: parsed.activeTab || 'overview',
        darkMode: Boolean(parsed.darkMode),
        isAuthenticated: Boolean(parsed.isAuthenticated),
        profile: parsed.profile || DEFAULT_STUDENT_PROFILE,
        accounts: parsed.accounts || [
          { ...DEFAULT_STUDENT_PROFILE, password: 'password123' },
        ],
        resumeAnalysis:
          parsed.resumeAnalysis !== undefined
            ? parsed.resumeAnalysis
            : STARTER_RESUME_ANALYSIS,
        questions:
          parsed.questions && parsed.questions.length > 0
            ? parsed.questions
            : STARTER_QUESTIONS,
        masteredIds: parsed.masteredIds || ['q-py-1', 'q-swe-1'],
        mockHistory:
          parsed.mockHistory !== undefined
            ? parsed.mockHistory
            : STARTER_MOCK_HISTORY,
        studyTasks:
          parsed.studyTasks && parsed.studyTasks.length > 0
            ? parsed.studyTasks
            : STARTER_STUDY_TASKS,
      };
    }
  } catch {
    // Fallback to clean starter state
  }

  return {
    route: 'landing',
    activeTab: 'overview',
    darkMode: false,
    isAuthenticated: false,
    profile: DEFAULT_STUDENT_PROFILE,
    accounts: [{ ...DEFAULT_STUDENT_PROFILE, password: 'password123' }],
    resumeAnalysis: STARTER_RESUME_ANALYSIS,
    questions: STARTER_QUESTIONS,
    masteredIds: ['q-py-1', 'q-swe-1'],
    mockHistory: STARTER_MOCK_HISTORY,
    studyTasks: STARTER_STUDY_TASKS,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode && state.route === 'dashboard') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode, state.route]);

  const handleNavigate = (route: AppRoute, tab?: WorkspaceTab) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setState((prev) => ({
      ...prev,
      route,
      activeTab: tab || prev.activeTab,
      isAuthenticated: route === 'dashboard' ? true : prev.isAuthenticated,
    }));
  };

  const handleLogin = (email: string, password: string) => {
    const match = state.accounts.find(
      (acc) => acc.email.toLowerCase() === email.toLowerCase() && acc.password === password
    );
    if (!match) {
      return {
        ok: false,
        error: 'Email or password did not match. Try registering or use the Demo Student Profile.',
      };
    }
    const { password: _pwd, ...profile } = match;
    setState((prev) => ({
      ...prev,
      profile,
      isAuthenticated: true,
      route: 'dashboard',
      activeTab: 'overview',
    }));
    return { ok: true };
  };

  const handleRegister = (
    payload: Omit<StudentProfile, 'id'> & { password: string }
  ) => {
    const exists = state.accounts.some(
      (acc) => acc.email.toLowerCase() === payload.email.toLowerCase()
    );
    if (exists) {
      return {
        ok: false,
        error: 'An account with this email already exists. Please sign in instead.',
      };
    }
    const newAccount: StoredAccount = {
      ...payload,
      id: `student-${Date.now()}`,
    };
    const { password: _pwd, ...profile } = newAccount;
    setState((prev) => ({
      ...prev,
      accounts: [...prev.accounts, newAccount],
      profile,
      isAuthenticated: true,
      route: 'dashboard',
      activeTab: 'overview',
    }));
    return { ok: true };
  };

  const handleDemoLogin = () => {
    setState((prev) => ({
      ...prev,
      profile: DEFAULT_STUDENT_PROFILE,
      isAuthenticated: true,
      route: 'dashboard',
      activeTab: 'overview',
    }));
  };

  const handleSignOut = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      route: 'landing',
      darkMode: false,
    }));
  };

  if (state.route === 'login' || state.route === 'register') {
    return (
      <AuthPages
        mode={state.route}
        onNavigate={handleNavigate}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDemoLogin={handleDemoLogin}
      />
    );
  }

  if (state.route === 'dashboard') {
    return (
      <StudentWorkspace
        profile={state.profile}
        activeTab={state.activeTab}
        darkMode={state.darkMode}
        resumeAnalysis={state.resumeAnalysis}
        questions={state.questions}
        masteredIds={state.masteredIds}
        mockHistory={state.mockHistory}
        studyTasks={state.studyTasks}
        onSwitchTab={(tab) => setState((prev) => ({ ...prev, activeTab: tab }))}
        onNavigate={handleNavigate}
        onToggleDarkMode={() => setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
        onUpdateTargetRole={(targetRole: TargetRole) =>
          setState((prev) => ({
            ...prev,
            profile: { ...prev.profile, targetRole },
          }))
        }
        onAnalysisComplete={(resumeAnalysis) =>
          setState((prev) => ({ ...prev, resumeAnalysis }))
        }
        onAddQuestions={(items) =>
          setState((prev) => ({ ...prev, questions: [...items, ...prev.questions] }))
        }
        onToggleMastered={(id) =>
          setState((prev) => ({
            ...prev,
            masteredIds: prev.masteredIds.includes(id)
              ? prev.masteredIds.filter((x) => x !== id)
              : [...prev.masteredIds, id],
          }))
        }
        onSaveMockSession={(record) =>
          setState((prev) => ({
            ...prev,
            mockHistory: [record, ...prev.mockHistory],
          }))
        }
        onToggleTask={(id) =>
          setState((prev) => ({
            ...prev,
            studyTasks: prev.studyTasks.map((t) =>
              t.id === id ? { ...t, completed: !t.completed } : t
            ),
          }))
        }
        onAddTask={(task) =>
          setState((prev) => ({ ...prev, studyTasks: [...prev.studyTasks, task] }))
        }
        onDeleteTask={(id) =>
          setState((prev) => ({
            ...prev,
            studyTasks: prev.studyTasks.filter((t) => t.id !== id),
          }))
        }
        onReplaceTasks={(studyTasks) => setState((prev) => ({ ...prev, studyTasks }))}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <LandingPage
      onNavigate={handleNavigate}
      isAuthenticated={state.isAuthenticated}
    />
  );
}
