export type SubjectType = 'Physics' | 'Chemistry' | 'Biology' | 'Mathematics';

export type PriorityType = 'low' | 'medium' | 'high';

export type ThemeType = 
  | 'matrix' 
  | 'avengers' 
  | 'midnight' 
  | 'sunset' 
  | 'forest' 
  | 'synthwave' 
  | 'arctic' 
  | 'gothic' 
  | 'nebula' 
  | 'espresso' 
  | 'sakura'
  | 'aurora' 
  | 'solarpunk' 
  | 'crimson';

export type ColorModeType = 'light' | 'dark' | 'system';

export type FontFamilyType = 'sans' | 'mono' | 'serif' | 'dyslexic';

export type FontSizeScale = 'compact' | 'normal' | 'large';

export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  bio: string;
  targetDailyHours: number;
  favoriteSubject: SubjectType;
  targetExams: string;
  joinDate: string;
  isGuest?: boolean;
}

export interface TaskItem {
  id: string;
  userId?: string;
  title: string;
  subject: SubjectType;
  completed: boolean;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM
  priority: PriorityType;
  estimatedMinutes: number;
  completedAt?: string;
  notes?: string;
}

export interface StudySession {
  id: string;
  userId?: string;
  subject: SubjectType;
  durationSeconds: number;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO string
  notes?: string;
  taskId?: string;
  mode: 'timer' | 'stopwatch';
}

export interface AppSettings {
  theme: ThemeType;
  colorMode: ColorModeType; // 'light' | 'dark' | 'system'
  fontFamily: FontFamilyType;
  fontSize: FontSizeScale;
  soundEnabled: boolean;
  timerChime: boolean;
  studyBreakReminders: boolean;
  streakReminders: boolean;
  autoSaveCloud: boolean;
  targetWeeklyHours: number;
}

export interface MotivationalQuote {
  id: number;
  text: string;
  author?: string;
}

export interface StreakData {
  currentStreak: number;
  bestStreak: number;
  lastStudiedDate: string; // YYYY-MM-DD
  freezeDaysLeft: number;
  activeDates: string[]; // List of YYYY-MM-DD
}

export interface AdminUserData {
  profile: UserProfile;
  totalStudyHours: number;
  totalSessions: number;
  totalTasks: number;
  completedTasks: number;
  streak: StreakData;
  sessions: StudySession[];
  tasks: TaskItem[];
}

export type BadgeCategory = 'streak' | 'daily_goal' | 'focus_milestone';
export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface StudyBadge {
  id: string;
  title: string;
  category: BadgeCategory;
  tier: BadgeTier;
  description: string;
  requirementText: string;
  perk: string;
  xpReward: number;
  targetValue: number;
  currentValue: number;
  progressPercent: number;
  unit: string;
  isUnlocked: boolean;
  unlockedAt?: string;
  iconName: string;
}

export interface BadgeSummaryMetrics {
  totalBadges: number;
  unlockedCount: number;
  completionRate: number;
  totalXpEarned: number;
  dailyGoalsHitCount: number;
  longestStreak: number;
  currentStreak: number;
  nextBadgeToUnlock?: StudyBadge;
}

export type DailyEntryType = 'thought' | 'action';

export type DailyMoodType = 'focused' | 'curious' | 'breakthrough' | 'steady' | 'tired';

export interface DailyThoughtEntry {
  id: string;
  type: DailyEntryType;
  content: string;
  createdAtISO: string;
  timeLabelIST: string;
  completed?: boolean;
  pinned: boolean;
  promptTag?: string;
  convertedTaskId?: string;
  convertedSubject?: SubjectType;
}

export interface DailyJournalDay {
  date: string; // YYYY-MM-DD (IST)
  mood?: DailyMoodType;
  entries: DailyThoughtEntry[];
}

