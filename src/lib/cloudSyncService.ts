import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import {
  db,
  OperationType,
  handleFirestoreError,
  FirebaseUser,
} from './firebase';
import {
  AppSettings,
  DailyJournalDay,
  StreakData,
  StudySession,
  SubjectType,
  TaskItem,
  UserProfile,
} from '../types';
import { DEFAULT_SETTINGS, DEFAULT_STREAK } from '../data/initialData';

// Storage key prefixes — strictly isolated per account vs guest
const GUEST_PREFIX = 'studytracker_guest_v4_';
const REMEMBERED_EMAIL_KEY = 'studytracker_remembered_email_v1';

export const getUserCacheKey = (uid: string, slice: string) =>
  `studytracker_u_${uid}_${slice}_v4`;

export const getRememberedEmail = (): string => {
  try {
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
  } catch {
    return '';
  }
};

export const setRememberedEmail = (email: string) => {
  try {
    if (email.trim()) {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
    } else {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
  } catch {}
};

export const clearRememberedEmail = () => {
  try {
    localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  } catch {}
};

export const readLocalJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const writeLocalJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export const removeUserCache = (uid: string) => {
  try {
    const slices = ['user', 'settings', 'streak', 'tasks', 'sessions', 'daily_logs'];
    slices.forEach((slice) => localStorage.removeItem(getUserCacheKey(uid, slice)));
  } catch {}
};

export const GUEST_KEYS = {
  USER: `${GUEST_PREFIX}user`,
  SETTINGS: `${GUEST_PREFIX}settings`,
  STREAK: `${GUEST_PREFIX}streak`,
  TASKS: `${GUEST_PREFIX}tasks`,
  SESSIONS: `${GUEST_PREFIX}sessions`,
  DAILY_JOURNAL: `${GUEST_PREFIX}daily_logs`,
};

// --- Blueprint-matched sanitizers ---
const VALID_SUBJECTS: SubjectType[] = ['Physics', 'Chemistry', 'Biology', 'Mathematics'];
const safeSubject = (s: unknown): SubjectType =>
  VALID_SUBJECTS.includes(s as SubjectType) ? (s as SubjectType) : 'Physics';

const clampStr = (val: unknown, max: number, fallback = ''): string => {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, max);
};

const clampNum = (val: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.min(max, Math.max(min, n));
};

const safeId = (val: string): string => val.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);

const safeDateStr = (val: unknown): string => {
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  return new Date().toISOString().slice(0, 10);
};

const VALID_MOODS = ['focused', 'curious', 'breakthrough', 'steady', 'tired'] as const;

export const sanitizeSettings = (raw?: Partial<AppSettings>): AppSettings => ({
  theme: clampStr(raw?.theme || DEFAULT_SETTINGS.theme, 32, DEFAULT_SETTINGS.theme) as AppSettings['theme'],
  colorMode:
    raw?.colorMode === 'light' || raw?.colorMode === 'dark' || raw?.colorMode === 'system'
      ? raw.colorMode
      : DEFAULT_SETTINGS.colorMode,
  fontFamily:
    raw?.fontFamily === 'sans' ||
    raw?.fontFamily === 'mono' ||
    raw?.fontFamily === 'serif' ||
    raw?.fontFamily === 'dyslexic'
      ? raw.fontFamily
      : DEFAULT_SETTINGS.fontFamily,
  fontSize:
    raw?.fontSize === 'compact' || raw?.fontSize === 'normal' || raw?.fontSize === 'large'
      ? raw.fontSize
      : DEFAULT_SETTINGS.fontSize,
  soundEnabled: typeof raw?.soundEnabled === 'boolean' ? raw.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
  timerChime: typeof raw?.timerChime === 'boolean' ? raw.timerChime : DEFAULT_SETTINGS.timerChime,
  studyBreakReminders:
    typeof raw?.studyBreakReminders === 'boolean'
      ? raw.studyBreakReminders
      : DEFAULT_SETTINGS.studyBreakReminders,
  streakReminders:
    typeof raw?.streakReminders === 'boolean' ? raw.streakReminders : DEFAULT_SETTINGS.streakReminders,
  autoSaveCloud: typeof raw?.autoSaveCloud === 'boolean' ? raw.autoSaveCloud : true,
  targetWeeklyHours: clampNum(raw?.targetWeeklyHours, 1, 112, DEFAULT_SETTINGS.targetWeeklyHours),
});

