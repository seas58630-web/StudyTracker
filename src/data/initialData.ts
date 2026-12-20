import { MotivationalQuote, SubjectType, TaskItem, StudySession, UserProfile, AppSettings, StreakData, ThemeType } from '../types';
import { getTodayDateString, getDateOffset, getYesterdayDateString, getDaysDifference, getISTComponents } from '../utils/istDate';

export { getTodayDateString, getDateOffset, getYesterdayDateString, getDaysDifference };

export const MOTIVATIONAL_QUOTES: MotivationalQuote[] = [
  { id: 1, text: "It always seems impossible until it's done", author: "Nelson Mandela" },
  { id: 2, text: "The secret of being ahead is getting started", author: "Mark Twain" },
  { id: 3, text: "You don't have to see the staircase, just take the first step", author: "Martin Luther King Jr." },
  { id: 4, text: "Losers blame others to feel better, Winners blame themselves to become better", author: "Study Mindset" },
  { id: 5, text: "Everybody never gets an opportunity like you, think about them and go ahead", author: "Daily Focus" },
  { id: 6, text: "Discipline is choosing between what you want now and what you want most", author: "Abraham Lincoln" },
  { id: 7, text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit", author: "Aristotle" },
  { id: 8, text: "Small daily improvements over time lead to stunning results", author: "Robin Sharma" },
  { id: 9, text: "Your future is created by what you do today, not tomorrow", author: "Robert Kiyosaki" },
  { id: 10, text: "The pain of discipline is far less than the pain of regret", author: "Sarah Bombell" },
  { id: 11, text: "Push yourself, because no one else is going to do it for you", author: "Academic Focus" },
  { id: 12, text: "Success is the sum of small efforts repeated day in and day out", author: "Robert Collier" },
  { id: 13, text: "The only limit to our realization of tomorrow will be our doubts of today", author: "Franklin D. Roosevelt" },
  { id: 14, text: "Great things are done by a series of small things brought together", author: "Vincent Van Gogh" },
];

/**
 * Deterministically picks a daily quote based on the current calendar day in Indian Standard Time (IST)
 * so every day shows a fresh alternating quote automatically at IST midnight.
 */
export const getQuoteForToday = (): MotivationalQuote => {
  const ist = getISTComponents(new Date());
  const startOfYear = new Date(Date.UTC(ist.year, 0, 1));
  const currentIstDay = new Date(Date.UTC(ist.year, ist.month - 1, ist.day));
  const diff = currentIstDay.getTime() - startOfYear.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const quoteIndex = Math.abs(dayOfYear) % MOTIVATIONAL_QUOTES.length;
  return MOTIVATIONAL_QUOTES[quoteIndex] || MOTIVATIONAL_QUOTES[0];
};

export interface SubjectConfig {
  name: SubjectType;
  color: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  gradient: string;
  iconName: string;
  hero: string;
}

export const SUBJECT_CONFIGS: Record<SubjectType, SubjectConfig> = {
  Physics: {
    name: 'Physics',
    color: '#38bdf8', // Sky cyan
    badgeBg: 'bg-sky-500/10 dark:bg-sky-950/40',
    badgeText: 'text-sky-600 dark:text-sky-400',
    borderColor: 'border-sky-500/30',
    gradient: 'from-sky-500 to-blue-600',
    iconName: 'Zap',
    hero: 'Mechanics & Modern Physics',
  },
  Chemistry: {
    name: 'Chemistry',
    color: '#10b981', // Emerald green
    badgeBg: 'bg-emerald-500/10 dark:bg-emerald-950/40',
    badgeText: 'text-emerald-600 dark:text-emerald-400',
    borderColor: 'border-emerald-500/30',
    gradient: 'from-emerald-500 to-teal-600',
    iconName: 'FlaskConical',
    hero: 'Reaction Kinetics & Bonding',
  },
  Biology: {
    name: 'Biology',
    color: '#ec4899', // Pink / Rose
    badgeBg: 'bg-pink-500/10 dark:bg-pink-950/40',
    badgeText: 'text-pink-600 dark:text-pink-400',
    borderColor: 'border-pink-500/30',
    gradient: 'from-pink-500 to-rose-600',
    iconName: 'Dna',
    hero: 'Genetics & Cell Systems',
  },
  Mathematics: {
    name: 'Mathematics',
    color: '#8b5cf6', // Violet
    badgeBg: 'bg-violet-500/10 dark:bg-violet-950/40',
    badgeText: 'text-violet-600 dark:text-violet-400',
    borderColor: 'border-violet-500/30',
    gradient: 'from-violet-500 to-purple-600',
    iconName: 'Binary',
    hero: 'Calculus & Linear Algebra',
  },
};

export interface ThemeConfig {
  id: ThemeType;
  title: string;
  subtitle: string;
  dots: [string, string, string];
  bgClass: string;
  accentClass: string;
}

export const THEME_CONFIGS: ThemeConfig[] = [
  {
    id: 'matrix',
    title: 'Matrix',
    subtitle: 'Purple on dark teal grid',
    dots: ['#a855f7', '#0d9488', '#040d12'],
    bgClass: 'theme-matrix',
    accentClass: 'text-purple-400',
  },
  {
    id: 'midnight',
    title: 'Midnight',
    subtitle: 'Deep indigo blues',
    dots: ['#818cf8', '#1e1b4b', '#0a0f1d'],
    bgClass: 'theme-midnight',
    accentClass: 'text-indigo-400',
  },
  {
    id: 'sunset',
    title: 'Sunset',
    subtitle: 'Warm orange tones',
    dots: ['#f97316', '#e11d48', '#18080c'],
    bgClass: 'theme-sunset',
    accentClass: 'text-orange-400',
  },
  {
    id: 'forest',
    title: 'Forest',
    subtitle: 'Earthy greens',
    dots: ['#22c55e', '#166534', '#041208'],
    bgClass: 'theme-forest',
    accentClass: 'text-emerald-400',
  },
  {
    id: 'avengers',
    title: 'Avengers',
    subtitle: 'Red & gold hero',
    dots: ['#ef4444', '#f59e0b', '#0f070c'],
    bgClass: 'theme-avengers',
    accentClass: 'text-amber-400',
  },
];

export const DEFAULT_TASKS: TaskItem[] = [];

export const INITIAL_STUDY_SESSIONS: StudySession[] = [];

export const DEFAULT_USER: UserProfile = {
  id: 'guest-1',
  name: 'Student',
  email: 'student@studytracker.io',
  role: 'student',
  avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=StudyAce&backgroundColor=0f172a',
  bio: 'Focused student building daily consistency.',
  targetDailyHours: 4,
  favoriteSubject: 'Physics',
  targetExams: 'Exams & Finals',
  joinDate: 'August 2026',
  isGuest: true,
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'matrix',
  colorMode: 'dark',
  fontFamily: 'sans',
  fontSize: 'normal',
  soundEnabled: true,
  timerChime: true,
  studyBreakReminders: true,
  streakReminders: true,
  autoSaveCloud: true,
  targetWeeklyHours: 28,
};

export const DEFAULT_STREAK: StreakData = {
  currentStreak: 0,
  bestStreak: 0,
  lastStudiedDate: '',
  freezeDaysLeft: 1,
  activeDates: [],
};

// Optional Sample Data for demo exploration
export const SAMPLE_TASKS: TaskItem[] = [
  {
    id: 't-1',
    title: 'Solve Mechanics and Newton Laws problem set',
    subject: 'Physics',
    completed: true,
    dueDate: getTodayDateString(),
    dueTime: '11:00',
    priority: 'high',
    estimatedMinutes: 60,
    completedAt: new Date(Date.now() - 3600000).toISOString(),
    notes: 'Completed problems on momentum',
  },
  {
    id: 't-2',
    title: 'Organic Chemistry: Aldehydes and Ketones mechanisms',
    subject: 'Chemistry',
    completed: true,
    dueDate: getTodayDateString(),
    dueTime: '14:30',
    priority: 'high',
    estimatedMinutes: 45,
    completedAt: new Date(Date.now() - 7200000).toISOString(),
    notes: 'Reaction pathways summarized',
  },
  {
    id: 't-3',
    title: 'Cellular Respiration & Krebs Cycle revision',
    subject: 'Biology',
    completed: false,
    dueDate: getTodayDateString(),
    dueTime: '16:00',
    priority: 'medium',
    estimatedMinutes: 40,
  },
  {
    id: 't-4',
    title: 'Complex Numbers & De Moivre Theorem practice',
    subject: 'Mathematics',
    completed: false,
    dueDate: getTodayDateString(),
    dueTime: '18:30',
    priority: 'high',
    estimatedMinutes: 50,
  },
];

export const SAMPLE_STUDY_SESSIONS: StudySession[] = [
  {
    id: 's-1',
    subject: 'Physics',
    durationSeconds: 3600,
    date: getTodayDateString(),
    timestamp: new Date(Date.now() - 5000000).toISOString(),
    notes: 'Mechanics collision problem sets',
    mode: 'timer',
  },
  {
    id: 's-2',
    subject: 'Chemistry',
    durationSeconds: 2700,
    date: getTodayDateString(),
    timestamp: new Date(Date.now() - 10000000).toISOString(),
    notes: 'Electron orbital configurations',
    mode: 'timer',
  },
];

export const AVATAR_PRESETS = [
  { id: 'arc', name: 'Arc Reactor', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=IronArc&backgroundColor=0f172a' },
  { id: 'quantum', name: 'Quantum Scholar', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Quantum&backgroundColor=0284c7' },
  { id: 'chemist', name: 'Bio Chemist', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=BioChem&backgroundColor=059669' },
  { id: 'neural', name: 'Neural Mind', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Neural&backgroundColor=7c3aed' },
  { id: 'stark', name: 'Stark Armor', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=StarkTech&backgroundColor=991b1b' },
  { id: 'cosmic', name: 'Cosmic Voyager', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Cosmic&backgroundColor=1e293b' },
];
