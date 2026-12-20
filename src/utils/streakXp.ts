import confetti from 'canvas-confetti';
import { StudySession, StreakData, UserProfile } from '../types';
import { soundManager } from './audio';

export interface StreakXpBreakdown {
  dailyGoalHours: number;
  todayHours: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  currentStreak: number;
  streakMultiplier: number;
  targetDailyXp: number;
  currentDailyXp: number;
  streakBonusXp: number;
  totalXpToday: number;
  progressPercent: number;
  isGoalMet: boolean;
  userLevel: number;
  levelTitle: string;
  totalLifetimeXp: number;
  nextLevelXp: number;
  levelProgressPercent: number;
}

/**
 * Calculates the Streak XP multiplier based on consecutive streak days
 */
export const getStreakMultiplier = (currentStreak: number): number => {
  if (currentStreak <= 0) return 1.0;
  if (currentStreak <= 3) return 1.25;
  if (currentStreak <= 6) return 1.5;
  if (currentStreak <= 13) return 2.0;
  return 2.5; // 14+ days Master/Legendary tier
};

/**
 * Derives user level and title from total lifetime XP
 */
export const getUserLevelInfo = (totalXp: number): { level: number; title: string; nextLevelXp: number; levelProgressPercent: number } => {
  const thresholds = [
    { level: 1, title: 'Novice Scholar', min: 0, max: 500 },
    { level: 2, title: 'Adept Scholar', min: 500, max: 1500 },
    { level: 3, title: 'Master Scholar', min: 1500, max: 3500 },
    { level: 4, title: 'Grandmaster Prodigy', min: 3500, max: 7000 },
    { level: 5, title: 'Legendary Sage', min: 7000, max: 12000 },
    { level: 6, title: 'Mythic Academic', min: 12000, max: 20000 },
  ];

  for (const t of thresholds) {
    if (totalXp < t.max) {
      const range = t.max - t.min;
      const progress = Math.min(100, Math.max(0, Math.round(((totalXp - t.min) / range) * 100)));
      return { level: t.level, title: t.title, nextLevelXp: t.max, levelProgressPercent: progress };
    }
  }

  return { level: 7, title: 'Apex Luminary', nextLevelXp: 50000, levelProgressPercent: 100 };
};

/**
 * Compute the complete Streak XP metrics for today
 */
export const calculateStreakXp = (
  sessions: StudySession[],
  streak: StreakData,
  user: UserProfile | null,
  todayDateStr: string
): StreakXpBreakdown => {
  const dailyGoalHours = user?.targetDailyHours || 4;
  const dailyGoalMinutes = dailyGoalHours * 60;

  // Calculate today's study duration
  const todaySessions = sessions.filter((s) => s.date === todayDateStr);
  const todaySeconds = todaySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
  const todayMinutes = Math.round(todaySeconds / 60);
  const todayHours = parseFloat((todaySeconds / 3600).toFixed(2));

  const currentStreak = streak.currentStreak || 0;
  const streakMultiplier = getStreakMultiplier(currentStreak);

  const baseGoalXp = 500;
  const targetDailyXp = Math.round(baseGoalXp * streakMultiplier);

  // Current XP earned today towards target
  const ratio = Math.min(1, todaySeconds / (dailyGoalHours * 3600));
  const currentDailyXp = Math.round(ratio * targetDailyXp);

  const progressPercent = Math.min(100, Math.round((todaySeconds / (dailyGoalHours * 3600)) * 100));
  const isGoalMet = progressPercent >= 100;

  // Streak bonus XP unlocked upon meeting daily goal
  const streakBonusXp = isGoalMet ? Math.round(currentStreak * 50 * streakMultiplier) : 0;
  const totalXpToday = currentDailyXp + streakBonusXp;

  // Compute lifetime XP from all sessions
  const totalLifetimeSeconds = sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
  const lifetimeBaseXp = Math.round((totalLifetimeSeconds / 3600) * 150);
  const streakLifetimeBonus = (streak.bestStreak || 0) * 100;
  const totalLifetimeXp = lifetimeBaseXp + streakLifetimeBonus + (isGoalMet ? 200 : 0);

  const levelInfo = getUserLevelInfo(totalLifetimeXp);

  return {
    dailyGoalHours,
    todayHours,
    todayMinutes,
    dailyGoalMinutes,
    currentStreak,
    streakMultiplier,
    targetDailyXp,
    currentDailyXp,
    streakBonusXp,
    totalXpToday,
    progressPercent,
    isGoalMet,
    userLevel: levelInfo.level,
    levelTitle: levelInfo.title,
    totalLifetimeXp,
    nextLevelXp: levelInfo.nextLevelXp,
    levelProgressPercent: levelInfo.levelProgressPercent,
  };
};