export const sanitizeStreak = (raw?: Partial<StreakData>): StreakData => ({
  currentStreak: clampNum(raw?.currentStreak, 0, 10000, 0),
  bestStreak: clampNum(raw?.bestStreak, 0, 10000, 0),
  lastStudiedDate: clampStr(raw?.lastStudiedDate, 20, ''),
  freezeDaysLeft: clampNum(raw?.freezeDaysLeft, 0, 365, DEFAULT_STREAK.freezeDaysLeft),
  activeDates: Array.isArray(raw?.activeDates)
    ? raw.activeDates.filter((d): d is string => typeof d === 'string').slice(0, 1000)
    : [],
});

const sanitizeSessionPayload = (uid: string, session: StudySession) => {
  const id = safeId(session.id);
  const payload: Record<string, unknown> = {
    id,
    userId: uid,
    subject: safeSubject(session.subject),
    durationSeconds: clampNum(session.durationSeconds, 0, 86400, 0),
    date: safeDateStr(session.date),
    timestamp: clampStr(session.timestamp || new Date().toISOString(), 64),
    mode: session.mode === 'stopwatch' ? 'stopwatch' : 'timer',
  };
  if (typeof session.notes === 'string' && session.notes.length > 0) {
    payload.notes = clampStr(session.notes, 1000);
  }
  if (typeof session.taskId === 'string' && session.taskId.length > 0) {
    payload.taskId = clampStr(session.taskId, 128);
  }
  return { id, payload };
};

const sanitizeTaskPayload = (uid: string, task: TaskItem) => {
  const id = safeId(task.id);
  const payload: Record<string, unknown> = {
    id,
    userId: uid,
    title: clampStr(task.title.trim() || 'Untitled Task', 300, 'Untitled Task'),
    subject: safeSubject(task.subject),
    completed: Boolean(task.completed),
    dueDate: safeDateStr(task.dueDate),
    priority:
      task.priority === 'low' || task.priority === 'medium' || task.priority === 'high'
        ? task.priority
        : 'medium',
    estimatedMinutes: clampNum(task.estimatedMinutes, 0, 1440, 30),
  };
  if (typeof task.dueTime === 'string' && task.dueTime.length > 0) {
    payload.dueTime = clampStr(task.dueTime, 10);
  }
  if (typeof task.completedAt === 'string' && task.completedAt.length > 0) {
    payload.completedAt = clampStr(task.completedAt, 64);
  }
  if (typeof task.notes === 'string' && task.notes.length > 0) {
    payload.notes = clampStr(task.notes, 1000);
  }
  return { id, payload };
};

const sanitizeDailyLogPayload = (dateStr: string, day: DailyJournalDay) => {
  const safeDate = safeDateStr(dateStr);
  const payload: Record<string, unknown> = {
    date: safeDate,
    entries: Array.isArray(day.entries)
      ? day.entries.slice(0, 200).map((entry) => {
          const clean: Record<string, unknown> = {
            id: clampStr(entry.id, 128),
            type: entry.type === 'action' ? 'action' : 'thought',
            content: clampStr(entry.content, 2000),
            createdAtISO: clampStr(entry.createdAtISO, 64),
            timeLabelIST: clampStr(entry.timeLabelIST, 20),
            pinned: Boolean(entry.pinned),
          };
          if (typeof entry.completed === 'boolean') clean.completed = entry.completed;
          if (typeof entry.promptTag === 'string' && entry.promptTag) {
            clean.promptTag = clampStr(entry.promptTag, 80);
          }
          if (typeof entry.convertedTaskId === 'string' && entry.convertedTaskId) {
            clean.convertedTaskId = clampStr(entry.convertedTaskId, 128);
          }
          if (entry.convertedSubject && VALID_SUBJECTS.includes(entry.convertedSubject)) {
            clean.convertedSubject = entry.convertedSubject;
          }
          return clean;
        })
      : [],
    updatedAt: serverTimestamp(),
  };
  if (day.mood && (VALID_MOODS as readonly string[]).includes(day.mood)) {
    payload.mood = day.mood;
  }
  return { safeDate, payload };
};

