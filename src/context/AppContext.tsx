import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import {
  UserProfile,
  TaskItem,
  StudySession,
  AppSettings,
  StreakData,
  SubjectType,
  ThemeType,
  MotivationalQuote,
  AdminUserData,
  DailyEntryType,
  DailyMoodType,
  DailyThoughtEntry,
  DailyJournalDay,
} from '../types';
import {
  DEFAULT_USER,
  DEFAULT_TASKS,
  INITIAL_STUDY_SESSIONS,
  DEFAULT_SETTINGS,
  DEFAULT_STREAK,
  SAMPLE_TASKS,
  SAMPLE_STUDY_SESSIONS,
  MOTIVATIONAL_QUOTES,
  getQuoteForToday,
  getTodayDateString,
  getDaysDifference,
} from '../data/initialData';
import {
  evaluateDailyStreakIST,
  getMsUntilNextISTMidnight,
} from '../utils/istDate';
import { soundManager } from '../utils/soundManager';
import { triggerStreakXpParticleBlast } from '../utils/streakXp';
import confetti from 'canvas-confetti';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  EmailAuthProvider,
  deleteUser,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  FirebaseUser,
} from '../lib/firebase';
import {
  GUEST_KEYS,
  getUserCacheKey,
  readLocalJson,
  writeLocalJson,
  removeUserCache,
  sanitizeSettings,
  sanitizeStreak,
  fetchAllUserDataFromCloud,
  saveUserProfileToCloud,
  saveUserSettingsToCloud,
  saveStreakToCloud,
  saveStudySessionToCloud,
  deleteStudySessionFromCloud,
  saveTaskToCloud,
  deleteTaskFromCloud,
  batchSaveTasksToCloud,
  batchDeleteTasksFromCloud,
  saveDailyLogToCloud,
  deleteAllUserSubcollectionsFromCloud,
} from '../lib/cloudSyncService';

export type AuthModalMode = 'login' | 'signup' | 'reset';

interface DeleteAccountOptions {
  password?: string;
}

export interface DeleteAccountResult {
  success: boolean;
  error?: string;
  requiresReauth?: boolean;
  authProvider?: 'password' | 'google';
}

interface AppContextType {
  // Navigation
  activeTab: 'dashboard' | 'history' | 'analytics' | 'profile' | 'settings' | 'auth' | 'admin';
  setActiveTab: (tab: 'dashboard' | 'history' | 'analytics' | 'profile' | 'settings' | 'auth' | 'admin') => void;

  // User Profile & Auth
  user: UserProfile;
  firebaseUser: FirebaseUser | null;
  isAdmin: boolean;
  isAuthLoading: boolean;
  authReady: boolean;
  isCloudSyncing: boolean;
  cloudSyncError: string | null;
  lastSyncedAt: string | null;
  updateUser: (updatedData: Partial<UserProfile>) => Promise<void>;

  // Auth Controls
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  authMode: AuthModalMode;
  setAuthMode: (mode: AuthModalMode) => void;
  loginWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signupWithEmail: (
    name: string,
    email: string,
    pass: string,
    favSubject: SubjectType,
    targetDailyHours: number
  ) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (signupOverrides?: {
    name?: string;
    favoriteSubject?: SubjectType;
    targetDailyHours?: number;
  }) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  refreshAccountFromCloud: () => Promise<{ success: boolean; error?: string }>;
  deleteAccount: (options?: DeleteAccountOptions) => Promise<DeleteAccountResult>;
  logout: () => Promise<void>;
  continueAsGuest: () => void;

  // Tasks Management
  tasks: TaskItem[];
  todayDateIST: string;
  addTask: (task: Omit<TaskItem, 'id'>) => Promise<string>;
  toggleTaskCompleted: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updateTask: (id: string, updated: Partial<TaskItem>) => Promise<void>;
  rolloverIncompleteTasksToToday: () => Promise<number>;
  clearCompletedTasks: () => Promise<void>;

  // Daily Thoughts & Actions Journal (keyed by IST YYYY-MM-DD)
  dailyLogs: Record<string, DailyJournalDay>;
  setDailyMood: (dateStr: string, mood: DailyMoodType | undefined) => void;
  addDailyEntry: (dateStr: string, payload: { type: DailyEntryType; content: string; promptTag?: string }) => void;
  toggleDailyEntryCompleted: (dateStr: string, entryId: string) => void;
  toggleDailyEntryPinned: (dateStr: string, entryId: string) => void;
  updateDailyEntryContent: (dateStr: string, entryId: string, content: string) => void;
  deleteDailyEntry: (dateStr: string, entryId: string) => void;
  promoteDailyEntryToTask: (dateStr: string, entryId: string, subject: SubjectType) => Promise<void>;

  // Study Sessions Management
  sessions: StudySession[];
  logStudySession: (session: Omit<StudySession, 'id' | 'timestamp'>) => Promise<void>;
  deleteStudySession: (id: string) => Promise<void>;

  // Streak & Activity
  streak: StreakData;
  useFreezeDay: () => void;

  // Settings & Theme
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  resetAllData: () => void;
  loadSampleData: () => void;
  exportDataJSON: () => void;
  importDataJSON: (jsonStr: string) => boolean;

  // Daily Quote & Micro-Interactions
  currentQuote: MotivationalQuote;
  refreshQuote: () => void;
  triggerCelebration: () => void;
  triggerStreakXpParticleCelebration: () => void;

