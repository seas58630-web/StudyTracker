/**
 * Indian Standard Time (IST, UTC+05:30) Date and Streak Management Utilities.
 * All daily resets, streaks, task due dates, and study sessions operate on IST.
 */

// Timezone identifier for Indian Standard Time
export const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Returns today's date in Indian Standard Time (IST) as 'YYYY-MM-DD'.
 */
export const getTodayDateString = (date: Date = new Date()): string => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
};

/**
 * Returns yesterday's date in Indian Standard Time (IST) as 'YYYY-MM-DD'.
 */
export const getYesterdayDateString = (): string => {
  return getDateOffset(-1);
};

/**
 * Returns a date string (YYYY-MM-DD) offset by `offsetDays` from a base IST date.
 */
export const getDateOffset = (offsetDays: number, baseDateStr?: string): string => {
  const base = baseDateStr || getTodayDateString();
  const [year, month, day] = base.split('-').map(Number);
  // Using UTC Date constructor prevents local browser timezone shifts
  const targetUtc = new Date(Date.UTC(year, month - 1, day + offsetDays));
  return targetUtc.toISOString().split('T')[0];
};

/**
 * Calculates the difference in calendar days between two 'YYYY-MM-DD' strings.
 * E.g., getDaysDifference('2026-08-25', '2026-08-23') returns 2.
 */
export const getDaysDifference = (newerDateStr: string, olderDateStr: string): number => {
  if (!newerDateStr || !olderDateStr) return 9999;
  const [y1, m1, d1] = newerDateStr.split('-').map(Number);
  const [y2, m2, d2] = olderDateStr.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((utc1 - utc2) / msPerDay);
};

/**
 * Returns detailed IST date and time components.
 */
export const getISTComponents = (date: Date = new Date()) => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const findVal = (type: string) => {
    const p = parts.find((part) => part.type === type);
    return p ? parseInt(p.value, 10) : 0;
  };

  return {
    year: findVal('year'),
    month: findVal('month'),
    day: findVal('day'),
    hour: findVal('hour'),
    minute: findVal('minute'),
    second: findVal('second'),
  };
};

/**
 * Computes exact milliseconds remaining until next 00:00:00 IST midnight.
 */
export const getMsUntilNextISTMidnight = (): number => {
  const ist = getISTComponents(new Date());
  // Seconds elapsed today in IST
  const secondsElapsedToday = ist.hour * 3600 + ist.minute * 60 + ist.second;
  const secondsInDay = 86400;
  const remainingSeconds = Math.max(1, secondsInDay - secondsElapsedToday);
  return remainingSeconds * 1000;
};

/**
 * Validates and updates streak state against the current IST calendar date.
 * If a day was skipped in IST, applies streak freeze protection if available or resets streak.
 */
export interface StreakState {
  currentStreak: number;
  bestStreak: number;
  lastStudiedDate: string; // YYYY-MM-DD in IST
  freezeDaysLeft: number;
  activeDates: string[]; // List of YYYY-MM-DD in IST
}

export const evaluateDailyStreakIST = (
  streak: StreakState,
  todayIST: string = getTodayDateString()
): { updatedStreak: StreakState; changed: boolean } => {
  if (!streak.lastStudiedDate) {
    return { updatedStreak: streak, changed: false };
  }

  const daysSinceLastStudy = getDaysDifference(todayIST, streak.lastStudiedDate);

  // Already completed today or studied yesterday in IST (streak is active and maintained)
  if (daysSinceLastStudy <= 1) {
    return { updatedStreak: streak, changed: false };
  }

  // User missed 1 or more full days in IST (daysSinceLastStudy >= 2)
  const missedDays = daysSinceLastStudy - 1;

  if (streak.freezeDaysLeft >= missedDays && streak.currentStreak > 0) {
    // Automatically consume freeze day(s) to protect the streak
    const newFreeze = streak.freezeDaysLeft - missedDays;
    const yesterdayIST = getYesterdayDateString();
    const updated: StreakState = {
      ...streak,
      freezeDaysLeft: newFreeze,
      // Bridge the gap so today's session can continue the streak
      lastStudiedDate: yesterdayIST,
    };
    return { updatedStreak: updated, changed: true };
  }

  // Streak broken after unprotected gap
  if (streak.currentStreak > 0) {
    const updated: StreakState = {
      ...streak,
      currentStreak: 0,
    };
    return { updatedStreak: updated, changed: true };
  }

  return { updatedStreak: streak, changed: false };
};

/**
 * Checks if a YYYY-MM-DD date string corresponds to today in IST.
 */
export const isTodayIST = (dateStr: string, todayIST: string = getTodayDateString()): boolean => {
  return dateStr === todayIST;
};

/**
 * Checks if a YYYY-MM-DD date string is in the past relative to today in IST.
 */
export const isPastIST = (dateStr: string, todayIST: string = getTodayDateString()): boolean => {
  if (!dateStr) return false;
  return dateStr < todayIST;
};

/**
 * Formats a YYYY-MM-DD string into a friendly IST label (e.g. "Today · Mon, 24 Aug", "Yesterday", "Tomorrow").
 */
export const formatFriendlyISTDate = (dateStr: string, todayIST: string = getTodayDateString()): string => {
  if (!dateStr) return '';
  const diff = getDaysDifference(dateStr, todayIST);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';

  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(Date.UTC(y, m - 1, d));
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'UTC',
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(dateObj);
  } catch {
    return dateStr;
  }
};

/**
 * Returns formatted today display in IST, e.g. "Monday, 24 August 2026".
 */
export const getTodayISTLongFormat = (): string => {
  const ist = getISTComponents(new Date());
  const dateObj = new Date(Date.UTC(ist.year, ist.month - 1, ist.day));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(dateObj);
};
