export type AppRoute = 'landing' | 'login' | 'register' | 'dashboard';

export type WorkspaceTab =
  | 'overview'
  | 'resume'
  | 'practice'
  | 'mock'
  | 'planner';

export type TargetRole =
  | 'Python Developer'
  | 'Java Developer'
  | 'Web Developer'
  | 'Data Analyst'
  | 'Software Engineer';

export type DifficultyLevel = 'Fresher' | 'Intermediate';

export type RoundType = 'Technical' | 'HR Behavioral';

export type DegreeTrack = 'MCA' | 'B.Tech' | 'BCA' | 'B.Sc CS';

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  degreeTrack: DegreeTrack;
  college: string;
  graduationYear: string;
  targetRole: TargetRole;
  difficulty: DifficultyLevel;
  weeklyHoursGoal: number;
}

export interface ResumeSkillGroup {
  category: string;
  items: string[];
}

export interface RecommendedRoleMatch {
  role: string;
  matchPercent: number;
  rationale: string;
}

export interface ResumeAnalysis {
  fileName: string;
  analyzedAt: string;
  candidateName: string;
  educationSummary: string;
  educationVerified: boolean;
  overallReadiness: number;
  summaryFeedback: string;
  extractedSkills: ResumeSkillGroup[];
  recommendedRoles: RecommendedRoleMatch[];
  strengths: string[];
  improvementAreas: string[];
}

export interface PracticeQuestion {
  id: string;
  role: TargetRole | string;
  difficulty: DifficultyLevel | string;
  roundType: RoundType | string;
  topic: string;
  prompt: string;
  hints: string[];
  modelAnswer: string;
  keyPoints: string[];
  isAiGenerated?: boolean;
}

export interface QuestionFeedback {
  score: number;
  strengths: string[];
  suggestions: string[];
  missingConcepts: string[];
}

export interface MockQuestionItem {
  topic: string;
  question: string;
  expectedFocus: string;
}

export interface MockQuestionFeedback {
  question: string;
  topic: string;
  score: number;
  feedback: string;
  clarityTip: string;
  modelAnswer: string;
}

export interface MockInterviewRecord {
  id: string;
  date: string;
  role: TargetRole;
  difficulty: DifficultyLevel;
  roundType: RoundType;
  durationSeconds: number;
  overallScore: number;
  technicalAccuracy: number;
  clarityStructure: number;
  completeness: number;
  weakTopics: string[];
  summaryFeedback: string;
  perQuestionFeedback: MockQuestionFeedback[];
}

export type WeekdayName =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface StudyTask {
  id: string;
  day: WeekdayName | string;
  title: string;
  topic: string;
  category: string;
  durationMinutes: number;
  priority: 'High' | 'Medium' | 'Low' | string;
  completed: boolean;
}