  // Admin Data Management
  fetchAllUsersForAdmin: () => Promise<AdminUserData[]>;
  adminRefreshTrigger: number;
  triggerAdminRefresh: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const ACTIVE_TIMER_STORAGE_KEY = 'studytracker_active_study_session_v4';
const VALID_THEMES: ThemeType[] = ['matrix', 'midnight', 'sunset', 'forest', 'avengers'];

const normalizeSettings = (raw?: Partial<AppSettings>): AppSettings => {
  const clean = sanitizeSettings(raw);
  if (!VALID_THEMES.includes(clean.theme)) {
    clean.theme = 'matrix';
  }
  return clean;
};

const loadGuestSnapshot = () => {
  const savedUser = readLocalJson<UserProfile | null>(GUEST_KEYS.USER, null);
  const user: UserProfile =
    savedUser && typeof savedUser === 'object'
      ? { ...DEFAULT_USER, ...savedUser, isGuest: true }
      : { ...DEFAULT_USER, isGuest: true };

  const rawSettings = readLocalJson<Partial<AppSettings> | null>(GUEST_KEYS.SETTINGS, DEFAULT_SETTINGS);
  const settings = normalizeSettings(rawSettings && typeof rawSettings === 'object' ? rawSettings : DEFAULT_SETTINGS);

  const rawTasks = readLocalJson<unknown>(GUEST_KEYS.TASKS, DEFAULT_TASKS);
  const tasks = Array.isArray(rawTasks) ? (rawTasks as TaskItem[]) : DEFAULT_TASKS;

  const rawSessions = readLocalJson<unknown>(GUEST_KEYS.SESSIONS, INITIAL_STUDY_SESSIONS);
  const sessions = Array.isArray(rawSessions) ? (rawSessions as StudySession[]) : INITIAL_STUDY_SESSIONS;

  const rawDailyLogs = readLocalJson<unknown>(GUEST_KEYS.DAILY_JOURNAL, {});
  const dailyLogs =
    rawDailyLogs && typeof rawDailyLogs === 'object' && !Array.isArray(rawDailyLogs)
      ? (rawDailyLogs as Record<string, DailyJournalDay>)
      : {};

  const savedStreak = sanitizeStreak(
    readLocalJson<Partial<StreakData>>(GUEST_KEYS.STREAK, DEFAULT_STREAK)
  );
  const { updatedStreak } = evaluateDailyStreakIST(savedStreak);

  return { user, settings, tasks, sessions, dailyLogs, streak: updatedStreak };
};

const mapFirebaseAuthError = (err: unknown, fallback: string): string => {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  if (code) {
    console.warn('Firebase Auth error code:', code);
  }
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password. Please check your details and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method (such as email and password). Please sign in with that method instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again, or use email sign-in.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completing.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window is already open. Please finish or close it first.';
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return `The domain "${host}" is not authorized for Google Sign-In yet. In Firebase Console → Authentication → Settings → Authorized domains, click Add domain and paste "${host}" (without https:// or /).`;
    }
    case 'auth/web-storage-unsupported':
      return 'Your browser is blocking cookies or site storage needed for Google Sign-In. Try enabling third-party cookies or using email sign-in.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Console yet. Please check Authentication → Sign-in method.';
    case 'auth/configuration-not-found':
    case 'auth/invalid-api-key':
      return 'Firebase Authentication is not configured correctly for this project.';
    case 'auth/internal-error':
      return 'Google Sign-In hit a temporary error. Please allow popups, refresh the page, and try again.';
    case 'auth/requires-recent-login':
      return 'For security, please confirm your sign-in before deleting your account.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    default:
      return code ? `${fallback} (${code})` : fallback;
  }
};

const clearActiveTimerStorage = () => {
  try {
    localStorage.removeItem(ACTIVE_TIMER_STORAGE_KEY);
  } catch {}
};