/**
 * Fires an electrifying multi-stage particle explosion when the daily target is achieved
 */
export const triggerStreakXpParticleBlast = (theme: string = 'matrix', soundEnabled: boolean = true) => {
  if (soundEnabled) {
    soundManager.playStreakXpBurst();
  }

  const palette = theme === 'avengers'
    ? ['#ef4444', '#f59e0b', '#06b6d4', '#e11d48', '#fbbf24', '#ffffff']
    : theme === 'synthwave'
    ? ['#ec4899', '#eab308', '#06b6d4', '#f43f5e', '#8b5cf6', '#ffffff']
    : theme === 'arctic' || theme === 'aurora'
    ? ['#38bdf8', '#7dd3fc', '#0284c7', '#e0f2fe', '#34d399', '#ffffff']
    : theme === 'gothic' || theme === 'crimson'
    ? ['#9333ea', '#e11d48', '#c084fc', '#f43f5e', '#fb7185', '#ffffff']
    : theme === 'nebula'
    ? ['#d946ef', '#8b5cf6', '#a78bfa', '#ec4899', '#c084fc', '#ffffff']
    : theme === 'espresso'
    ? ['#ea580c', '#d97706', '#fde047', '#f97316', '#b45309', '#ffffff']
    : theme === 'sakura'
    ? ['#f43f5e', '#fb7185', '#fbcfe8', '#fda4af', '#f472b6', '#ffffff']
    : theme === 'solarpunk'
    ? ['#f59e0b', '#eab308', '#f97316', '#fbbf24', '#fef08a', '#ffffff']
    : theme === 'sunset'
    ? ['#f97316', '#e11d48', '#fbbf24', '#ec4899', '#fde047', '#ffffff']
    : theme === 'forest'
    ? ['#22c55e', '#10b981', '#34d399', '#84cc16', '#facc15', '#ffffff']
    : theme === 'midnight'
    ? ['#6366f1', '#3b82f6', '#38bdf8', '#818cf8', '#c7d2fe', '#ffffff']
    : ['#a855f7', '#10b981', '#0d9488', '#38bdf8', '#ec4899', '#ffffff'];

  try {
    // 1. Center Starburst Explosion
    confetti({
      particleCount: 80,
      spread: 100,
      startVelocity: 45,
      origin: { y: 0.65, x: 0.5 },
      colors: palette,
      ticks: 200,
      gravity: 1.1,
      shapes: ['circle', 'square'],
      scalar: 1.1,
    });

    // 2. Left and Right Dual Cannons
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0.1, y: 0.7 },
        colors: palette,
        startVelocity: 50,
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 0.9, y: 0.7 },
        colors: palette,
        startVelocity: 50,
      });
    }, 150);

    // 3. Golden Sparks Shower
    setTimeout(() => {
      confetti({
        particleCount: 40,
        spread: 120,
        origin: { y: 0.35, x: 0.5 },
        colors: ['#fbbf24', '#f59e0b', '#ffffff', '#eab308'],
        ticks: 250,
        gravity: 0.8,
        scalar: 0.9,
      });
    }, 350);
  } catch {
    // Fallback if canvas is unavailable
  }
};