// --- Avatar compression to stay well below Firestore's 1MB doc cap ---
export const compressAvatarImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 256;
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        if (dataUrl.length > 240000) {
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        } else {
          resolve(dataUrl);
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      } else {
        reject(new Error('Unexpected file data.'));
      }
    };
    reader.readAsDataURL(file);
  });
};

export interface CloudUserBundle {
  profile: UserProfile;
  settings: AppSettings;
  streak: StreakData;
  tasks: TaskItem[];
  sessions: StudySession[];
  dailyLogs: Record<string, DailyJournalDay>;
}

const isAdminEmail = (email?: string | null, emailVerified?: boolean | null) =>
  Boolean(
    emailVerified &&
      email &&
      (email.toLowerCase() === 'seas58630@gmail.com' ||
        email.toLowerCase() === 'admin@studytracker.io')
  );

export async function fetchAllUserDataFromCloud(
  fbUser: FirebaseUser,
  signupOverrides?: { name?: string; favoriteSubject?: SubjectType; targetDailyHours?: number }
): Promise<CloudUserBundle> {
  const uid = fbUser.uid;
  const userPath = `users/${uid}`;

  let profileDocExists = false;
  let profileData: Record<string, unknown> | null = null;

  try {
    const profileSnap = await getDoc(doc(db, 'users', uid));
    profileDocExists = profileSnap.exists();
    profileData = profileSnap.exists() ? (profileSnap.data() as Record<string, unknown>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const defaultJoinDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Brand-new account: create clean fresh cloud docs (NEVER pulls in guest data)
  if (!profileDocExists || !profileData) {
    const cleanProfile: UserProfile = {
      id: uid,
      name: clampStr(
        (signupOverrides?.name || '').trim() ||
          (fbUser.displayName || '').trim() ||
          (fbUser.email?.split('@')[0] || '').trim() ||
          'Student',
        100,
        'Student'
      ),
      email: clampStr(fbUser.email || '', 200),
      role: isAdminEmail(fbUser.email, fbUser.emailVerified) ? 'admin' : 'student',
      avatarUrl: clampStr(
        fbUser.photoURL ||
          `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(uid)}&backgroundColor=0f172a`,
        250000
      ),
      bio: 'Focused student building daily consistency.',
      targetDailyHours: clampNum(signupOverrides?.targetDailyHours, 0.5, 16, 4),
      favoriteSubject: safeSubject(signupOverrides?.favoriteSubject),
      targetExams: 'Exams & Finals',
      joinDate: defaultJoinDate,
      isGuest: false,
    };

    const cleanSettings = sanitizeSettings(DEFAULT_SETTINGS);
    const cleanStreak = sanitizeStreak(DEFAULT_STREAK);

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'users', uid), {
        id: cleanProfile.id,
        name: cleanProfile.name,
        email: cleanProfile.email,
        role: 'student', // Always student on client create; admin privileges come from verified email / admins registry
        avatarUrl: cleanProfile.avatarUrl,
        bio: cleanProfile.bio,
        targetDailyHours: cleanProfile.targetDailyHours,
        favoriteSubject: cleanProfile.favoriteSubject,
        targetExams: cleanProfile.targetExams,
        joinDate: cleanProfile.joinDate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'users', uid, 'meta', 'settings'), {
        ...cleanSettings,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'users', uid, 'meta', 'streak'), {
        ...cleanStreak,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }

    return {
      profile: cleanProfile,
      settings: cleanSettings,
      streak: cleanStreak,
      tasks: [],
      sessions: [],
      dailyLogs: {},
    };
  }

  // Existing account: restore profile, settings, streak, tasks, sessions, and daily journal
  const restoredProfile: UserProfile = {
    id: uid,
    name: clampStr(profileData.name || fbUser.displayName || 'Student', 100, 'Student'),
    email: clampStr(fbUser.email || profileData.email || '', 200),
    role:
      profileData.role === 'admin' || isAdminEmail(fbUser.email, fbUser.emailVerified)
        ? 'admin'
        : 'student',
    avatarUrl: clampStr(
      profileData.avatarUrl ||
        fbUser.photoURL ||
        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(uid)}`,
      250000
    ),
    bio: clampStr(profileData.bio || 'Focused student building daily consistency.', 500),
    targetDailyHours: clampNum(profileData.targetDailyHours, 0.5, 16, 4),
    favoriteSubject: safeSubject(profileData.favoriteSubject),
    targetExams: clampStr(profileData.targetExams || 'Exams & Finals', 200),
    joinDate: clampStr(profileData.joinDate || defaultJoinDate, 50),
    isGuest: false,
  };

  let restoredSettings = sanitizeSettings(DEFAULT_SETTINGS);
  let restoredStreak = sanitizeStreak(DEFAULT_STREAK);
  let restoredTasks: TaskItem[] = [];
  let restoredSessions: StudySession[] = [];
  const restoredDailyLogs: Record<string, DailyJournalDay> = {};

  try {
    const [settingsSnap, streakSnap, tasksSnap, sessionsSnap, dailyLogsSnap] = await Promise.all([
      getDoc(doc(db, 'users', uid, 'meta', 'settings')),
      getDoc(doc(db, 'users', uid, 'meta', 'streak')),
      getDocs(query(collection(db, 'users', uid, 'tasks'), limit(500))),
      getDocs(query(collection(db, 'users', uid, 'sessions'), limit(500))),
      getDocs(query(collection(db, 'users', uid, 'daily_logs'), limit(365))),
    ]);

    if (settingsSnap.exists()) {
      restoredSettings = sanitizeSettings(settingsSnap.data() as Partial<AppSettings>);
    } else {
      await setDoc(doc(db, 'users', uid, 'meta', 'settings'), {
        ...restoredSettings,
        updatedAt: serverTimestamp(),
      });
    }

    if (streakSnap.exists()) {
      restoredStreak = sanitizeStreak(streakSnap.data() as Partial<StreakData>);
    } else {
      await setDoc(doc(db, 'users', uid, 'meta', 'streak'), {
        ...restoredStreak,
        updatedAt: serverTimestamp(),
      });
    }

    restoredTasks = tasksSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: uid,
        title: String(data.title || ''),
        subject: safeSubject(data.subject),
        completed: Boolean(data.completed),
        dueDate: String(data.dueDate || ''),
        dueTime: data.dueTime ? String(data.dueTime) : undefined,
        priority:
          data.priority === 'low' || data.priority === 'medium' || data.priority === 'high'
            ? data.priority
            : 'medium',
        estimatedMinutes: Number(data.estimatedMinutes) || 30,
        completedAt: data.completedAt ? String(data.completedAt) : undefined,
        notes: data.notes ? String(data.notes) : undefined,
      };
    });

    restoredSessions = sessionsSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: uid,
          subject: safeSubject(data.subject),
          durationSeconds: Number(data.durationSeconds) || 0,
          date: String(data.date || ''),
          timestamp: String(data.timestamp || ''),
          notes: data.notes ? String(data.notes) : undefined,
          taskId: data.taskId ? String(data.taskId) : undefined,
          mode: (data.mode === 'stopwatch' ? 'stopwatch' : 'timer') as 'timer' | 'stopwatch',
        };
      })
      .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));

    dailyLogsSnap.docs.forEach((d) => {
      const data = d.data();
      restoredDailyLogs[d.id] = {
        date: String(data.date || d.id),
        mood: data.mood && (VALID_MOODS as readonly string[]).includes(data.mood) ? data.mood : undefined,
        entries: Array.isArray(data.entries) ? data.entries : [],
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  return {
    profile: restoredProfile,
    settings: restoredSettings,
    streak: restoredStreak,
    tasks: restoredTasks,
    sessions: restoredSessions,
    dailyLogs: restoredDailyLogs,
  };
}

export async function saveUserProfileToCloud(uid: string, updated: Partial<UserProfile>) {
  const path = `users/${uid}`;
  const allowedUpdates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof updated.name === 'string') allowedUpdates.name = clampStr(updated.name.trim() || 'Student', 100);
  if (typeof updated.avatarUrl === 'string') allowedUpdates.avatarUrl = clampStr(updated.avatarUrl, 250000);
  if (typeof updated.bio === 'string') allowedUpdates.bio = clampStr(updated.bio.trim(), 500);
  if (typeof updated.targetDailyHours === 'number') {
    allowedUpdates.targetDailyHours = clampNum(updated.targetDailyHours, 0.5, 16, 4);
  }
  if (updated.favoriteSubject) allowedUpdates.favoriteSubject = safeSubject(updated.favoriteSubject);
  if (typeof updated.targetExams === 'string') allowedUpdates.targetExams = clampStr(updated.targetExams.trim(), 200);
  if (typeof updated.joinDate === 'string') allowedUpdates.joinDate = clampStr(updated.joinDate, 50);

  try {
    await updateDoc(doc(db, 'users', uid), allowedUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUserSettingsToCloud(uid: string, settings: AppSettings) {
  const path = `users/${uid}/meta/settings`;
  try {
    await setDoc(doc(db, 'users', uid, 'meta', 'settings'), {
      ...sanitizeSettings(settings),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStreakToCloud(uid: string, streak: StreakData) {
  const path = `users/${uid}/meta/streak`;
  try {
    await setDoc(doc(db, 'users', uid, 'meta', 'streak'), {
      ...sanitizeStreak(streak),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStudySessionToCloud(uid: string, session: StudySession) {
  const { id, payload } = sanitizeSessionPayload(uid, session);
  const path = `users/${uid}/sessions/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'sessions', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteStudySessionFromCloud(uid: string, sessionId: string) {
  const id = safeId(sessionId);
  const path = `users/${uid}/sessions/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'sessions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveTaskToCloud(uid: string, task: TaskItem) {
  const { id, payload } = sanitizeTaskPayload(uid, task);
  const path = `users/${uid}/tasks/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'tasks', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTaskFromCloud(uid: string, taskId: string) {
  const id = safeId(taskId);
  const path = `users/${uid}/tasks/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'tasks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchSaveTasksToCloud(uid: string, tasks: TaskItem[]) {
  if (!tasks.length) return;
  const path = `users/${uid}/tasks`;
  try {
    for (let i = 0; i < tasks.length; i += 400) {
      const batch = writeBatch(db);
      tasks.slice(i, i + 400).forEach((task) => {
        const { id, payload } = sanitizeTaskPayload(uid, task);
        batch.set(doc(db, 'users', uid, 'tasks', id), payload);
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function batchDeleteTasksFromCloud(uid: string, taskIds: string[]) {
  if (!taskIds.length) return;
  const path = `users/${uid}/tasks`;
  try {
    for (let i = 0; i < taskIds.length; i += 400) {
      const batch = writeBatch(db);
      taskIds.slice(i, i + 400).forEach((tid) => {
        batch.delete(doc(db, 'users', uid, 'tasks', safeId(tid)));
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveDailyLogToCloud(uid: string, dateStr: string, day: DailyJournalDay) {
  const { safeDate, payload } = sanitizeDailyLogPayload(dateStr, day);
  const path = `users/${uid}/daily_logs/${safeDate}`;
  try {
    if (!day.mood && day.entries.length === 0) {
      await deleteDoc(doc(db, 'users', uid, 'daily_logs', safeDate));
    } else {
      await setDoc(doc(db, 'users', uid, 'daily_logs', safeDate), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAllUserSubcollectionsFromCloud(uid: string, removeProfileDoc = true) {
  const path = `users/${uid}`;
  try {
    const [tasksSnap, sessionsSnap, logsSnap] = await Promise.all([
      getDocs(query(collection(db, 'users', uid, 'tasks'), limit(500))),
      getDocs(query(collection(db, 'users', uid, 'sessions'), limit(500))),
      getDocs(query(collection(db, 'users', uid, 'daily_logs'), limit(500))),
    ]);

    const refs = [
      ...tasksSnap.docs.map((d) => d.ref),
      ...sessionsSnap.docs.map((d) => d.ref),
      ...logsSnap.docs.map((d) => d.ref),
      ...(removeProfileDoc
        ? [
            doc(db, 'users', uid, 'meta', 'settings'),
            doc(db, 'users', uid, 'meta', 'streak'),
            doc(db, 'users', uid),
          ]
        : []),
    ];

    for (let i = 0; i < refs.length; i += 400) {
      const batch = writeBatch(db);
      refs.slice(i, i + 400).forEach((ref) => batch.delete(ref));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
