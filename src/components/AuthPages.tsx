import { useState, type FormEvent } from 'react';
import { TARGET_ROLES } from '../data/starterData';
import type {
  AppRoute,
  StudentProfile,
  TargetRole,
  WorkspaceTab,
} from '../types/planner';

interface AuthPagesProps {
  mode: 'login' | 'register';
  onNavigate: (route: AppRoute, tab?: WorkspaceTab) => void;
  onLogin: (email: string, password: string) => { ok: boolean; error?: string };
  onRegister: (profile: Omit<StudentProfile, 'id'> & { password: string }) => { ok: boolean; error?: string };
  onDemoLogin: () => void;
}

export function AuthPages({
  mode,
  onNavigate,
  onLogin,
  onRegister,
  onDemoLogin,
}: AuthPagesProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [targetRole, setTargetRole] = useState<TargetRole>('Software Engineer');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'login') {
      const result = onLogin(email.trim(), password);
      if (!result.ok) {
        setErrorMsg(result.error || 'Invalid email or password.');
      }
      return;
    }

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const result = onRegister({
      fullName: fullName.trim(),
      email: email.trim(),
      degreeTrack: 'MCA',
      college: 'Campus Placement Track',
      graduationYear: '2026',
      targetRole,
      difficulty: 'Fresher',
      weeklyHoursGoal: 10,
      password,
    });
    if (!result.ok) {
      setErrorMsg(result.error || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-gutter-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                psychology
              </span>
            </span>
            <span className="font-title text-title-md text-light-on-surface">AI Interview Planner</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex items-center gap-1 px-gutter-md py-2 rounded text-light-on-surface-variant hover:text-light-primary font-label text-label-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-section">
        <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-4 pb-gutter-md border-b border-light-outline-variant">
            <div>
              <h1 className="font-headline text-headline-sm text-light-on-surface">
                {mode === 'login' ? 'Student Login' : 'Create Account'}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                {mode === 'login' ? 'Sign in to continue your prep' : 'Start your interview preparation'}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-light-surface-container-low rounded border border-light-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  onNavigate('login');
                }}
                className={`px-3 py-1.5 rounded text-label-md font-label transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  onNavigate('register');
                }}
                className={`px-3 py-1.5 rounded text-label-md font-label transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Register
              </button>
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

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {mode === 'register' && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-name" className="font-label text-label-md text-light-on-surface">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-email" className="font-label text-label-md text-light-on-surface">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                className="w-full px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-password" className="font-label text-label-md text-light-on-surface">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
              />
            </div>

            {mode === 'register' && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-role" className="font-label text-label-md text-light-on-surface">
                  Target Role
                </label>
                <select
                  id="reg-role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value as TargetRole)}
                  className="w-full px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
                >
                  {TARGET_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </form>

          <div className="pt-gutter-md border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onDemoLogin}
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                bolt
              </span>
              <span>Try Demo Account</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
