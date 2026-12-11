import { useState } from 'react';
import type { AppRoute, WorkspaceTab } from '../types/planner';

interface LandingPageProps {
  onNavigate: (route: AppRoute, tab?: WorkspaceTab) => void;
  isAuthenticated: boolean;
}

export function LandingPage({ onNavigate, isAuthenticated }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleOpenFeature = (tab: WorkspaceTab) => {
    onNavigate('dashboard', tab);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-light-surface text-light-on-surface font-body min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded whitespace-nowrap shrink-0"
          >
            <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                psychology
              </span>
            </span>
            <span className="font-title text-title-md text-light-on-surface whitespace-nowrap shrink-0">
              AI Interview Planner
            </span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="font-label text-label-lg text-light-primary hover:text-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('features');
              }}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('about');
              }}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              About
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-gutter-sm shrink-0">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => onNavigate('dashboard', 'overview')}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Dashboard</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Register
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-md flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="text-left px-gutter-sm py-2 rounded font-label text-label-lg text-light-primary bg-light-surface-container-low cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="text-left px-gutter-sm py-2 rounded font-label text-label-lg text-light-on-surface-variant cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="text-left px-gutter-sm py-2 rounded font-label text-label-lg text-light-on-surface-variant cursor-pointer"
            >
              About
            </button>
            <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="flex-1 text-center px-gutter-md py-2.5 rounded border border-light-outline-variant text-light-primary font-label text-label-lg cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="flex-1 text-center px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
              >
                Register
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="bg-light-surface-container-lowest border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-section lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="self-start inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant font-label text-label-md">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  auto_awesome
                </span>
                <span>Smart Interview Preparation System</span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                Prepare Smarter. Interview Better.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Built for college students and freshers entering campus placements. Upload your resume, practice
                AI-generated technical and HR questions tailored to your target role, and receive actionable feedback
                before interview day.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'register', 'overview')}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isAuthenticated ? 'Go to Dashboard' : 'Get Started'}</span>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Features</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <div>
                  <p className="font-headline text-headline-sm text-light-on-surface tabular-nums">5+</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Target Tech Roles</p>
                </div>
                <div>
                  <p className="font-headline text-headline-sm text-light-on-surface tabular-nums">1,200+</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">AI Questions</p>
                </div>
                <div>
                  <p className="font-headline text-headline-sm text-light-on-surface tabular-nums">Instant</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Resume Feedback</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md shadow-sm">
                {!imageError ? (
                  <img
                    src="/src/assets/images/hero_interview_illustration_1796570142553.jpg"
                    alt="Student practicing an AI mock interview with analytics and feedback cards"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-auto rounded object-cover aspect-[4/3]"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] rounded bg-light-surface-container flex flex-col items-center justify-center gap-3 p-6 text-center border border-light-outline-variant">
                    <span className="w-12 h-12 rounded-md bg-light-primary text-light-on-primary inline-flex items-center justify-center">
                      <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                        record_voice_over
                      </span>
                    </span>
                    <p className="font-title text-title-md text-light-on-surface">
                      AI Mock Interview &amp; Resume Workspace
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant max-w-xs">
                      Live technical &amp; HR evaluations, score trends, and personalized weekly placement plans.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-section">
          <div className="max-w-2xl mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mb-gutter-sm text-balance">
              Everything you need for campus placement readiness
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Structured tools designed around how MCA, B.Tech, and BCA students actually prepare for technical and HR
              rounds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            <button
              type="button"
              onClick={() => handleOpenFeature('resume')}
              className="text-left bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm h-full hover:border-light-primary transition-colors duration-state-change cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-11 h-11 rounded bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    description
                  </span>
                </div>
                <span className="font-label text-label-md text-light-primary opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                  Open tool
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface">AI Resume Analyzer</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Upload your PDF resume to automatically extract technical skills, verify education details, and discover
                the best-matching entry-level software roles.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleOpenFeature('practice')}
              className="text-left bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm h-full hover:border-light-primary transition-colors duration-state-change cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-11 h-11 rounded bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    quiz
                  </span>
                </div>
                <span className="font-label text-label-md text-light-primary opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                  Open tool
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface">Role-Based Question Practice</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Filter questions by job role, experience level, difficulty, and round type—covering Python, Java, Web
                Development, Data Analytics, and HR behavioral prompts.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleOpenFeature('mock')}
              className="text-left bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm h-full hover:border-light-primary transition-colors duration-state-change cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-11 h-11 rounded bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    record_voice_over
                  </span>
                </div>
                <span className="font-label text-label-md text-light-primary opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                  Open tool
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface">AI Mock Interviews &amp; Feedback</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Simulate timed technical and HR rounds with instant scoring, clarity suggestions, and structured model
                answers to sharpen your delivery.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleOpenFeature('planner')}
              className="text-left bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm h-full hover:border-light-primary transition-colors duration-state-change cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-11 h-11 rounded bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    monitoring
                  </span>
                </div>
                <span className="font-label text-label-md text-light-primary opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                  Open tool
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface">Weekly Study Planner &amp; Reports</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Track weekly preparation hours, average mock scores, and weak topics in one clean dashboard so you stay
                consistent until placement day.
              </p>
            </button>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="about" className="bg-light-surface-container-low border-y border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-section">
            <div className="max-w-2xl mb-gutter-xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mb-gutter-sm">
                How It Works
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Go from an unpolished resume to confident interview performance in four clear steps.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              <div className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary">Step 1</span>
                <h3 className="font-title text-title-md text-light-on-surface">Upload Your Resume</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Drop your PDF resume to extract your skills, academic projects, and suggested job roles.
                </p>
              </div>

              <div className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary">Step 2</span>
                <h3 className="font-title text-title-md text-light-on-surface">Choose Role &amp; Difficulty</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Pick Python, Java, Web, Data Analyst, or Software Engineer at Fresher or Intermediate level.
                </p>
              </div>

              <div className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary">Step 3</span>
                <h3 className="font-title text-title-md text-light-on-surface">Practice &amp; Mock Interview</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Answer AI-generated technical and HR questions and review structured model solutions.
                </p>
              </div>

              <div className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary">Step 4</span>
                <h3 className="font-title text-title-md text-light-on-surface">Track Weekly Progress</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Monitor your score trends and focus your study planner on high-impact topics.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-start">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  psychology
                </span>
              </span>
              <span className="font-title text-title-md text-light-on-surface">AI Interview Planner</span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              MCA Final-Year Project — Smart Interview Preparation System for college students and freshers.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-xs items-start">
            <h3 className="font-title text-title-sm text-light-on-surface mb-gutter-xs">Quick Links</h3>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
            >
              Home
            </a>
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('features');
              }}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
            >
              Features
            </a>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Student Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard', 'overview')}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Dashboard Preview
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-title text-title-sm text-light-on-surface mb-gutter-xs">Contact Information</h3>
            <p className="font-body text-body-sm text-light-on-surface-variant flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                mail
              </span>
              <span>support@aiinterviewplanner.edu</span>
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                location_on
              </span>
              <span>Department of Computer Applications (MCA), Pune</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
