import { StudySession, StreakData, UserProfile, TaskItem, StudyBadge, BadgeSummaryMetrics, BadgeTier, BadgeCategory } from '../types';

const STORAGE_BADGES_KEY = 'studytracker_unlocked_badges_v1';

interface StoredBadgeRecord {
  unlockedAt: string;
}

/**
 * Reads persistent badge unlock records from localStorage
 */
export const getStoredBadgeRecords = (): Record<string, StoredBadgeRecord> => {
  try {
    const raw = localStorage.getItem(STORAGE_BADGES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

/**
 * Saves a newly unlocked badge record
 */
export const saveBadgeUnlockRecord = (badgeId: string, unlockedAt: string = new Date().toISOString()): void => {
  try {
    const records = getStoredBadgeRecords();
    if (!records[badgeId]) {
      records[badgeId] = { unlockedAt };
      localStorage.setItem(STORAGE_BADGES_KEY, JSON.stringify(records));
    }
  } catch {
    // Local storage unavailable
  }
};

/**
 * Evaluates all user badges based on study sessions, streak data, and task completions
 */
export const evaluateUserBadges = (
  sessions: StudySession[],
  streak: StreakData,
  user: UserProfile | null,
  tasks: TaskItem[]
): { badges: StudyBadge[]; metrics: BadgeSummaryMetrics; newlyUnlockedBadges: StudyBadge[] } => {
  const targetDailyHours = user?.targetDailyHours || 4;
  const targetDailySeconds = targetDailyHours * 3600;

  // 1. Calculate Day-by-Day Study Seconds
  const daySecondsMap: Record<string, number> = {};
  sessions.forEach((s) => {
    if (!s.date) return;
    daySecondsMap[s.date] = (daySecondsMap[s.date] || 0) + (s.durationSeconds || 0);
  });

  // Count days where user met or exceeded daily target
  let dailyGoalsHitCount = 0;
  let maxSingleDayGoalRatio = 0;

  Object.values(daySecondsMap).forEach((sec) => {
    if (sec >= targetDailySeconds && targetDailySeconds > 0) {
      dailyGoalsHitCount += 1;
    }
    if (targetDailySeconds > 0) {
      const ratio = sec / targetDailySeconds;
      if (ratio > maxSingleDayGoalRatio) {
        maxSingleDayGoalRatio = ratio;
      }
    }
  });

  // Calculate highest streak achieved
  const currentStreak = streak.currentStreak || 0;
  const longestStreak = Math.max(currentStreak, streak.bestStreak || 0);

  // Total study hours
  const totalSeconds = sessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
  const totalHours = Math.round((totalSeconds / 3600) * 10) / 10;

  // Completed tasks count
  const completedTasksCount = tasks.filter((t) => t.completed).length;

  // Existing saved unlock dates
  const storedRecords = getStoredBadgeRecords();
  const newlyUnlockedBadges: StudyBadge[] = [];

  // Badge Blueprint definitions
  const badgeDefinitions: Array<{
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
    unit: string;
    iconName: string;
    isCustomCheck?: (val: number) => boolean;
  }> = [
    // --- CONSECUTIVE STREAK BADGES ---
    {
      id: 'streak_spark_3',
      title: 'Spark Igniter',
      category: 'streak',
      tier: 'bronze',
      description: 'Ignite your study rhythm with 3 consecutive active study days.',
      requirementText: 'Maintain a 3-day consecutive study streak',
      perk: '+150 Streak XP & Bronze Spark aura',
      xpReward: 150,
      targetValue: 3,
      currentValue: longestStreak,
      unit: 'days',
      iconName: 'Flame',
    },
    {
      id: 'streak_momentum_7',
      title: 'Week Warrior',
      category: 'streak',
      tier: 'silver',
      description: 'Complete 7 uninterrupted days of focused learning.',
      requirementText: 'Maintain a 7-day consecutive study streak',
      perk: '+350 Streak XP & 1.5x Streak Multiplier',
      xpReward: 350,
      targetValue: 7,
      currentValue: longestStreak,
      unit: 'days',
      iconName: 'Zap',
    },
    {
      id: 'streak_fortnight_14',
      title: 'Fortnight Titan',
      category: 'streak',
      tier: 'gold',
      description: 'Persevere through 14 consecutive days of relentless focus.',
      requirementText: 'Maintain a 14-day consecutive study streak',
      perk: '+700 Streak XP & 2.0x Streak Multiplier',
      xpReward: 700,
      targetValue: 14,
      currentValue: longestStreak,
      unit: 'days',
      iconName: 'ShieldAlert',
    },
    {
      id: 'streak_iron_30',
      title: 'Iron Habit Master',
      category: 'streak',
      tier: 'platinum',
      description: 'Lock in unshakeable discipline across a full 30-day streak.',
      requirementText: 'Maintain a 30-day consecutive study streak',
      perk: '+1,500 Streak XP & Master Scholar title',
      xpReward: 1500,
      targetValue: 30,
      currentValue: longestStreak,
      unit: 'days',
      iconName: 'Trophy',
    },
    {
      id: 'streak_centurion_60',
      title: 'Century Vanguard',
      category: 'streak',
      tier: 'diamond',
      description: 'Enter the hall of fame with 60 consecutive study days.',
      requirementText: 'Maintain a 60-day consecutive study streak',
      perk: '+3,000 Streak XP & Diamond Halo emblem',
      xpReward: 3000,
      targetValue: 60,
      currentValue: longestStreak,
      unit: 'days',
      iconName: 'Crown',
    },
    {
      id: 'streak_mythic_100',
      title: 'Mythic Luminary',
      category: 'streak',
      tier: 'diamond',
      description: 'Unstoppable academic legend with a triple-digit 100-day streak.',
      requirementText: 'Maintain a 100-day consecutive study streak',
      perk: '+5,000 Streak XP & Apex Luminary lifetime status',
      xpReward: 5000,
      targetValue: 100,
      currentValue: longestStreak,
      unit: 'days',
      iconName: 'Sparkles',
    },

    // --- DAILY STUDY GOALS BADGES ---
    {
      id: 'goal_first_victory',
      title: 'First Victory',
      category: 'daily_goal',
      tier: 'bronze',
      description: 'Hit 100% of your daily study hour target for the very first time.',
      requirementText: 'Achieve daily target hours on 1 day',
      perk: '+100 Daily Focus XP & Confetti Blast',
      xpReward: 100,
      targetValue: 1,
      currentValue: dailyGoalsHitCount,
      unit: 'goals met',
      iconName: 'Target',
    },
    {
      id: 'goal_rhythm_3',
      title: 'Focus Cadence',
      category: 'daily_goal',
      tier: 'bronze',
      description: 'Hit your daily target hours across 3 distinct calendar days.',
      requirementText: 'Hit daily study goal on 3 different days',
      perk: '+250 Daily Focus XP',
      xpReward: 250,
      targetValue: 3,
      currentValue: dailyGoalsHitCount,
      unit: 'goals met',
      iconName: 'CheckCircle2',
    },
    {
      id: 'goal_crusher_7',
      title: 'Goal Crusher',
      category: 'daily_goal',
      tier: 'silver',
      description: 'Crush your target daily hours on 7 recorded study days.',
      requirementText: 'Hit daily study goal on 7 different days',
      perk: '+500 Daily Focus XP & Goal Crusher badge',
      xpReward: 500,
      targetValue: 7,
      currentValue: dailyGoalsHitCount,
      unit: 'goals met',
      iconName: 'Award',
    },
    {
      id: 'goal_steadfast_14',
      title: 'Steadfast Scholar',
      category: 'daily_goal',
      tier: 'gold',
      description: 'Achieve your daily study target on 14 recorded calendar days.',
      requirementText: 'Hit daily study goal on 14 different days',
      perk: '+1,000 Daily Focus XP & Gold Laurel ribbon',
      xpReward: 1000,
      targetValue: 14,
      currentValue: dailyGoalsHitCount,
      unit: 'goals met',
      iconName: 'Compass',
    },
    {
      id: 'goal_master_30',
      title: 'Master of Time',
      category: 'daily_goal',
      tier: 'platinum',
      description: 'Deliver on your daily study commitment 30 times.',
      requirementText: 'Hit daily study goal on 30 different days',
      perk: '+2,500 Focus XP & Chrono Master badge',
      xpReward: 2500,
      targetValue: 30,
      currentValue: dailyGoalsHitCount,
      unit: 'goals met',
      iconName: 'Hourglass',
    },
    {
      id: 'goal_overdrive_150',
      title: 'Overdrive Dynamo',
      category: 'daily_goal',
      tier: 'gold',
      description: 'Exceed your daily target by 150% or more in a single study day.',
      requirementText: 'Reach ≥ 150% of daily goal hours in 1 day',
      perk: '+600 Focus Surge XP',
      xpReward: 600,
      targetValue: 150,
      currentValue: Math.min(150, Math.round(maxSingleDayGoalRatio * 100)),
      unit: '% of goal',
      iconName: 'Zap',
    },
    {
      id: 'goal_double_shift_200',
      title: 'Double Shift Titan',
      category: 'daily_goal',
      tier: 'platinum',
      description: 'Double your daily study goal (200%+) in a single marathon day.',
      requirementText: 'Reach ≥ 200% of daily goal hours in 1 day',
      perk: '+1,200 Focus Marathon XP',
      xpReward: 1200,
      targetValue: 200,
      currentValue: Math.min(200, Math.round(maxSingleDayGoalRatio * 100)),
      unit: '% of goal',
      iconName: 'Rocket',
    },

    // --- FOCUS MILESTONES & DISCIPLINE BADGES ---
    {
      id: 'focus_hours_10',
      title: 'Deep Diver',
      category: 'focus_milestone',
      tier: 'bronze',
      description: 'Log 10 total cumulative hours of focused study runtime.',
      requirementText: 'Accumulate 10 total hours logged',
      perk: '+200 Milestone XP',
      xpReward: 200,
      targetValue: 10,
      currentValue: totalHours,
      unit: 'hours',
      iconName: 'Clock',
    },
    {
      id: 'focus_hours_50',
      title: 'Knowledge Architect',
      category: 'focus_milestone',
      tier: 'silver',
      description: 'Accumulate 50 total hours of deep immersion across subjects.',
      requirementText: 'Accumulate 50 total hours logged',
      perk: '+750 Milestone XP',
      xpReward: 750,
      targetValue: 50,
      currentValue: totalHours,
      unit: 'hours',
      iconName: 'BookOpen',
    },
    {
      id: 'focus_hours_100',
      title: 'Century Deep Worker',
      category: 'focus_milestone',
      tier: 'gold',
      description: 'Cross the monumental 100-hour landmark of disciplined study.',
      requirementText: 'Accumulate 100 total hours logged',
      perk: '+1,500 Milestone XP & Golden Scholar Frame',
      xpReward: 1500,
      targetValue: 100,
      currentValue: totalHours,
      unit: 'hours',
      iconName: 'Star',
    },
    {
      id: 'tasks_crushed_10',
      title: 'Syllabus Striker',
      category: 'focus_milestone',
      tier: 'bronze',
      description: 'Check off 10 academic tasks and problem sets.',
      requirementText: 'Complete 10 checklist tasks',
      perk: '+150 Task Completion XP',
      xpReward: 150,
      targetValue: 10,
      currentValue: completedTasksCount,
      unit: 'tasks',
      iconName: 'CheckSquare',
    },
    {
      id: 'tasks_crushed_50',
      title: 'Execution Virtuoso',
      category: 'focus_milestone',
      tier: 'silver',
      description: 'Check off 50 academic syllabus tasks and problem sets.',
      requirementText: 'Complete 50 checklist tasks',
      perk: '+600 Task Completion XP',
      xpReward: 600,
      targetValue: 50,
      currentValue: completedTasksCount,
      unit: 'tasks',
      iconName: 'ShieldCheck',
    },
  ];

  // Evaluate each badge
  const evaluatedBadges: StudyBadge[] = badgeDefinitions.map((def) => {
    const isUnlocked = def.currentValue >= def.targetValue;
    const progressPercent = Math.min(100, Math.max(0, Math.round((def.currentValue / def.targetValue) * 100)));

    let unlockedAt = storedRecords[def.id]?.unlockedAt;

    if (isUnlocked) {
      if (!unlockedAt) {
        unlockedAt = new Date().toISOString();
        saveBadgeUnlockRecord(def.id, unlockedAt);
        newlyUnlockedBadges.push({
          ...def,
          progressPercent: 100,
          isUnlocked: true,
          unlockedAt,
        });
      }
    }

    return {
      id: def.id,
      title: def.title,
      category: def.category,
      tier: def.tier,
      description: def.description,
      requirementText: def.requirementText,
      perk: def.perk,
      xpReward: def.xpReward,
      targetValue: def.targetValue,
      currentValue: def.currentValue,
      progressPercent,
      unit: def.unit,
      isUnlocked,
      unlockedAt,
      iconName: def.iconName,
    };
  });

  // Calculate Metrics
  const totalBadges = evaluatedBadges.length;
  const unlockedBadges = evaluatedBadges.filter((b) => b.isUnlocked);
  const unlockedCount = unlockedBadges.length;
  const completionRate = Math.round((unlockedCount / totalBadges) * 100);
  const totalXpEarned = unlockedBadges.reduce((sum, b) => sum + b.xpReward, 0);

  // Find next closest locked badge
  const lockedBadges = evaluatedBadges.filter((b) => !b.isUnlocked);
  lockedBadges.sort((a, b) => b.progressPercent - a.progressPercent);
  const nextBadgeToUnlock = lockedBadges.length > 0 ? lockedBadges[0] : undefined;

  const metrics: BadgeSummaryMetrics = {
    totalBadges,
    unlockedCount,
    completionRate,
    totalXpEarned,
    dailyGoalsHitCount,
    longestStreak,
    currentStreak,
    nextBadgeToUnlock,
  };

  return {
    badges: evaluatedBadges,
    metrics,
    newlyUnlockedBadges,
  };
};

/**
 * Returns tier color styling classes for both dark and light modes
 */
export const getBadgeTierStyles = (tier: BadgeTier, isUnlocked: boolean) => {
  if (!isUnlocked) {
    return {
      border: 'border-slate-200 dark:border-slate-800',
      bg: 'bg-slate-50/70 dark:bg-slate-900/40',
      text: 'text-slate-500 dark:text-slate-400',
      iconBox: 'bg-slate-200/60 dark:bg-slate-800 text-slate-400 dark:text-slate-500',
      progressBar: 'bg-slate-400 dark:bg-slate-600',
      ring: 'border-slate-300 dark:border-slate-700',
      badgeTag: 'text-slate-500 dark:text-slate-400',
      glow: '',
    };
  }

  switch (tier) {
    case 'bronze':
      return {
        border: 'border-amber-600/40 dark:border-amber-500/30',
        bg: 'bg-gradient-to-br from-amber-500/10 via-amber-50/40 to-orange-50/30 dark:from-amber-950/25 dark:via-slate-900/90 dark:to-orange-950/20',
        text: 'text-amber-700 dark:text-amber-300',
        iconBox: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/20',
        progressBar: 'bg-amber-500',
        ring: 'border-amber-400/50',
        badgeTag: 'text-amber-700 dark:text-amber-400 font-semibold',
        glow: 'hover:shadow-amber-500/10 hover:border-amber-500/50',
      };
    case 'silver':
      return {
        border: 'border-slate-300 dark:border-slate-600/60',
        bg: 'bg-gradient-to-br from-slate-200/20 via-white/80 to-slate-100/30 dark:from-slate-800/40 dark:via-slate-900/90 dark:to-slate-800/30',
        text: 'text-slate-800 dark:text-slate-200',
        iconBox: 'bg-gradient-to-br from-slate-400 to-slate-600 text-white shadow-md shadow-slate-400/20',
        progressBar: 'bg-slate-400 dark:bg-slate-300',
        ring: 'border-slate-300 dark:border-slate-500',
        badgeTag: 'text-slate-700 dark:text-slate-300 font-semibold',
        glow: 'hover:shadow-slate-400/10 hover:border-slate-400',
      };
    case 'gold':
      return {
        border: 'border-yellow-500/40 dark:border-yellow-500/30',
        bg: 'bg-gradient-to-br from-yellow-500/10 via-amber-50/50 to-yellow-50/30 dark:from-yellow-950/30 dark:via-slate-900/90 dark:to-amber-950/25',
        text: 'text-yellow-700 dark:text-yellow-300',
        iconBox: 'bg-gradient-to-br from-yellow-400 to-amber-500 text-slate-950 shadow-md shadow-yellow-500/25',
        progressBar: 'bg-yellow-400',
        ring: 'border-yellow-400/60',
        badgeTag: 'text-yellow-700 dark:text-yellow-400 font-bold',
        glow: 'hover:shadow-yellow-500/15 hover:border-yellow-400',
      };
    case 'platinum':
      return {
        border: 'border-cyan-500/40 dark:border-cyan-500/30',
        bg: 'bg-gradient-to-br from-cyan-500/10 via-sky-50/40 to-indigo-50/30 dark:from-cyan-950/30 dark:via-slate-900/90 dark:to-indigo-950/25',
        text: 'text-cyan-700 dark:text-cyan-300',
        iconBox: 'bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-md shadow-cyan-500/25',
        progressBar: 'bg-cyan-400',
        ring: 'border-cyan-400/60',
        badgeTag: 'text-cyan-700 dark:text-cyan-400 font-bold',
        glow: 'hover:shadow-cyan-500/15 hover:border-cyan-400',
      };
    case 'diamond':
      return {
        border: 'border-purple-500/40 dark:border-purple-500/30',
        bg: 'bg-gradient-to-br from-purple-500/15 via-fuchsia-50/30 to-pink-50/30 dark:from-purple-950/35 dark:via-slate-900/90 dark:to-pink-950/30',
        text: 'text-purple-700 dark:text-purple-300',
        iconBox: 'bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 text-white shadow-md shadow-purple-500/30',
        progressBar: 'bg-purple-500',
        ring: 'border-purple-400/60',
        badgeTag: 'text-purple-700 dark:text-purple-300 font-extrabold',
        glow: 'hover:shadow-purple-500/20 hover:border-purple-400 ring-1 ring-purple-500/20',
      };
  }
};