const isAdminEmailAddress = (email?: string | null, emailVerified?: boolean | null) =>
  Boolean(
    emailVerified &&
      email &&
      (email.toLowerCase() === 'seas58630@gmail.com' ||
        email.toLowerCase() === 'admin@studytracker.io')
  );

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'analytics' | 'profile' | 'settings' | 'auth' | 'admin'>('dashboard');

  // Initial guest snapshot loaded synchronously for zero flicker in guest mode
  const initialGuestRef = useRef<ReturnType<typeof loadGuestSnapshot> | null>(null);
  if (!initialGuestRef.current) {
    initialGuestRef.current = loadGuestSnapshot();
  }

  // Auth & cloud sync state
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [activeStorageUid, setActiveStorageUid] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isCloudSyncing, setIsCloudSyncing] = useState<boolean>(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<AuthModalMode>('login');
  const [adminRefreshTrigger, setAdminRefreshTrigger] = useState<number>(0);

  // Scoped application state
  const [user, setUser] = useState<UserProfile>(initialGuestRef.current.user);
  const [settings, setSettings] = useState<AppSettings>(initialGuestRef.current.settings);
  const [tasks, setTasks] = useState<TaskItem[]>(initialGuestRef.current.tasks);
  const [sessions, setSessions] = useState<StudySession[]>(initialGuestRef.current.sessions);
  const [streak, setStreak] = useState<StreakData>(initialGuestRef.current.streak);
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyJournalDay>>(
    initialGuestRef.current.dailyLogs
  );

  // Today's Date in Indian Standard Time (IST)
  const [todayDateIST, setTodayDateIST] = useState<string>(() => getTodayDateString());
  const [currentQuote, setCurrentQuote] = useState<MotivationalQuote>(() => getQuoteForToday());

  // Refs for race-condition protection
  const currentAuthUidRef = useRef<string | null>(null);
  const prevAuthUidRef = useRef<string | null>(null);
  const hydratingRef = useRef<boolean>(false);
  const inFlightHydrationRef = useRef<{
    uid: string;
    promise: Promise<{ success: boolean; error?: string }>;
  } | null>(null);
  const pendingSignupRef = useRef<{
    name?: string;
    favoriteSubject?: SubjectType;
    targetDailyHours?: number;
  } | null>(null);
  const settingsSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAdmin = Boolean(
    isAdminEmailAddress(firebaseUser?.email, firebaseUser?.emailVerified) ||
      user.role === 'admin'
  );

  // Helper to apply a complete cloud/cache bundle to React state + UID-scoped cache
  const applyAccountBundle = useCallback(
    (
      uid: string,
      bundle: {
        profile: UserProfile;
        settings: AppSettings;
        streak: StreakData;
        tasks: TaskItem[];
        sessions: StudySession[];
        dailyLogs: Record<string, DailyJournalDay>;
      }
    ) => {
      const cleanSettings = normalizeSettings(bundle.settings);
      const { updatedStreak, changed } = evaluateDailyStreakIST(sanitizeStreak(bundle.streak));

      setUser(bundle.profile);
      setSettings(cleanSettings);
      setTasks(bundle.tasks);
      setSessions(bundle.sessions);
      setStreak(updatedStreak);
      setDailyLogs(bundle.dailyLogs);
      setActiveStorageUid(uid);

      writeLocalJson(getUserCacheKey(uid, 'user'), bundle.profile);
      writeLocalJson(getUserCacheKey(uid, 'settings'), cleanSettings);
      writeLocalJson(getUserCacheKey(uid, 'streak'), updatedStreak);
      writeLocalJson(getUserCacheKey(uid, 'tasks'), bundle.tasks);
      writeLocalJson(getUserCacheKey(uid, 'sessions'), bundle.sessions);
      writeLocalJson(getUserCacheKey(uid, 'daily_logs'), bundle.dailyLogs);

      return { updatedStreak, streakWasEvaluated: changed };
    },
    []
  );

  // Reset UI cleanly to isolated guest state (never retains previous user data)
  const applyGuestModeState = useCallback(() => {
    const guest = loadGuestSnapshot();
    setUser(guest.user);
    setSettings(guest.settings);
    setTasks(guest.tasks);
    setSessions(guest.sessions);
    setStreak(guest.streak);
    setDailyLogs(guest.dailyLogs);
    setActiveStorageUid(null);
    setCloudSyncError(null);
    setLastSyncedAt(null);
  }, []);

  // Hydrate authenticated user strictly from UID-scoped cache & Firestore (deduplicated per UID)
  const hydrateUserFromCloud = useCallback(
    (
      fbUser: FirebaseUser,
      signupOverrides?: { name?: string; favoriteSubject?: SubjectType; targetDailyHours?: number }
    ): Promise<{ success: boolean; error?: string }> => {
      const uid = fbUser.uid;
      if (inFlightHydrationRef.current && inFlightHydrationRef.current.uid === uid) {
        return inFlightHydrationRef.current.promise;
      }

      const run = async (): Promise<{ success: boolean; error?: string }> => {
        hydratingRef.current = true;
        setIsCloudSyncing(true);
        setCloudSyncError(null);

        // Step 1: Switch in-memory state immediately to UID-scoped cache OR clean blank account (never guest data)
        const cachedUser = readLocalJson<UserProfile | null>(getUserCacheKey(uid, 'user'), null);
        if (cachedUser && typeof cachedUser === 'object') {
          const rawSettings = readLocalJson<Partial<AppSettings> | null>(
            getUserCacheKey(uid, 'settings'),
            DEFAULT_SETTINGS
          );
          const cachedSettings = normalizeSettings(
            rawSettings && typeof rawSettings === 'object' ? rawSettings : DEFAULT_SETTINGS
          );
          const cachedStreak = sanitizeStreak(
            readLocalJson<Partial<StreakData>>(getUserCacheKey(uid, 'streak'), DEFAULT_STREAK)
          );
          const rawTasks = readLocalJson<unknown>(getUserCacheKey(uid, 'tasks'), []);
          const cachedTasks = Array.isArray(rawTasks) ? (rawTasks as TaskItem[]) : [];
          const rawSessions = readLocalJson<unknown>(getUserCacheKey(uid, 'sessions'), []);
          const cachedSessions = Array.isArray(rawSessions) ? (rawSessions as StudySession[]) : [];
          const rawLogs = readLocalJson<unknown>(getUserCacheKey(uid, 'daily_logs'), {});
          const cachedLogs =
            rawLogs && typeof rawLogs === 'object' && !Array.isArray(rawLogs)
              ? (rawLogs as Record<string, DailyJournalDay>)
              : {};
          setUser({ ...cachedUser, id: uid, isGuest: false });
          setSettings(cachedSettings);
          setStreak(evaluateDailyStreakIST(cachedStreak).updatedStreak);
          setTasks(cachedTasks);
          setSessions(cachedSessions);
          setDailyLogs(cachedLogs);
        } else {
          const freshPlaceholder: UserProfile = {
            id: uid,
            name:
              (signupOverrides?.name || '').trim() ||
              (fbUser.displayName || '').trim() ||
              (fbUser.email?.split('@')[0] || '').trim() ||
              'Student',
            email: fbUser.email || '',
            role: isAdminEmailAddress(fbUser.email, fbUser.emailVerified) ? 'admin' : 'student',
            avatarUrl:
              fbUser.photoURL ||
              `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(uid)}&backgroundColor=0f172a`,
            bio: 'Focused student building daily consistency.',
            targetDailyHours: signupOverrides?.targetDailyHours || 4,
            favoriteSubject: signupOverrides?.favoriteSubject || 'Physics',
            targetExams: 'Exams & Finals',
            joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            isGuest: false,
          };
          setUser(freshPlaceholder);
          setSettings(normalizeSettings(DEFAULT_SETTINGS));
          setStreak(sanitizeStreak(DEFAULT_STREAK));
          setTasks([]);
          setSessions([]);
          setDailyLogs({});
        }
        setActiveStorageUid(uid);

        // Step 2: Pull authoritative state from Firestore (with timeout so UI never spins forever)
        try {
          const timeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('cloud-sync-timeout')), 15000);
          });
          const bundle = await Promise.race([
            fetchAllUserDataFromCloud(fbUser, signupOverrides),
            timeoutPromise,
          ]);

          // Guard if user signed out or switched mid-request
          if (currentAuthUidRef.current !== uid) {
            return { success: false, error: 'Account changed during sync.' };
          }

          const { updatedStreak, streakWasEvaluated } = applyAccountBundle(uid, bundle);
          setLastSyncedAt(new Date().toISOString());

          if (streakWasEvaluated) {
            void saveStreakToCloud(uid, updatedStreak).catch(() => {});
          }
          return { success: true };
        } catch (err) {
          if (currentAuthUidRef.current === uid) {
            const msgText = err instanceof Error ? err.message : '';
            const message = msgText.includes('cloud-sync-timeout')
              ? 'Cloud sync is taking longer than expected. Your account is signed in and will retry automatically.'
              : msgText.includes('offline')
              ? 'You appear to be offline. Showing saved account data.'
              : 'Could not sync with cloud right now. Changes will retry when online.';
            setCloudSyncError(message);
          }
          return { success: false, error: 'Could not refresh account data from cloud.' };
        } finally {
          if (currentAuthUidRef.current === uid) {
            setIsCloudSyncing(false);
          }
          hydratingRef.current = false;
          if (inFlightHydrationRef.current?.uid === uid) {
            inFlightHydrationRef.current = null;
          }
        }
      };

      const promise = run();
      inFlightHydrationRef.current = { uid, promise };
      return promise;
    },
    [applyAccountBundle]
  );

  // LocalStorage persistence strictly separated by active storage scope (UID vs Guest)
  useEffect(() => {
    if (!authReady) return;
    if (activeStorageUid) {
      writeLocalJson(getUserCacheKey(activeStorageUid, 'user'), user);
    } else if (!currentAuthUidRef.current) {
      writeLocalJson(GUEST_KEYS.USER, { ...user, isGuest: true });
    }
  }, [user, activeStorageUid, authReady]);

  useEffect(() => {
    if (!authReady) return;
    if (activeStorageUid) {
      writeLocalJson(getUserCacheKey(activeStorageUid, 'settings'), settings);
    } else if (!currentAuthUidRef.current) {
      writeLocalJson(GUEST_KEYS.SETTINGS, settings);
    }
  }, [settings, activeStorageUid, authReady]);

  useEffect(() => {
    if (!authReady) return;
    if (activeStorageUid) {
      writeLocalJson(getUserCacheKey(activeStorageUid, 'tasks'), tasks);
    } else if (!currentAuthUidRef.current) {
      writeLocalJson(GUEST_KEYS.TASKS, tasks);
    }
  }, [tasks, activeStorageUid, authReady]);

  useEffect(() => {
    if (!authReady) return;
    if (activeStorageUid) {
      writeLocalJson(getUserCacheKey(activeStorageUid, 'daily_logs'), dailyLogs);
    } else if (!currentAuthUidRef.current) {
      writeLocalJson(GUEST_KEYS.DAILY_JOURNAL, dailyLogs);
    }
  }, [dailyLogs, activeStorageUid, authReady]);

  useEffect(() => {
    if (!authReady) return;
    if (activeStorageUid) {
      writeLocalJson(getUserCacheKey(activeStorageUid, 'sessions'), sessions);
    } else if (!currentAuthUidRef.current) {
      writeLocalJson(GUEST_KEYS.SESSIONS, sessions);
    }
  }, [sessions, activeStorageUid, authReady]);

  useEffect(() => {
    if (!authReady) return;
    if (activeStorageUid) {
      writeLocalJson(getUserCacheKey(activeStorageUid, 'streak'), streak);
    } else if (!currentAuthUidRef.current) {
      writeLocalJson(GUEST_KEYS.STREAK, streak);
    }
  }, [streak, activeStorageUid, authReady]);

  // Apply HTML Root Theme Class & Typography Settings
  useEffect(() => {
    const root = document.documentElement;

    root.classList.remove('theme-matrix', 'theme-midnight', 'theme-sunset', 'theme-forest', 'theme-avengers');
    root.classList.add(`theme-${settings.theme}`);

    root.classList.remove('font-sans', 'font-mono', 'font-serif', 'font-dyslexic');
    root.classList.add(`font-${settings.fontFamily}`);

    root.classList.remove('text-scale-compact', 'text-scale-normal', 'text-scale-large');
    root.classList.add(`text-scale-${settings.fontSize}`);

    const applyColorMode = () => {
      let isDark = true;
      if (settings.colorMode === 'light') {
        isDark = false;
      } else if (settings.colorMode === 'dark') {
        isDark = true;
      } else if (settings.colorMode === 'system') {
        isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      }

      if (isDark) {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }
    };

    applyColorMode();

    if (settings.colorMode === 'system' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyColorMode();
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [settings.theme, settings.colorMode, settings.fontFamily, settings.fontSize]);

  // Firebase Auth State Listener
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      const nextUid = fbUser?.uid || null;
      const prevUid = prevAuthUidRef.current;

      // Clear active running timer when switching between identities so timers never leak across accounts
      if (prevUid !== null && prevUid !== nextUid) {
        clearActiveTimerStorage();
      } else if (prevUid === null && nextUid !== null) {
        // Switching from guest to signed-in account: don't inherit guest timer
        if (authReady) {
          clearActiveTimerStorage();
        }
      }

      prevAuthUidRef.current = nextUid;
      currentAuthUidRef.current = nextUid;
      setFirebaseUser(fbUser);
      setIsAuthLoading(false);
      setAuthReady(true);

      if (fbUser) {
        const overrides = pendingSignupRef.current || undefined;
        pendingSignupRef.current = null;
        await hydrateUserFromCloud(fbUser, overrides);
      } else {
        setIsCloudSyncing(false);
        applyGuestModeState();
      }
    });

    return () => {
      unsubscribeAuth();
      if (settingsSyncTimerRef.current) clearTimeout(settingsSyncTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrateUserFromCloud, applyGuestModeState]);

  const triggerAdminRefresh = () => {
    setAdminRefreshTrigger((prev) => prev + 1);
  };

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors:
          settings.theme === 'avengers'
            ? ['#ef4444', '#f59e0b', '#0284c7']
            : settings.theme === 'forest'
            ? ['#22c55e', '#10b981', '#34d399']
            : settings.theme === 'sunset'
            ? ['#f97316', '#e11d48', '#fbbf24']
            : ['#a855f7', '#0d9488', '#38bdf8'],
      });
    } catch {
      // safe fallback
    }
  };

  const triggerStreakXpParticleCelebration = () => {
    triggerStreakXpParticleBlast(settings.theme, settings.soundEnabled);
  };

  const refreshQuote = () => {
    const randomIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    setCurrentQuote(MOTIVATIONAL_QUOTES[randomIndex]);
  };

  // --- Auth Operations ---
  const loginWithEmail = async (
    emailStr: string,
    passStr: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      await signInWithEmailAndPassword(auth, emailStr.trim(), passStr);
      setShowAuthModal(false);
      triggerCelebration();
      if (settings.soundEnabled) soundManager.playSuccess();
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: mapFirebaseAuthError(err, 'Failed to sign in. Please check your credentials.'),
      };
    }
  };

  const signupWithEmail = async (
    nameStr: string,
    emailStr: string,
    passStr: string,
    favSubject: SubjectType,
    targetDailyHours: number
  ): Promise<{ success: boolean; error?: string }> => {
    const trimmedName = nameStr.trim() || 'Student';
    pendingSignupRef.current = {
      name: trimmedName,
      favoriteSubject: favSubject,
      targetDailyHours: targetDailyHours || 4,
    };

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, emailStr.trim(), passStr);
      const fbUser = userCredential.user;

      // Keep Auth displayName synchronized and send optional verification email silently
      void updateProfile(fbUser, { displayName: trimmedName }).catch(() => {});
      void sendEmailVerification(fbUser).catch(() => {});

      setShowAuthModal(false);
      triggerCelebration();
      if (settings.soundEnabled) soundManager.playSuccess();
      return { success: true };
    } catch (err) {
      pendingSignupRef.current = null;
      return {
        success: false,
        error: mapFirebaseAuthError(err, 'Failed to create account. Please try again.'),
      };
    }
  };

  const loginWithGoogle = async (signupOverrides?: {
    name?: string;
    favoriteSubject?: SubjectType;
    targetDailyHours?: number;
  }): Promise<{ success: boolean; error?: string }> => {
    // Store optional signup preferences synchronously before opening popup so onAuthStateChanged shares them
    if (signupOverrides) {
      pendingSignupRef.current = {
        name: signupOverrides.name?.trim() || undefined,
        favoriteSubject: signupOverrides.favoriteSubject,
        targetDailyHours: signupOverrides.targetDailyHours,
      };
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    try {
      // Keep signInWithPopup as the first call to preserve the browser user-gesture context
      const popupPromise = signInWithPopup(auth, googleProvider);
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          const err = new Error('Google sign-in timed out.') as Error & { code: string };
          err.code = 'auth/popup-timeout';
          reject(err);
        }, 45000);
      });

      const result = await Promise.race([popupPromise, timeoutPromise]);
      if (timeoutId) clearTimeout(timeoutId);
      const fbUser = result.user;

      // Update auth state and trigger cloud profile setup/restore in the background
      // (closing the modal immediately so Firestore latency never freezes the sign-in button)
      const overridesToUse = pendingSignupRef.current || signupOverrides;
      pendingSignupRef.current = null;
      currentAuthUidRef.current = fbUser.uid;
      prevAuthUidRef.current = fbUser.uid;
      setFirebaseUser(fbUser);

      void hydrateUserFromCloud(fbUser, overridesToUse);

      setShowAuthModal(false);
      triggerCelebration();
      if (settings.soundEnabled) soundManager.playSuccess();
      return { success: true };
    } catch (err) {
      if (timeoutId) clearTimeout(timeoutId);
      pendingSignupRef.current = null;
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-timeout') {
        return {
          success: false,
          error:
            'Google sign-in did not respond in time. Please check if your browser blocked the popup window, try allowing popups for this site, or sign up with email below.',
        };
      }
      return {
        success: false,
        error: mapFirebaseAuthError(err, 'Google sign-in failed. Please try again.'),
      };
    }
  };

  const resetPassword = async (emailStr: string): Promise<{ success: boolean; error?: string }> => {
    const trimmed = emailStr.trim();
    if (!trimmed) {
      return { success: false, error: 'Please enter your account email address.' };
    }
    try {
      await sendPasswordResetEmail(auth, trimmed);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: mapFirebaseAuthError(err, 'Could not send reset email. Please check the address and try again.'),
      };
    }
  };

  const refreshAccountFromCloud = async (): Promise<{ success: boolean; error?: string }> => {
    if (!firebaseUser) {
      return { success: false, error: 'Please sign in to refresh your cloud account.' };
    }
    return hydrateUserFromCloud(firebaseUser);
  };

  const logout = async () => {
    const prevUid = currentAuthUidRef.current;
    if (settingsSyncTimerRef.current) {
      clearTimeout(settingsSyncTimerRef.current);
      settingsSyncTimerRef.current = null;
    }

    try {
      await firebaseSignOut(auth);
    } catch {
      // safe fallback
    }

    if (prevUid) {
      removeUserCache(prevUid);
    }
    clearActiveTimerStorage();
    currentAuthUidRef.current = null;
    prevAuthUidRef.current = null;
    setFirebaseUser(null);
    applyGuestModeState();
    setActiveTab('dashboard');
    if (settings.soundEnabled) soundManager.playClick();
  };

  const deleteAccount = async (options?: DeleteAccountOptions): Promise<DeleteAccountResult> => {
    const fbUser = auth.currentUser;
    if (!fbUser) {
      return { success: false, error: 'You must be signed in to delete your account.' };
    }

    const uid = fbUser.uid;
    const isPasswordProvider = fbUser.providerData.some((p) => p.providerId === 'password');

    // Step 1: Re-authenticate BEFORE deleting any Firestore data so we never leave half-deleted accounts
    try {
      if (isPasswordProvider) {
        if (!options?.password) {
          return {
            success: false,
            requiresReauth: true,
            authProvider: 'password',
            error: 'Please enter your current password to confirm account deletion.',
          };
        }
        if (!fbUser.email) {
          return { success: false, error: 'Account email not available for verification.' };
        }
        const credential = EmailAuthProvider.credential(fbUser.email, options.password);
        await reauthenticateWithCredential(fbUser, credential);
      } else {
        await reauthenticateWithPopup(fbUser, googleProvider);
      }
    } catch (err) {
      return {
        success: false,
        requiresReauth: true,
        authProvider: isPasswordProvider ? 'password' : 'google',
        error: mapFirebaseAuthError(err, 'Verification failed. Please try again to delete your account.'),
      };
    }

    // Step 2: Wipe user's Firestore data & local caches
    try {
      await deleteAllUserSubcollectionsFromCloud(uid, true);
    } catch {
      return {
        success: false,
        error: 'Could not remove your cloud data right now. Please try again.',
      };
    }

    // Step 3: Delete Firebase Auth user record
    try {
      await deleteUser(fbUser);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      return {
        success: false,
        requiresReauth: code === 'auth/requires-recent-login',
        authProvider: isPasswordProvider ? 'password' : 'google',
        error: mapFirebaseAuthError(err, 'Could not complete account deletion. Please sign in again and retry.'),
      };
    }

    if (settingsSyncTimerRef.current) {
      clearTimeout(settingsSyncTimerRef.current);
      settingsSyncTimerRef.current = null;
    }
    removeUserCache(uid);
    clearActiveTimerStorage();
    currentAuthUidRef.current = null;
    prevAuthUidRef.current = null;
    setFirebaseUser(null);
    applyGuestModeState();
    setActiveTab('dashboard');
    return { success: true };
  };

  const continueAsGuest = () => {
    setShowAuthModal(false);
    if (settings.soundEnabled) soundManager.playClick();
  };

  // --- Profile Update ---
  const updateUser = async (updatedData: Partial<UserProfile>) => {
    const uid = currentAuthUidRef.current;
    // Never allow editing auth email or role on client-side for signed-in accounts
    const safeUpdate: Partial<UserProfile> = uid
      ? { ...updatedData, email: user.email, role: user.role, isGuest: false }
      : { ...updatedData, isGuest: true };

    const updated = { ...user, ...safeUpdate };
    setUser(updated);

    if (uid && auth.currentUser) {
      try {
        await saveUserProfileToCloud(uid, safeUpdate);
        if (typeof safeUpdate.name === 'string' && safeUpdate.name.trim()) {
          void updateProfile(auth.currentUser, { displayName: safeUpdate.name.trim() }).catch(() => {});
        }
        setLastSyncedAt(new Date().toISOString());
        setCloudSyncError(null);
      } catch {
        setCloudSyncError('Profile saved locally. Cloud sync will retry later.');
      }
    }

    if (settings.soundEnabled) soundManager.playClick();
  };

  // --- Settings (per-user cloud synced, debounced) ---
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    const uid = currentAuthUidRef.current;
    setSettings((prev) => {
      const updated = normalizeSettings({ ...prev, ...newSettings });
      if (uid) {
        if (settingsSyncTimerRef.current) clearTimeout(settingsSyncTimerRef.current);
        settingsSyncTimerRef.current = setTimeout(() => {
          void saveUserSettingsToCloud(uid, updated)
            .then(() => {
              if (currentAuthUidRef.current === uid) {
                setLastSyncedAt(new Date().toISOString());
              }
            })
            .catch(() => {
              if (currentAuthUidRef.current === uid) {
                setCloudSyncError('Settings saved on this device. Cloud sync pending.');
              }
            });
        }, 250);
      }
      return updated;
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  // --- Tasks CRUD ---
  const addTask = async (taskData: Omit<TaskItem, 'id'>): Promise<string> => {
    const uid = currentAuthUidRef.current;
    const newId = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newTask: TaskItem = {
      ...taskData,
      id: newId,
      userId: uid || undefined,
    };

    setTasks((prev) => [newTask, ...prev]);

    if (uid) {
      void saveTaskToCloud(uid, newTask)
        .then(() => setLastSyncedAt(new Date().toISOString()))
        .catch(() => setCloudSyncError('Task saved locally. Cloud sync pending.'));
    }

    if (settings.soundEnabled) soundManager.playTaskAdd();
    return newId;
  };

  const toggleTaskCompleted = async (id: string) => {
    const uid = currentAuthUidRef.current;
    let completedState = false;
    let updatedTaskRef: TaskItem | null = null;

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextCompleted = !t.completed;
          completedState = nextCompleted;
          const nextTask: TaskItem = {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
          updatedTaskRef = nextTask;
          return nextTask;
        }
        return t;
      })
    );

    if (uid && updatedTaskRef) {
      void saveTaskToCloud(uid, updatedTaskRef).catch(() =>
        setCloudSyncError('Task update pending cloud sync.')
      );
    }

    if (completedState) {
      if (settings.soundEnabled) soundManager.playTaskComplete();
      void recordActivityForDate();
    }
  };

  const deleteTask = async (id: string) => {
    const uid = currentAuthUidRef.current;
    setTasks((prev) => prev.filter((t) => t.id !== id));

    if (uid) {
      void deleteTaskFromCloud(uid, id).catch(() =>
        setCloudSyncError('Could not sync task deletion right now.')
      );
    }

    if (settings.soundEnabled) soundManager.playClick();
  };

  const updateTask = async (id: string, updated: Partial<TaskItem>) => {
    const uid = currentAuthUidRef.current;
    let updatedTaskRef: TaskItem | null = null;

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextTask = { ...t, ...updated };
          updatedTaskRef = nextTask;
          return nextTask;
        }
        return t;
      })
    );

    if (uid && updatedTaskRef) {
      void saveTaskToCloud(uid, updatedTaskRef).catch(() =>
        setCloudSyncError('Task update pending cloud sync.')
      );
    }
  };

  const rolloverIncompleteTasksToToday = async (): Promise<number> => {
    const uid = currentAuthUidRef.current;
    const today = getTodayDateString();
    const changedTasks: TaskItem[] = [];

    const updated = tasks.map((t) => {
      if (!t.completed && t.dueDate < today) {
        const nextTask = { ...t, dueDate: today };
        changedTasks.push(nextTask);
        return nextTask;
      }
      return t;
    });

    if (changedTasks.length > 0) {
      setTasks(updated);
      if (uid) {
        void batchSaveTasksToCloud(uid, changedTasks).catch(() =>
          setCloudSyncError('Task rollover pending cloud sync.')
        );
      }
      if (settings.soundEnabled) soundManager.playSuccess();
    }
    return changedTasks.length;
  };

  const clearCompletedTasks = async () => {
    const uid = currentAuthUidRef.current;
    const completedIds = tasks.filter((t) => t.completed).map((t) => t.id);
    setTasks((prev) => prev.filter((t) => !t.completed));

    if (uid && completedIds.length > 0) {
      void batchDeleteTasksFromCloud(uid, completedIds).catch(() =>
        setCloudSyncError('Could not sync cleared tasks right now.')
      );
    }
    if (settings.soundEnabled) soundManager.playClick();
  };

  // --- Daily Thoughts & Actions Journal CRUD ---
  const getISTTimeLabel = (): string => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
    } catch {
      const now = new Date();
      return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }
  };

  const syncDayToCloudIfSignedIn = (dateStr: string, day: DailyJournalDay) => {
    const uid = currentAuthUidRef.current;
    if (!uid) return;
    void saveDailyLogToCloud(uid, dateStr, day)
      .then(() => setLastSyncedAt(new Date().toISOString()))
      .catch(() => setCloudSyncError('Journal entry saved locally. Cloud sync pending.'));
  };

  const setDailyMood = (dateStr: string, mood: DailyMoodType | undefined) => {
    setDailyLogs((prev) => {
      const existing = prev[dateStr] || { date: dateStr, entries: [] };
      const updatedDay: DailyJournalDay = { ...existing, date: dateStr, mood };
      syncDayToCloudIfSignedIn(dateStr, updatedDay);
      return { ...prev, [dateStr]: updatedDay };
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  const addDailyEntry = (
    dateStr: string,
    payload: { type: DailyEntryType; content: string; promptTag?: string }
  ) => {
    const trimmed = payload.content.trim();
    if (!trimmed) return;

    const newEntry: DailyThoughtEntry = {
      id: `dj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'thought',
      content: trimmed,
      createdAtISO: new Date().toISOString(),
      timeLabelIST: getISTTimeLabel(),
      pinned: false,
      promptTag: payload.promptTag,
    };

    setDailyLogs((prev) => {
      const existing = prev[dateStr] || { date: dateStr, entries: [] };
      const updatedDay: DailyJournalDay = {
        ...existing,
        date: dateStr,
        entries: [newEntry, ...existing.entries],
      };
      syncDayToCloudIfSignedIn(dateStr, updatedDay);
      return { ...prev, [dateStr]: updatedDay };
    });

    if (settings.soundEnabled) soundManager.playTaskAdd();
  };

  const toggleDailyEntryCompleted = (dateStr: string, entryId: string) => {
    let becameCompleted = false;
    setDailyLogs((prev) => {
      const day = prev[dateStr];
      if (!day) return prev;
      const updatedEntries = day.entries.map((entry) => {
        if (entry.id === entryId && entry.type === 'action') {
          const next = !entry.completed;
          becameCompleted = next;
          return { ...entry, completed: next };
        }
        return entry;
      });
      const updatedDay = { ...day, entries: updatedEntries };
      syncDayToCloudIfSignedIn(dateStr, updatedDay);
      return { ...prev, [dateStr]: updatedDay };
    });
    if (settings.soundEnabled) {
      if (becameCompleted) soundManager.playTaskComplete();
      else soundManager.playClick();
    }
  };

  const toggleDailyEntryPinned = (dateStr: string, entryId: string) => {
    setDailyLogs((prev) => {
      const day = prev[dateStr];
      if (!day) return prev;
      const updatedEntries = day.entries.map((entry) =>
        entry.id === entryId ? { ...entry, pinned: !entry.pinned } : entry
      );
      const updatedDay = { ...day, entries: updatedEntries };
      syncDayToCloudIfSignedIn(dateStr, updatedDay);
      return { ...prev, [dateStr]: updatedDay };
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  const updateDailyEntryContent = (dateStr: string, entryId: string, content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    setDailyLogs((prev) => {
      const day = prev[dateStr];
      if (!day) return prev;
      const updatedEntries = day.entries.map((entry) =>
        entry.id === entryId ? { ...entry, content: trimmed } : entry
      );
      const updatedDay = { ...day, entries: updatedEntries };
      syncDayToCloudIfSignedIn(dateStr, updatedDay);
      return { ...prev, [dateStr]: updatedDay };
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  const deleteDailyEntry = (dateStr: string, entryId: string) => {
    setDailyLogs((prev) => {
      const day = prev[dateStr];
      if (!day) return prev;
      const updatedEntries = day.entries.filter((entry) => entry.id !== entryId);
      const updatedDay = { ...day, entries: updatedEntries };
      syncDayToCloudIfSignedIn(dateStr, updatedDay);
      return { ...prev, [dateStr]: updatedDay };
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  const promoteDailyEntryToTask = async (dateStr: string, entryId: string, subject: SubjectType) => {
    const day = dailyLogs[dateStr];
    const targetEntry = day?.entries.find((e) => e.id === entryId);
    if (!targetEntry || targetEntry.convertedTaskId) return;

    const createdTaskId = await addTask({
      title: targetEntry.content,
      subject,
      completed: false,
      dueDate: todayDateIST,
      priority: 'medium',
      estimatedMinutes: 30,
      notes: `Promoted from daily diary (${dateStr})`,
    });

    setDailyLogs((prev) => {
      const currentDay = prev[dateStr];
      if (!currentDay) return prev;
      const updatedEntries = currentDay.entries.map((entry) =>
        entry.id === entryId
          ? { ...entry, convertedTaskId: createdTaskId, convertedSubject: subject }
          : entry
      );
      const updatedDay = { ...currentDay, entries: updatedEntries };
      syncDayToCloudIfSignedIn(dateStr, updatedDay);
      return { ...prev, [dateStr]: updatedDay };
    });
  };

  // Daily IST Midnight Rollover & Focus Effect
  useEffect(() => {
    let midnightTimer: ReturnType<typeof setTimeout> | null = null;

    const runDailyISTValidation = () => {
      const currentToday = getTodayDateString();
      setTodayDateIST(currentToday);

      setStreak((prev) => {
        const { updatedStreak, changed } = evaluateDailyStreakIST(prev, currentToday);
        const uid = currentAuthUidRef.current;
        if (uid && changed) {
          void saveStreakToCloud(uid, updatedStreak).catch(() => {});
        }
        return updatedStreak;
      });
      setCurrentQuote(getQuoteForToday());
    };

    const scheduleNextISTMidnight = () => {
      const msUntilMidnight = getMsUntilNextISTMidnight();
      midnightTimer = setTimeout(() => {
        runDailyISTValidation();
        scheduleNextISTMidnight();
      }, msUntilMidnight + 1000);
    };

    scheduleNextISTMidnight();

    const handleVisibilityFocus = () => {
      runDailyISTValidation();
    };

    document.addEventListener('visibilitychange', handleVisibilityFocus);
    window.addEventListener('focus', handleVisibilityFocus);
    window.addEventListener('pageshow', handleVisibilityFocus);

    return () => {
      if (midnightTimer) clearTimeout(midnightTimer);
      document.removeEventListener('visibilitychange', handleVisibilityFocus);
      window.removeEventListener('focus', handleVisibilityFocus);
      window.removeEventListener('pageshow', handleVisibilityFocus);
    };
  }, []);

  // --- Streak Activity Recording ---
  const recordActivityForDate = async (dateStr: string = getTodayDateString()) => {
    const uid = currentAuthUidRef.current;
    setStreak((prev) => {
      if (prev.activeDates.includes(dateStr)) {
        return prev;
      }

      const newActive = [dateStr, ...prev.activeDates];
      let newStreak = 1;
      let newFreeze = prev.freezeDaysLeft;

      if (prev.lastStudiedDate) {
        const daysDiff = getDaysDifference(dateStr, prev.lastStudiedDate);
        if (daysDiff === 1) {
          newStreak = prev.currentStreak + 1;
        } else if (daysDiff === 0) {
          newStreak = Math.max(1, prev.currentStreak);
        } else if (daysDiff > 1) {
          const missedDays = daysDiff - 1;
          if (prev.freezeDaysLeft >= missedDays && prev.currentStreak > 0) {
            newFreeze = prev.freezeDaysLeft - missedDays;
            newStreak = prev.currentStreak + 1;
          } else {
            newStreak = 1;
          }
        }
      } else {
        newStreak = 1;
      }

      const updatedStreak: StreakData = {
        ...prev,
        currentStreak: newStreak,
        bestStreak: Math.max(newStreak, prev.bestStreak),
        lastStudiedDate: dateStr,
        freezeDaysLeft: newFreeze,
        activeDates: newActive,
      };

      if (uid) {
        void saveStreakToCloud(uid, updatedStreak).catch(() =>
          setCloudSyncError('Streak saved locally. Cloud sync pending.')
        );
      }

      return updatedStreak;
    });
  };

  const useFreezeDay = () => {
    if (streak.freezeDaysLeft <= 0) return;
    const uid = currentAuthUidRef.current;
    setStreak((prev) => {
      const updated: StreakData = {
        ...prev,
        freezeDaysLeft: prev.freezeDaysLeft - 1,
      };
      if (uid) {
        void saveStreakToCloud(uid, updated).catch(() => {});
      }
      return updated;
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  // --- Study Session Logging ---
  const logStudySession = async (sessionData: Omit<StudySession, 'id' | 'timestamp'>) => {
    const uid = currentAuthUidRef.current;
    const sessionDate = sessionData.date || getTodayDateString();
    const sessionId = `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const newSession: StudySession = {
      ...sessionData,
      date: sessionDate,
      id: sessionId,
      userId: uid || undefined,
      timestamp: new Date().toISOString(),
    };

    setSessions((prev) => [newSession, ...prev]);

    if (uid) {
      void saveStudySessionToCloud(uid, newSession)
        .then(() => setLastSyncedAt(new Date().toISOString()))
        .catch(() => setCloudSyncError('Study session saved locally. Cloud sync pending.'));
    }

    void recordActivityForDate(sessionDate);

    const dailyTargetSeconds = (user?.targetDailyHours || 4) * 3600;
    const existingTodaySeconds = sessions
      .filter((s) => s.date === sessionDate)
      .reduce((acc, s) => acc + s.durationSeconds, 0);
    const newTodaySeconds = existingTodaySeconds + newSession.durationSeconds;

    if (existingTodaySeconds < dailyTargetSeconds && newTodaySeconds >= dailyTargetSeconds) {
      triggerStreakXpParticleBlast(settings.theme, settings.soundEnabled);
    } else {
      triggerCelebration();
      if (settings.soundEnabled) {
        if (settings.theme === 'avengers') {
          soundManager.playAvengersAlert();
        } else {
          soundManager.playSuccess();
        }
      }
    }
  };

  const deleteStudySession = async (id: string) => {
    const uid = currentAuthUidRef.current;
    setSessions((prev) => prev.filter((s) => s.id !== id));

    if (uid) {
      void deleteStudySessionFromCloud(uid, id).catch(() =>
        setCloudSyncError('Could not sync session deletion right now.')
      );
    }

    if (settings.soundEnabled) soundManager.playClick();
  };

  const resetAllData = () => {
    const uid = currentAuthUidRef.current;
    setTasks([]);
    setSessions([]);
    setDailyLogs({});
    setStreak(DEFAULT_STREAK);

    if (uid) {
      void deleteAllUserSubcollectionsFromCloud(uid, false)
        .then(() => saveStreakToCloud(uid, DEFAULT_STREAK))
        .then(() => setLastSyncedAt(new Date().toISOString()))
        .catch(() => setCloudSyncError('Could not reset cloud data right now.'));
    }

    if (settings.soundEnabled) soundManager.playClick();
  };

  const loadSampleData = () => {
    const uid = currentAuthUidRef.current;
    const sampleStreak: StreakData = {
      currentStreak: 2,
      bestStreak: 7,
      lastStudiedDate: getTodayDateString(),
      freezeDaysLeft: 2,
      activeDates: [getTodayDateString()],
    };
    const taggedTasks = SAMPLE_TASKS.map((t) => ({ ...t, userId: uid || undefined }));
    const taggedSessions = SAMPLE_STUDY_SESSIONS.map((s) => ({ ...s, userId: uid || undefined }));

    setTasks(taggedTasks);
    setSessions(taggedSessions);
    setStreak(sampleStreak);

    if (uid) {
      void Promise.all([
        batchSaveTasksToCloud(uid, taggedTasks),
        ...taggedSessions.map((s) => saveStudySessionToCloud(uid, s)),
        saveStreakToCloud(uid, sampleStreak),
      ]).catch(() => setCloudSyncError('Sample data loaded locally. Cloud sync pending.'));
    }

    triggerCelebration();
    if (settings.soundEnabled) soundManager.playClick();
  };

  const exportDataJSON = () => {
    const exportPayload = {
      exportVersion: '2.2',
      exportedAt: new Date().toISOString(),
      user,
      tasks,
      sessions,
      dailyLogs,
      streak,
      settings,
    };
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `studytracker_backup_${getTodayDateString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importDataJSON = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      const uid = currentAuthUidRef.current;

      if (parsed.tasks && Array.isArray(parsed.tasks)) {
        const nextTasks = parsed.tasks.map((t: TaskItem) => ({ ...t, userId: uid || undefined }));
        setTasks(nextTasks);
        if (uid) void batchSaveTasksToCloud(uid, nextTasks).catch(() => {});
      }
      if (parsed.sessions && Array.isArray(parsed.sessions)) {
        const nextSessions = parsed.sessions.map((s: StudySession) => ({ ...s, userId: uid || undefined }));
        setSessions(nextSessions);
        if (uid) {
          void Promise.all(nextSessions.map((s: StudySession) => saveStudySessionToCloud(uid, s))).catch(() => {});
        }
      }
      if (parsed.dailyLogs && typeof parsed.dailyLogs === 'object') {
        const nextLogs = parsed.dailyLogs as Record<string, DailyJournalDay>;
        setDailyLogs(nextLogs);
        if (uid) {
          void Promise.all(
            Object.entries(nextLogs).map(([dStr, day]) => saveDailyLogToCloud(uid, dStr, day))
          ).catch(() => {});
        }
      }
      if (parsed.streak) {
        const cleanStreak = sanitizeStreak(parsed.streak);
        setStreak(cleanStreak);
        if (uid) void saveStreakToCloud(uid, cleanStreak).catch(() => {});
      }
      if (parsed.settings) {
        const cleanSettings = normalizeSettings(parsed.settings);
        setSettings(cleanSettings);
        if (uid) void saveUserSettingsToCloud(uid, cleanSettings).catch(() => {});
      }
      if (parsed.user && !uid) {
        setUser({ ...DEFAULT_USER, ...parsed.user, isGuest: true });
      }
      triggerCelebration();
      return true;
    } catch {
      return false;
    }
  };

  // Admin / Overview: Fetch current metrics
  const fetchAllUsersForAdmin = async (): Promise<AdminUserData[]> => {
    const currentSecs = sessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
    return [
      {
        profile: user,
        totalStudyHours: Number((currentSecs / 3600).toFixed(1)),
        totalSessions: sessions.length,
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t) => t.completed).length,
        streak,
        sessions,
        tasks,
      },
    ];
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        user,
        firebaseUser,
        isAdmin,
        isAuthLoading,
        authReady,
        isCloudSyncing,
        cloudSyncError,
        lastSyncedAt,
        updateUser,
        showAuthModal,
        setShowAuthModal,
        authMode,
        setAuthMode,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        resetPassword,
        refreshAccountFromCloud,
        deleteAccount,
        logout,
        continueAsGuest,
        tasks,
        todayDateIST,
        addTask,
        toggleTaskCompleted,
        deleteTask,
        updateTask,
        rolloverIncompleteTasksToToday,
        clearCompletedTasks,
        dailyLogs,
        setDailyMood,
        addDailyEntry,
        toggleDailyEntryCompleted,
        toggleDailyEntryPinned,
        updateDailyEntryContent,
        deleteDailyEntry,
        promoteDailyEntryToTask,
        sessions,
        logStudySession,
        deleteStudySession,
        streak,
        useFreezeDay,
        settings,
        updateSettings,
        resetAllData,
        loadSampleData,
        exportDataJSON,
        importDataJSON,
        currentQuote,
        refreshQuote,
        triggerCelebration,
        triggerStreakXpParticleCelebration,
        fetchAllUsersForAdmin,
        adminRefreshTrigger,
        triggerAdminRefresh,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
