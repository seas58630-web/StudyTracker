import { JEE_PYQ_ITEMS, JeePyqItem } from '../data/jeePyqDatabase';

export interface UserPyqAttemptRecord {
  questionId: string;
  selectedOptionId?: string;
  isCorrect: boolean;
  timeSpentSeconds: number;
  timestamp: string;
  chapterId: string;
  subject: string;
}

const LOCAL_PYQ_CACHE_KEY = 'studytracker_jee_pyqs_cache';
const LOCAL_ATTEMPTS_KEY = 'studytracker_pyq_attempts';

/**
 * Initializes and verifies JEE Mains PYQs in local device storage without any external database.
 */
export async function seedPyqsToFirestore(): Promise<{ count: number; error?: string }> {
  try {
    localStorage.setItem(LOCAL_PYQ_CACHE_KEY, JSON.stringify(JEE_PYQ_ITEMS));
    return { count: JEE_PYQ_ITEMS.length };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { count: JEE_PYQ_ITEMS.length, error: errorMsg };
  }
}

/**
 * Fetches all JEE Mains PYQs from local offline storage and built-in academic repository.
 * Zero database requirement.
 */
export async function fetchJeePyqsFromDatabase(): Promise<{ pyqs: JeePyqItem[]; fromCloud: boolean }> {
  try {
    const cached = localStorage.getItem(LOCAL_PYQ_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { pyqs: parsed, fromCloud: false };
      }
    }
  } catch {
    // Ignored fallback
  }

  // Pre-seed local cache
  try {
    localStorage.setItem(LOCAL_PYQ_CACHE_KEY, JSON.stringify(JEE_PYQ_ITEMS));
  } catch {
    // Ignored
  }

  return { pyqs: JEE_PYQ_ITEMS, fromCloud: false };
}

/**
 * Records a user's attempt on a specific JEE PYQ locally on the device without any database.
 */
export async function recordUserPyqAttempt(
  _userId: string | null,
  attempt: UserPyqAttemptRecord
): Promise<void> {
  try {
    const raw = localStorage.getItem(LOCAL_ATTEMPTS_KEY);
    const parsed: Record<string, UserPyqAttemptRecord> = raw ? JSON.parse(raw) : {};
    parsed[attempt.questionId] = attempt;
    localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(parsed));
  } catch (e) {
    console.error('Failed to save attempt to local storage:', e);
  }
}

/**
 * Retrieves all user attempts from local device storage without a database.
 */
export async function loadUserPyqAttempts(
  _userId: string | null
): Promise<Record<string, UserPyqAttemptRecord>> {
  let attempts: Record<string, UserPyqAttemptRecord> = {};

  try {
    const raw = localStorage.getItem(LOCAL_ATTEMPTS_KEY);
    if (raw) {
      attempts = JSON.parse(raw);
    }
  } catch {
    // Ignored
  }

  return attempts;
}

