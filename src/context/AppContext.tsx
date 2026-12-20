import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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
  DailyJournalDay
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
  getYesterdayDateString,
  getDaysDifference
} from '../data/initialData';
import { 
  evaluateDailyStreakIST, 
  getMsUntilNextISTMidnight 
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
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  FirebaseUser 
} from '../lib/firebase';

interface AppContextType {
  // Navigation
  activeTab: 'dashboard' | 'questions' | 'history' | 'analytics' | 'profile' | 'settings' | 'auth' | 'admin';
  setActiveTab: (tab: 'dashboard' | 'questions' | 'history' | 'analytics' | 'profile' | 'settings' | 'auth' | 'admin') => void;

  // User Profile & Local Auth
  user: UserProfile;
  firebaseUser: FirebaseUser | null;
  isAdmin: boolean;
  isAuthLoading: boolean;
  updateUser: (updatedData: Partial<UserProfile>) => Promise<void>;
  
  // Auth Controls
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  authMode: 'login' | 'signup';
  setAuthMode: (mode: 'login' | 'signup') => void;
  loginWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signupWithEmail: (name: string, email: string, pass: string, favSubject: SubjectType, targetDailyHours: number) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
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

  // Daily Thoughts & Actions Journal (LocalStorage, keyed by IST YYYY-MM-DD)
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

const STORAGE_KEYS = {
  USER: 'studytracker_user_v3',
  TASKS: 'studytracker_tasks_v3',
  SESSIONS: 'studytracker_sessions_v3',
  SETTINGS: 'studytracker_settings_v3',
  STREAK: 'studytracker_streak_v3',
  GUEST_MODE: 'studytracker_is_guest_v3',
  DAILY_JOURNAL: 'studytracker_daily_journal_v1',
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'questions' | 'history' | 'analytics' | 'profile' | 'settings' | 'auth' | 'admin'>('dashboard');
  
  // Auth state
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [adminRefreshTrigger, setAdminRefreshTrigger] = useState<number>(0);

  // User Profile
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      return saved ? JSON.parse(saved) : DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  });

  // Settings
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure valid theme from the 5 themes
        const validThemes: ThemeType[] = ['matrix', 'midnight', 'sunset', 'forest', 'avengers'];
        if (!validThemes.includes(parsed.theme)) {
          parsed.theme = 'matrix';
        }
        if (!parsed.colorMode || !['light', 'dark', 'system'].includes(parsed.colorMode)) {
          parsed.colorMode = 'dark';
        }
        return parsed;
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Tasks
  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
      return saved ? JSON.parse(saved) : DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });

  // Today's Date in Indian Standard Time (IST) - reactive date state
  const [todayDateIST, setTodayDateIST] = useState<string>(() => getTodayDateString());

  // Study Sessions
  const [sessions, setSessions] = useState<StudySession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      return saved ? JSON.parse(saved) : INITIAL_STUDY_SESSIONS;
    } catch {
      return INITIAL_STUDY_SESSIONS;
    }
  });

  // Streak - evaluated on startup against current Indian Standard Time (IST)
  const [streak, setStreak] = useState<StreakData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STREAK);
      const initial = saved ? JSON.parse(saved) : DEFAULT_STREAK;
      const { updatedStreak } = evaluateDailyStreakIST(initial);
      return updatedStreak;
    } catch {
      return DEFAULT_STREAK;
    }
  });

  // Quote - initialized with today's alternating quote
  const [currentQuote, setCurrentQuote] = useState<MotivationalQuote>(() => getQuoteForToday());

  // Daily Thoughts & Actions Journal (keyed by IST YYYY-MM-DD)
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyJournalDay>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DAILY_JOURNAL);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Determine Admin status
  const isAdmin = Boolean(
    (firebaseUser?.email && (
      firebaseUser.email.toLowerCase() === 'seas58630@gmail.com' ||
      firebaseUser.email.toLowerCase() === 'admin@studytracker.io'
    )) ||
    user.role === 'admin'
  );

  // Sync to Local Storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DAILY_JOURNAL, JSON.stringify(dailyLogs));
    } catch {}
  }, [dailyLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(streak));
  }, [streak]);

  // Apply HTML Root Theme Class & Typography Settings
  useEffect(() => {
    const root = document.documentElement;
    
    // Remove all previous theme classes
    root.classList.remove('theme-matrix', 'theme-midnight', 'theme-sunset', 'theme-forest', 'theme-avengers');
    root.classList.add(`theme-${settings.theme}`);

    // Font family
    root.classList.remove('font-sans', 'font-mono', 'font-serif', 'font-dyslexic');
    root.classList.add(`font-${settings.fontFamily}`);

    // Font size
    root.classList.remove('text-scale-compact', 'text-scale-normal', 'text-scale-large');
    root.classList.add(`text-scale-${settings.fontSize}`);

    // Determine Light vs Dark Mode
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

  // Auth State Listener (Local device storage, No database)
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setIsAuthLoading(false);

      if (fbUser) {
        // Authenticated user: maintain profile in local storage
        const isUserAdmin = fbUser.email?.toLowerCase() === 'seas58630@gmail.com' || 
                            fbUser.email?.toLowerCase() === 'admin@studytracker.io';

        setUser((prev) => {
          const profile: UserProfile = {
            id: fbUser.uid,
            name: fbUser.displayName || (prev.name !== DEFAULT_USER.name ? prev.name : fbUser.email?.split('@')[0]) || 'Student',
            email: fbUser.email || prev.email || '',
            role: isUserAdmin ? 'admin' : (prev.role || 'student'),
            avatarUrl: fbUser.photoURL || prev.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}`,
            bio: prev.bio || 'Focused student building daily consistency.',
            targetDailyHours: prev.targetDailyHours || 4,
            favoriteSubject: prev.favoriteSubject || 'Physics',
            targetExams: prev.targetExams || 'Exams & Finals',
            joinDate: prev.joinDate || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            isGuest: false,
          };
          try {
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profile));
            localStorage.setItem(STORAGE_KEYS.GUEST_MODE, 'false');
          } catch {}
          return profile;
        });
      } else {
        // Guest mode
        const isGuestStored = localStorage.getItem(STORAGE_KEYS.GUEST_MODE) === 'true';
        if (!isGuestStored) {
          setUser((prev) => ({ ...prev, isGuest: true }));
        }
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const triggerAdminRefresh = () => {
    setAdminRefreshTrigger((prev) => prev + 1);
  };

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: settings.theme === 'avengers' 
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

  // Auth Operations
  const loginWithEmail = async (emailStr: string, passStr: string): Promise<{ success: boolean; error?: string }> => {
    try {
      await signInWithEmailAndPassword(auth, emailStr, passStr);
      localStorage.setItem(STORAGE_KEYS.GUEST_MODE, 'false');
      setShowAuthModal(false);
      triggerCelebration();
      if (settings.soundEnabled) soundManager.playSuccess();
      return { success: true };
    } catch (err: any) {
      console.error('Login error:', err);
      let message = 'Failed to sign in. Please check your credentials.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        message = 'Invalid email or password.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please enter a valid email address.';
      }
      return { success: false, error: message };
    }
  };

  const signupWithEmail = async (
    nameStr: string, 
    emailStr: string, 
    passStr: string, 
    favSubject: SubjectType, 
    targetDailyHours: number
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, emailStr, passStr);
      const fbUser = userCredential.user;
      const isUserAdmin = emailStr.toLowerCase() === 'seas58630@gmail.com' || emailStr.toLowerCase() === 'admin@studytracker.io';

      const newProfile: UserProfile = {
        id: fbUser.uid,
        name: nameStr || 'Student',
        email: emailStr,
        role: isUserAdmin ? 'admin' : 'student',
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}&backgroundColor=0f172a`,
        bio: 'Focused student building daily consistency.',
        targetDailyHours: targetDailyHours || 4,
        favoriteSubject: favSubject || 'Physics',
        targetExams: 'Exams & Finals',
        joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        isGuest: false,
      };

      // Persist profile locally without database
      setUser(newProfile);
      try {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newProfile));
        localStorage.setItem(STORAGE_KEYS.GUEST_MODE, 'false');
      } catch {}
      setShowAuthModal(false);
      triggerCelebration();
      if (settings.soundEnabled) soundManager.playSuccess();
      return { success: true };
    } catch (err: any) {
      console.error('Signup error:', err);
      let message = 'Failed to create account. Please try again.';
      if (err.code === 'auth/email-already-in-use') {
        message = 'This email is already registered. Please sign in instead.';
      } else if (err.code === 'auth/weak-password') {
        message = 'Password must be at least 6 characters long.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please provide a valid email address.';
      }
      return { success: false, error: message };
    }
  };

  const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const isUserAdmin = fbUser.email?.toLowerCase() === 'seas58630@gmail.com' || fbUser.email?.toLowerCase() === 'admin@studytracker.io';

      // Maintain profile locally without database
      const profileData: UserProfile = {
        id: fbUser.uid,
        name: fbUser.displayName || user.name || 'Student Scholar',
        email: fbUser.email || '',
        role: isUserAdmin ? 'admin' : (user.role || 'student'),
        avatarUrl: fbUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}`,
        bio: user.bio || 'Focused student building daily consistency.',
        targetDailyHours: user.targetDailyHours || 4,
        favoriteSubject: user.favoriteSubject || 'Physics',
        targetExams: user.targetExams || 'Exams & Finals',
        joinDate: user.joinDate || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        isGuest: false,
      };

      setUser(profileData);
      try {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profileData));
        localStorage.setItem(STORAGE_KEYS.GUEST_MODE, 'false');
      } catch {}
      setShowAuthModal(false);
      triggerCelebration();
      if (settings.soundEnabled) soundManager.playSuccess();
      return { success: true };
    } catch (err: any) {
      if (
        err?.code === 'auth/popup-closed-by-user' || 
        err?.code === 'auth/cancelled-popup-request'
      ) {
        // User intentionally dismissed popup window, handle cleanly
        return { success: false, error: 'Sign-in popup was closed.' };
      }
      if (err?.code === 'auth/popup-blocked') {
        return { success: false, error: 'Sign-in popup was blocked by browser. Please enable popups or use email sign-in.' };
      }
      console.warn('Google Sign-In note:', err?.code || err?.message || err);
      return { success: false, error: err?.message || 'Google sign-in failed. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch {
      // fallback
    }
    localStorage.setItem(STORAGE_KEYS.GUEST_MODE, 'true');
    setUser({
      ...DEFAULT_USER,
      id: `guest-${Date.now()}`,
      isGuest: true,
    });
    setTasks([]);
    setSessions([]);
    setStreak(DEFAULT_STREAK);
    setActiveTab('dashboard');
    if (settings.soundEnabled) soundManager.playClick();
  };

  const continueAsGuest = () => {
    localStorage.setItem(STORAGE_KEYS.GUEST_MODE, 'true');
    setUser((prev) => ({ ...prev, isGuest: true }));
    setShowAuthModal(false);
    if (settings.soundEnabled) soundManager.playClick();
  };

  // User Profile Update (Saved locally without database)
  const updateUser = async (updatedData: Partial<UserProfile>) => {
    const updated = { ...user, ...updatedData };
    setUser(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
    } catch {}
    if (settings.soundEnabled) soundManager.playClick();
  };

  // Settings
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      return updated;
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  // Tasks CRUD (Saved locally without database)
  const addTask = async (taskData: Omit<TaskItem, 'id'>): Promise<string> => {
    const newId = `t-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const newTask: TaskItem = {
      ...taskData,
      id: newId,
      userId: firebaseUser?.uid,
    };

    setTasks((prev) => {
      const updated = [newTask, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    if (settings.soundEnabled) soundManager.playTaskAdd();
    return newId;
  };

  const toggleTaskCompleted = async (id: string) => {
    let completedState = false;

    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id === id) {
          const nextCompleted = !t.completed;
          completedState = nextCompleted;
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        }
        return t;
      });
      try {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    if (completedState) {
      if (settings.soundEnabled) soundManager.playTaskComplete();
      recordActivityForDate();
    }
  };

  const deleteTask = async (id: string) => {
    setTasks((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    if (settings.soundEnabled) soundManager.playClick();
  };

  const updateTask = async (id: string, updated: Partial<TaskItem>) => {
    setTasks((prev) => {
      const nextTasks = prev.map((t) => (t.id === id ? { ...t, ...updated } : t));
      try {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(nextTasks));
      } catch {}
      return nextTasks;
    });
  };

  const rolloverIncompleteTasksToToday = async (): Promise<number> => {
    const today = getTodayDateString();
    let count = 0;
    const updated = tasks.map((t) => {
      if (!t.completed && t.dueDate < today) {
        count++;
        return { ...t, dueDate: today };
      }
      return t;
    });

    if (count > 0) {
      setTasks(updated);
      try {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
      } catch {}
      if (settings.soundEnabled) soundManager.playSuccess();
    }
    return count;
  };

  const clearCompletedTasks = async () => {
    setTasks((prev) => {
      const updated = prev.filter((t) => !t.completed);
      try {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  // Daily Thoughts & Actions Journal CRUD (Saved locally without database)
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

  const setDailyMood = (dateStr: string, mood: DailyMoodType | undefined) => {
    setDailyLogs((prev) => {
      const existing = prev[dateStr] || { date: dateStr, entries: [] };
      const updatedDay: DailyJournalDay = {
        ...existing,
        date: dateStr,
        mood,
      };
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
      type: payload.type,
      content: trimmed,
      createdAtISO: new Date().toISOString(),
      timeLabelIST: getISTTimeLabel(),
      completed: payload.type === 'action' ? false : undefined,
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
      return { ...prev, [dateStr]: { ...day, entries: updatedEntries } };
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
      return { ...prev, [dateStr]: { ...day, entries: updatedEntries } };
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
      return { ...prev, [dateStr]: { ...day, entries: updatedEntries } };
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  const deleteDailyEntry = (dateStr: string, entryId: string) => {
    setDailyLogs((prev) => {
      const day = prev[dateStr];
      if (!day) return prev;
      const updatedEntries = day.entries.filter((entry) => entry.id !== entryId);
      return { ...prev, [dateStr]: { ...day, entries: updatedEntries } };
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
      notes: `Promoted from daily ${targetEntry.type} (${dateStr})`,
    });

    setDailyLogs((prev) => {
      const currentDay = prev[dateStr];
      if (!currentDay) return prev;
      const updatedEntries = currentDay.entries.map((entry) =>
        entry.id === entryId
          ? { ...entry, convertedTaskId: createdTaskId, convertedSubject: subject }
          : entry
      );
      return { ...prev, [dateStr]: { ...currentDay, entries: updatedEntries } };
    });
  };

  // Daily Indian Standard Time (IST) Midnight Rollover & Focus Effect
  useEffect(() => {
    let midnightTimer: NodeJS.Timeout | null = null;

    const runDailyISTValidation = () => {
      const currentToday = getTodayDateString();
      setTodayDateIST(currentToday);

      setStreak((prev) => {
        const { updatedStreak } = evaluateDailyStreakIST(prev, currentToday);
        try {
          localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(updatedStreak));
        } catch {}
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

    // Check whenever tab becomes active or regains focus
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

  // Streak Activity Recording (Strictly evaluated using Indian Standard Time, saved locally)
  const recordActivityForDate = async (dateStr: string = getTodayDateString()) => {
    setStreak((prev) => {
      // If already recorded activity on this IST calendar date, don't duplicate
      if (prev.activeDates.includes(dateStr)) {
        return prev;
      }

      const newActive = [dateStr, ...prev.activeDates];
      let newStreak = 1;
      let newFreeze = prev.freezeDaysLeft;

      if (prev.lastStudiedDate) {
        const daysDiff = getDaysDifference(dateStr, prev.lastStudiedDate);
        if (daysDiff === 1) {
          // Studied yesterday in IST: streak increments by 1
          newStreak = prev.currentStreak + 1;
        } else if (daysDiff === 0) {
          // Same day in IST
          newStreak = Math.max(1, prev.currentStreak);
        } else if (daysDiff > 1) {
          // Missed 1 or more full days in IST
          const missedDays = daysDiff - 1;
          if (prev.freezeDaysLeft >= missedDays && prev.currentStreak > 0) {
            // Protected by freeze day(s)
            newFreeze = prev.freezeDaysLeft - missedDays;
            newStreak = prev.currentStreak + 1;
          } else {
            // Gap was not protected, start fresh at 1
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

      try {
        localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(updatedStreak));
      } catch {}

      return updatedStreak;
    });
  };

  const useFreezeDay = () => {
    if (streak.freezeDaysLeft <= 0) return;
    setStreak((prev) => {
      const updated: StreakData = {
        ...prev,
        freezeDaysLeft: prev.freezeDaysLeft - 1,
      };
      try {
        localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    if (settings.soundEnabled) soundManager.playClick();
  };

  // Study Session Logging (Stored locally without database)
  const logStudySession = async (sessionData: Omit<StudySession, 'id' | 'timestamp'>) => {
    const sessionDate = sessionData.date || getTodayDateString();
    const sessionId = `s-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    
    const newSession: StudySession = {
      ...sessionData,
      date: sessionDate,
      id: sessionId,
      userId: firebaseUser?.uid,
      timestamp: new Date().toISOString(),
    };

    setSessions((prev) => {
      const updated = [newSession, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    recordActivityForDate(sessionDate);

    // Check if this study session hits/exceeds the daily study target
    const dailyTargetSeconds = (user?.targetDailyHours || 4) * 3600;
    const existingTodaySeconds = sessions
      .filter((s) => s.date === sessionDate)
      .reduce((acc, s) => acc + s.durationSeconds, 0);
    const newTodaySeconds = existingTodaySeconds + newSession.durationSeconds;

    if (existingTodaySeconds < dailyTargetSeconds && newTodaySeconds >= dailyTargetSeconds) {
      // Met daily target! Trigger glorious particle explosion & sound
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
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    if (settings.soundEnabled) soundManager.playClick();
  };

  const resetAllData = () => {
    setTasks([]);
    setSessions([]);
    setDailyLogs({});
    setStreak(DEFAULT_STREAK);
    if (settings.soundEnabled) soundManager.playClick();
  };

  const loadSampleData = () => {
    setTasks(SAMPLE_TASKS);
    setSessions(SAMPLE_STUDY_SESSIONS);
    setStreak({
      currentStreak: 2,
      bestStreak: 7,
      lastStudiedDate: getTodayDateString(),
      freezeDaysLeft: 2,
      activeDates: [getTodayDateString()],
    });
    triggerCelebration();
    if (settings.soundEnabled) soundManager.playClick();
  };

  const exportDataJSON = () => {
    const exportPayload = {
      exportVersion: '2.1',
      exportedAt: new Date().toISOString(),
      user,
      tasks,
      sessions,
      dailyLogs,
      streak,
      settings,
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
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
      if (parsed.tasks && Array.isArray(parsed.tasks)) setTasks(parsed.tasks);
      if (parsed.sessions && Array.isArray(parsed.sessions)) setSessions(parsed.sessions);
      if (parsed.dailyLogs && typeof parsed.dailyLogs === 'object') setDailyLogs(parsed.dailyLogs);
      if (parsed.streak) setStreak(parsed.streak);
      if (parsed.settings) setSettings(parsed.settings);
      if (parsed.user) setUser(parsed.user);
      triggerCelebration();
      return true;
    } catch {
      return false;
    }
  };

  // Admin / Overview: Fetch study metrics without database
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
        updateUser,
        showAuthModal,
        setShowAuthModal,
        authMode,
        setAuthMode,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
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
