import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { SubjectType } from '../types';
import { useApp } from './AppContext';
import { soundManager } from '../utils/soundManager';
import { SUBJECT_CONFIGS } from '../data/initialData';

export const ACTIVE_SESSION_STORAGE_KEY = 'studytracker_active_study_session_v4';
export const PIP_SETTINGS_STORAGE_KEY = 'studytracker_pip_settings_v1';

export type PiPVariant = 'compact' | 'mini-pill' | 'expanded';
export type PiPPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export interface PersistedActiveSession {
  mode: 'countdown' | 'stopwatch';
  selectedSubject: SubjectType;
  selectedVariant: string;
  secondsLeft: number;
  initialCountdownSeconds: number;
  stopwatchSeconds: number;
  isRunning: boolean;
  customMinutes: string;
  sessionNotes: string;
  lastUpdated: number;
  targetEndTime?: number | null;
  stopwatchStartTime?: number | null;
  accumulatedStopwatchSeconds?: number;
}

interface TimerContextType {
  // Mode & Subject
  mode: 'countdown' | 'stopwatch';
  setMode: (m: 'countdown' | 'stopwatch') => void;
  selectedSubject: SubjectType;
  setSelectedSubject: (s: SubjectType) => void;
  selectedVariant: string;
  setSelectedVariant: (v: string) => void;

  // Time & Running States
  secondsLeft: number;
  setSecondsLeft: React.Dispatch<React.SetStateAction<number>>;
  initialCountdownSeconds: number;
  setInitialCountdownSeconds: (s: number) => void;
  stopwatchSeconds: number;
  setStopwatchSeconds: React.Dispatch<React.SetStateAction<number>>;
  isRunning: boolean;
  setIsRunning: (r: boolean) => void;
  customMinutes: string;
  setCustomMinutes: (m: string) => void;
  sessionNotes: string;
  setSessionNotes: (n: string) => void;
  showVisualizer: boolean;
  setShowVisualizer: (v: boolean) => void;

  // Actions
  handleStartPause: () => void;
  handleReset: () => void;
  handleTimerCompleted: () => void;
  saveAndLogSession: (notesOverride?: string) => void;
  setPresetCountdown: (minutes: number) => void;

  // Picture-in-Picture (PiP)
  isPipMode: boolean;
  setIsPipMode: (active: boolean) => void;
  togglePipMode: () => void;
  pipVariant: PiPVariant;
  setPipVariant: (v: PiPVariant) => void;
  pipPosition: PiPPosition;
  setPipPosition: (pos: PiPPosition) => void;
  isNativePiPSupported: boolean;
  isNativePiPActive: boolean;
  isDocumentPipSupported: boolean;
  isVideoPipSupported: boolean;
  activeExternalPipType: 'document' | 'video' | 'popup' | null;
  requestNativePiP: () => Promise<boolean>;
  requestBeyondWindowPiP: (preferredType?: 'auto' | 'document' | 'video' | 'popup') => Promise<boolean>;
  openStandalonePipWindow: () => boolean;
  closeNativePiP: () => void;
  closeBeyondWindowPiP: () => void;

  // Fullscreen Focus Mode
  isFullFocusMode: boolean;
  setIsFullFocusMode: (f: boolean) => void;
  enterFullFocus: () => void;
  exitFullFocus: () => void;
  ambientAudioActive: boolean;
  setAmbientAudioActive: (a: boolean) => void;

  // Notifications & Notices
  completedNotification: boolean;
  setCompletedNotification: (n: boolean) => void;
  loggedNotificationText: string;
  setLoggedNotificationText: (t: string) => void;
  sessionRestoredNotice: boolean;
  setSessionRestoredNotice: (s: boolean) => void;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

const getPersistedSession = (): PersistedActiveSession | null => {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
};

const getPersistedPipSettings = (): { variant: PiPVariant; position: PiPPosition } => {
  try {
    const raw = localStorage.getItem(PIP_SETTINGS_STORAGE_KEY);
    if (!raw) return { variant: 'compact', position: 'bottom-right' };
    const parsed = JSON.parse(raw);
    return {
      variant: parsed.variant || 'compact',
      position: parsed.position || 'bottom-right',
    };
  } catch {
    return { variant: 'compact', position: 'bottom-right' };
  }
};

export const TimerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { logStudySession, triggerCelebration, settings, activeTab, setActiveTab } = useApp();

  const [persistedInitial] = useState<PersistedActiveSession | null>(() => getPersistedSession());
  const [initialRecovery] = useState(() => {
    const now = Date.now();
    const defaultMins = parseInt(persistedInitial?.customMinutes || '25', 10) || 25;
    const initialCountdown =
      persistedInitial && persistedInitial.initialCountdownSeconds > 0
        ? persistedInitial.initialCountdownSeconds
        : defaultMins * 60;

    let secondsLeft = defaultMins * 60;
    let stopwatchSeconds = 0;
    let isRunning = false;
    let targetEndTime: number | null = null;
    let stopwatchStartTime: number | null = null;
    let accumulatedStopwatchSeconds = 0;

    if (persistedInitial) {
      if (persistedInitial.mode === 'countdown') {
        const savedSeconds =
          typeof persistedInitial.secondsLeft === 'number'
            ? Math.max(0, persistedInitial.secondsLeft)
            : initialCountdown;

        if (persistedInitial.isRunning) {
          const computedTarget =
            persistedInitial.targetEndTime ||
            (persistedInitial.lastUpdated ? persistedInitial.lastUpdated + savedSeconds * 1000 : null);
          if (computedTarget) {
            const remaining = Math.max(0, Math.ceil((computedTarget - now) / 1000));
            secondsLeft = remaining;
            if (remaining > 0) {
              isRunning = true;
              targetEndTime = computedTarget;
            }
          } else {
            secondsLeft = savedSeconds;
          }
        } else {
          secondsLeft = savedSeconds;
        }
      } else {
        const savedStopwatch = Math.max(0, persistedInitial.stopwatchSeconds || 0);
        if (persistedInitial.isRunning) {
          if (persistedInitial.stopwatchStartTime) {
            accumulatedStopwatchSeconds = persistedInitial.accumulatedStopwatchSeconds ?? savedStopwatch;
            stopwatchStartTime = persistedInitial.stopwatchStartTime;
            const elapsed = Math.max(0, Math.floor((now - stopwatchStartTime) / 1000));
            stopwatchSeconds = accumulatedStopwatchSeconds + elapsed;
          } else {
            accumulatedStopwatchSeconds = savedStopwatch;
            stopwatchStartTime = persistedInitial.lastUpdated || now;
            const elapsed = Math.max(0, Math.floor((now - stopwatchStartTime) / 1000));
            stopwatchSeconds = accumulatedStopwatchSeconds + elapsed;
          }
          isRunning = true;
        } else {
          stopwatchSeconds = savedStopwatch;
          accumulatedStopwatchSeconds = savedStopwatch;
        }
      }
    }

    const hasRestoredProgress = Boolean(
      persistedInitial &&
        (isRunning ||
          stopwatchSeconds > 0 ||
          (persistedInitial.mode === 'countdown' && secondsLeft < initialCountdown))
    );

    return {
      initialCountdown,
      secondsLeft,
      stopwatchSeconds,
      isRunning,
      targetEndTime,
      stopwatchStartTime,
      accumulatedStopwatchSeconds,
      hasRestoredProgress,
    };
  });
  const initialPipSettings = getPersistedPipSettings();

  const [mode, setRawMode] = useState<'countdown' | 'stopwatch'>(() => persistedInitial?.mode || 'countdown');
  const [selectedSubject, setSelectedSubject] = useState<SubjectType>(() => persistedInitial?.selectedSubject || 'Physics');
  const [selectedVariant, setSelectedVariant] = useState<string>(() => persistedInitial?.selectedVariant || 'cradle');
  const [showVisualizer, setShowVisualizer] = useState<boolean>(true);
  const [customMinutes, setCustomMinutes] = useState<string>(() => persistedInitial?.customMinutes || '25');

  const setMode = (newMode: 'countdown' | 'stopwatch') => {
    setIsRunning(false);
    targetEndTimeRef.current = null;
    stopwatchStartTimeRef.current = null;
    setRawMode(newMode);
  };

  // Countdown & Stopwatch state (resumes ONLY if a previous session was left running)
  const [initialCountdownSeconds, setInitialCountdownSeconds] = useState<number>(initialRecovery.initialCountdown);
  const [secondsLeft, setSecondsLeft] = useState<number>(initialRecovery.secondsLeft);
  const [stopwatchSeconds, setStopwatchSeconds] = useState<number>(initialRecovery.stopwatchSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(initialRecovery.isRunning);

  const [sessionNotes, setSessionNotes] = useState<string>(() => persistedInitial?.sessionNotes || '');
  const [completedNotification, setCompletedNotification] = useState<boolean>(false);
  const [loggedNotificationText, setLoggedNotificationText] = useState<string>('');
  const [sessionRestoredNotice, setSessionRestoredNotice] = useState<boolean>(initialRecovery.hasRestoredProgress);

  // Picture-in-Picture States
  const [isPipMode, setIsPipMode] = useState<boolean>(false);
  const [pipVariant, setPipVariant] = useState<PiPVariant>(initialPipSettings.variant);
  const [pipPosition, setPipPosition] = useState<PiPPosition>(initialPipSettings.position);
  const [activeExternalPipType, setActiveExternalPipType] = useState<'document' | 'video' | 'popup' | null>(null);
  const isNativePiPActive = Boolean(activeExternalPipType);
  const nativePipWindowRef = useRef<Window | null>(null);
  const popupWindowRef = useRef<Window | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Fullscreen Focus States
  const [isFullFocusMode, setIsFullFocusMode] = useState<boolean>(false);
  const [ambientAudioActive, setAmbientAudioActive] = useState<boolean>(false);

  // High precision refs (restored ONLY when a previous session was left running)
  const targetEndTimeRef = useRef<number | null>(initialRecovery.targetEndTime);
  const stopwatchStartTimeRef = useRef<number | null>(initialRecovery.stopwatchStartTime);
  const accumulatedStopwatchSecondsRef = useRef<number>(initialRecovery.accumulatedStopwatchSeconds);

  const activeExternalPipTypeRef = useRef<'document' | 'video' | 'popup' | null>(null);
  const isRunningRef = useRef<boolean>(initialRecovery.isRunning);
  const handleStartPauseRef = useRef<() => void>(() => {});
  const workerRef = useRef<Worker | null>(null);
  const completedHandledRef = useRef<boolean>(false);

  useEffect(() => {
    activeExternalPipTypeRef.current = activeExternalPipType;
  }, [activeExternalPipType]);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  // Save PiP preferences
  useEffect(() => {
    try {
      localStorage.setItem(PIP_SETTINGS_STORAGE_KEY, JSON.stringify({ variant: pipVariant, position: pipPosition }));
    } catch {}
  }, [pipVariant, pipPosition]);

  // Check Native Document PiP and Video PiP support
  const isDocumentPipSupported = typeof window !== 'undefined' && 'documentPictureInPicture' in window;
  const isVideoPipSupported = typeof document !== 'undefined' && ('pictureInPictureEnabled' in document || 'webkitPictureInPictureEnabled' in (document as any));
  const isNativePiPSupported = isDocumentPipSupported || isVideoPipSupported;

  // Persist session to localStorage
  useEffect(() => {
    const isDefaultIdle = !isRunning && stopwatchSeconds === 0 && secondsLeft === initialCountdownSeconds && !sessionNotes.trim();
    if (isDefaultIdle) {
      try {
        localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      } catch {}
      return;
    }

    const stateToPersist: PersistedActiveSession = {
      mode,
      selectedSubject,
      selectedVariant,
      secondsLeft,
      initialCountdownSeconds,
      stopwatchSeconds,
      isRunning,
      customMinutes,
      sessionNotes,
      lastUpdated: Date.now(),
      targetEndTime: targetEndTimeRef.current,
      stopwatchStartTime: stopwatchStartTimeRef.current,
      accumulatedStopwatchSeconds: accumulatedStopwatchSecondsRef.current,
    };

    try {
      localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(stateToPersist));
    } catch {}
  }, [mode, selectedSubject, selectedVariant, secondsLeft, initialCountdownSeconds, stopwatchSeconds, isRunning, customMinutes, sessionNotes]);

  // Synchronously save before unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (isRunning || stopwatchSeconds > 0 || secondsLeft !== initialCountdownSeconds || sessionNotes.trim()) {
        const stateToPersist: PersistedActiveSession = {
          mode,
          selectedSubject,
          selectedVariant,
          secondsLeft,
          initialCountdownSeconds,
          stopwatchSeconds,
          isRunning,
          customMinutes,
          sessionNotes,
          lastUpdated: Date.now(),
          targetEndTime: targetEndTimeRef.current,
          stopwatchStartTime: stopwatchStartTimeRef.current,
          accumulatedStopwatchSeconds: accumulatedStopwatchSecondsRef.current,
        };
        try {
          localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(stateToPersist));
        } catch {}
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [mode, selectedSubject, selectedVariant, secondsLeft, initialCountdownSeconds, stopwatchSeconds, isRunning, customMinutes, sessionNotes]);

  // Sync tick calculation with wall-clock accuracy
  const syncTick = () => {
    if (mode === 'countdown') {
      if (!targetEndTimeRef.current) return;
      const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0 && !completedHandledRef.current) {
        completedHandledRef.current = true;
        setIsRunning(false);
        targetEndTimeRef.current = null;
        handleTimerCompleted();
      }
    } else {
      if (!stopwatchStartTimeRef.current) return;
      const elapsedSinceStart = Math.floor((Date.now() - stopwatchStartTimeRef.current) / 1000);
      const total = accumulatedStopwatchSecondsRef.current + elapsedSinceStart;
      setStopwatchSeconds(total);
    }
  };

  // Main background timer Web Worker and interval loop
  useEffect(() => {
    if (!isRunning) {
      if (workerRef.current) {
        workerRef.current.postMessage('stop');
      }
      return;
    }

    let worker: Worker | null = null;
    try {
      const workerCode = `
        var timer = null;
        self.onmessage = function(e) {
          if (e.data === 'start') {
            if (timer) clearInterval(timer);
            timer = setInterval(function() {
              self.postMessage('tick');
            }, 500);
          } else if (e.data === 'stop') {
            if (timer) {
              clearInterval(timer);
              timer = null;
            }
          }
        };
      `;
      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      worker = new Worker(workerUrl);
      workerRef.current = worker;

      worker.onmessage = (e) => {
        if (e.data === 'tick') {
          syncTick();
        }
      };

      worker.postMessage('start');
    } catch {
      // Fallback to interval
    }

    const backupInterval = setInterval(() => {
      syncTick();
    }, 500);

    return () => {
      if (worker) {
        try {
          worker.postMessage('stop');
          worker.terminate();
        } catch {}
        workerRef.current = null;
      }
      clearInterval(backupInterval);
    };
  }, [isRunning, mode]);

  // Visibility and focus synchronization
  useEffect(() => {
    const handleSync = () => {
      if (isRunning) {
        syncTick();
      }
    };

    document.addEventListener('visibilitychange', handleSync);
    window.addEventListener('focus', handleSync);
    window.addEventListener('pageshow', handleSync);

    return () => {
      document.removeEventListener('visibilitychange', handleSync);
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('pageshow', handleSync);
    };
  }, [isRunning, mode]);

  // Browser title synchronization
  useEffect(() => {
    if (isRunning) {
      const displaySecs = mode === 'countdown' ? secondsLeft : stopwatchSeconds;
      const hrs = Math.floor(displaySecs / 3600);
      const mins = Math.floor((displaySecs % 3600) / 60);
      const secs = displaySecs % 60;
      const timeStr = hrs > 0
        ? `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
        : `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      const prefix = mode === 'countdown' ? '⏳' : '⏱';
      document.title = `${prefix} ${timeStr} | ${selectedSubject} - StudyTracker`;
    } else {
      document.title = 'StudyTracker - Master Daily Consistency';
    }

    return () => {
      document.title = 'StudyTracker - Master Daily Consistency';
    };
  }, [isRunning, secondsLeft, stopwatchSeconds, mode, selectedSubject]);

  // Timer Completed Handler
  const handleTimerCompleted = () => {
    const mins = parseInt(customMinutes, 10) || 25;
    const duration = mins * 60;

    logStudySession({
      subject: selectedSubject,
      durationSeconds: duration,
      date: new Date().toISOString().split('T')[0],
      notes: sessionNotes || `${selectedSubject} focus block completed (${mins}m)`,
      mode: 'timer',
    });

    setLoggedNotificationText(`Logged ${mins}m of ${selectedSubject} to your study records!`);
    setCompletedNotification(true);
    triggerCelebration();

    if (document.hidden && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('Study Block Complete! 🎉', {
          body: `Target reached! ${mins} min of ${selectedSubject} has been logged to your records.`,
          icon: '/favicon.ico',
        });
      } catch {}
    }

    try {
      localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    } catch {}

    if (settings.timerChime) {
      if (settings.theme === 'avengers') {
        soundManager.playAvengersAlert();
      } else {
        soundManager.playTimerFinish();
      }
    }
  };

  const requestNotificationPermission = () => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        Notification.requestPermission().catch(() => {});
      } catch {}
    }
  };

  const handleStartPause = () => {
    if (!isRunning) {
      if (settings.soundEnabled) {
        soundManager.playTimerStart();
      }
      requestNotificationPermission();

      if (mode === 'countdown') {
        completedHandledRef.current = false;
        targetEndTimeRef.current = Date.now() + secondsLeft * 1000;
      } else {
        stopwatchStartTimeRef.current = Date.now();
        accumulatedStopwatchSecondsRef.current = stopwatchSeconds;
      }
      setIsRunning(true);
    } else {
      // Pause
      if (mode === 'countdown') {
        if (targetEndTimeRef.current) {
          const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000));
          setSecondsLeft(remaining);
          targetEndTimeRef.current = null;
        }
      } else {
        if (stopwatchStartTimeRef.current) {
          const elapsed = Math.floor((Date.now() - stopwatchStartTimeRef.current) / 1000);
          const total = accumulatedStopwatchSecondsRef.current + elapsed;
          setStopwatchSeconds(total);
          accumulatedStopwatchSecondsRef.current = total;
          stopwatchStartTimeRef.current = null;
        }
      }
      setIsRunning(false);
    }
  };

  useEffect(() => {
    handleStartPauseRef.current = handleStartPause;
  });

  const handleReset = () => {
    setIsRunning(false);
    targetEndTimeRef.current = null;
    stopwatchStartTimeRef.current = null;
    accumulatedStopwatchSecondsRef.current = 0;
    completedHandledRef.current = false;

    try {
      localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    } catch {}

    if (mode === 'countdown') {
      const mins = parseInt(customMinutes, 10) || 25;
      setSecondsLeft(mins * 60);
    } else {
      setStopwatchSeconds(0);
    }

    if (settings.soundEnabled) {
      soundManager.playClick();
    }
  };

  const saveAndLogSession = (notesOverride?: string) => {
    let durationSeconds = 0;
    if (mode === 'countdown') {
      durationSeconds = Math.max(0, initialCountdownSeconds - secondsLeft);
    } else {
      durationSeconds = stopwatchSeconds;
    }

    if (durationSeconds < 10) {
      alert('Session duration is less than 10 seconds. Study a bit longer to log it!');
      return;
    }

    const minutesLogged = Math.max(1, Math.round(durationSeconds / 60));
    const finalNotes = notesOverride !== undefined ? notesOverride : (sessionNotes || `${selectedSubject} ${mode === 'countdown' ? 'timer' : 'stopwatch'} session`);

    logStudySession({
      subject: selectedSubject,
      durationSeconds,
      date: new Date().toISOString().split('T')[0],
      notes: finalNotes,
      mode: mode === 'countdown' ? 'timer' : 'stopwatch',
    });

    setLoggedNotificationText(`Logged ${minutesLogged}m of ${selectedSubject} focus!`);
    setCompletedNotification(true);
    triggerCelebration();

    if (settings.soundEnabled) {
      soundManager.playSuccess();
    }

    handleReset();
    setSessionNotes('');
  };

  const setPresetCountdown = (minutes: number) => {
    setIsRunning(false);
    targetEndTimeRef.current = null;
    setMode('countdown');
    setCustomMinutes(String(minutes));
    setInitialCountdownSeconds(minutes * 60);
    setSecondsLeft(minutes * 60);
    if (settings.soundEnabled) {
      soundManager.playClick();
    }
  };

  const togglePipMode = () => {
    setIsPipMode((prev) => !prev);
    if (settings.soundEnabled) {
      soundManager.playClick();
    }
  };

  // Format time helper for HUD and detached windows
  const getFormattedTimeStr = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Canvas HUD Renderer for Universal Video PiP (Works in Chrome, Edge, Safari, Firefox)
  const drawTimerCanvasHUD = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const currentSecs = mode === 'countdown' ? secondsLeft : stopwatchSeconds;
    const formatted = getFormattedTimeStr(currentSecs);
    const cfg = SUBJECT_CONFIGS[selectedSubject] || SUBJECT_CONFIGS.Physics;

    let progressPercent = 0;
    if (mode === 'countdown') {
      const elapsed = Math.max(0, initialCountdownSeconds - secondsLeft);
      progressPercent = initialCountdownSeconds > 0
        ? Math.min(100, Math.max(0, (elapsed / initialCountdownSeconds) * 100))
        : 0;
    } else {
      progressPercent = Math.min(100, (stopwatchSeconds % 3600) / 36);
    }

    // 1. Deep Space Dark Background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#090d16');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Dynamic Subject Glow Accent
    const glow = ctx.createRadialGradient(width * 0.85, height * 0.2, 5, width * 0.85, height * 0.2, 220);
    glow.addColorStop(0, `${cfg.color}35`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // 3. Card Border
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, width - 3, height - 3);

    // 4. Subject Badge
    ctx.fillStyle = `${cfg.color}25`;
    ctx.beginPath();
    ctx.roundRect(22, 18, 160, 32, 16);
    ctx.fill();
    ctx.strokeStyle = `${cfg.color}75`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = cfg.color;
    ctx.font = 'bold 13px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(selectedSubject.toUpperCase(), 36, 34);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px ui-monospace, monospace';
    ctx.fillText(mode.toUpperCase(), 126, 34);

    // 5. Status Indicator Dot & Label
    const statusColor = isRunning ? '#10b981' : '#f59e0b';
    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(width - 28, 34, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isRunning ? '#34d399' : '#fbbf24';
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(isRunning ? '● ACTIVE' : '⏸ PAUSED', width - 42, 34);

    // 6. Huge High-Contrast Monospace Time Display
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 68px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatted, width / 2, height / 2 + 10);

    // 7. Progress Bar Container
    const barX = 28;
    const barY = height - 48;
    const barW = width - 56;
    const barH = 8;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 4);
    ctx.fill();

    // Progress Bar Fill
    const fillW = Math.max(6, (barW * Math.min(100, Math.max(0, progressPercent))) / 100);
    ctx.fillStyle = cfg.color;
    ctx.beginPath();
    ctx.roundRect(barX, barY, fillW, barH, 4);
    ctx.fill();

    // 8. Info Subtext below bar
    ctx.fillStyle = '#64748b';
    ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    const subLabel = mode === 'countdown'
      ? `${Math.round(progressPercent)}% done • ${Math.round(secondsLeft / 60)}m left`
      : `${Math.round(stopwatchSeconds / 60)}m elapsed`;
    ctx.fillText(`StudyTracker Focus • ${subLabel}`, width / 2, height - 20);
  };

  // Document PiP live DOM updater
  const updateDocumentPipDom = () => {
    const pipWin = nativePipWindowRef.current;
    if (!pipWin || pipWin.closed) return;

    const currentSecs = mode === 'countdown' ? secondsLeft : stopwatchSeconds;
    const formatted = getFormattedTimeStr(currentSecs);
    const cfg = SUBJECT_CONFIGS[selectedSubject] || SUBJECT_CONFIGS.Physics;

    let progressPercent = 0;
    if (mode === 'countdown') {
      const elapsed = Math.max(0, initialCountdownSeconds - secondsLeft);
      progressPercent = initialCountdownSeconds > 0
        ? Math.min(100, Math.max(0, (elapsed / initialCountdownSeconds) * 100))
        : 0;
    } else {
      progressPercent = Math.min(100, (stopwatchSeconds % 3600) / 36);
    }

    pipWin.document.body.innerHTML = `
      <div style="display:flex; flex-direction:column; justify-content:space-between; height:100%; width:100%; box-sizing:border-box;">
        <!-- Header -->
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:8px;">
            <div style="width:10px; height:10px; border-radius:50%; background-color:${cfg.color}; box-shadow:0 0 8px ${cfg.color};"></div>
            <span style="font-size:13px; font-weight:800; color:${cfg.color}; text-transform:uppercase; letter-spacing:0.04em;">
              ${selectedSubject}
            </span>
            <span style="font-size:10px; background:#1e293b; color:#94a3b8; padding:2px 7px; border-radius:6px; font-family:monospace; text-transform:uppercase; font-weight:700;">
              ${mode}
            </span>
          </div>
          <div style="display:flex; align-items:center; gap:5px; font-size:11px; font-family:monospace; font-weight:700; color:${isRunning ? '#34d399' : '#fbbf24'};">
            <span style="width:6px; height:6px; border-radius:50%; background-color:${isRunning ? '#10b981' : '#f59e0b'};"></span>
            ${isRunning ? 'ACTIVE' : 'PAUSED'}
          </div>
        </div>

        <!-- Time Readout -->
        <div style="text-align:center; margin:6px 0;">
          <div style="font-size:44px; font-weight:900; font-family:ui-monospace, monospace; letter-spacing:-0.03em; color:#ffffff; line-height:1; text-shadow:0 2px 10px rgba(0,0,0,0.5);">
            ${formatted}
          </div>
          <div style="height:6px; width:100%; background:#1e293b; border-radius:999px; margin-top:10px; overflow:hidden;">
            <div style="height:100%; width:${progressPercent}%; background-color:${cfg.color}; border-radius:999px; transition:width 0.3s ease;"></div>
          </div>
        </div>

        <!-- Controls Grid -->
        <div style="display:grid; grid-template-columns: 2fr 1fr 1fr; gap:8px;">
          <button id="pip-btn-playpause" style="background:${isRunning ? '#d97706' : '#10b981'}; color:#ffffff; border:none; border-radius:10px; padding:8px 12px; font-weight:800; font-size:12px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; box-shadow:0 4px 12px ${isRunning ? 'rgba(217,119,6,0.3)' : 'rgba(16,185,129,0.3)'};">
            ${isRunning ? '❚❚ Pause' : '▶ Start'}
          </button>
          <button id="pip-btn-reset" style="background:#334155; color:#cbd5e1; border:none; border-radius:10px; padding:8px 10px; font-weight:700; font-size:12px; cursor:pointer;">
            ↺ Reset
          </button>
          <button id="pip-btn-log" style="background:#0284c7; color:#ffffff; border:none; border-radius:10px; padding:8px 10px; font-weight:800; font-size:12px; cursor:pointer;">
            💾 Log
          </button>
        </div>
      </div>
    `;

    // Connect real-time action listeners
    const playBtn = pipWin.document.getElementById('pip-btn-playpause');
    if (playBtn) playBtn.onclick = () => handleStartPause();

    const resetBtn = pipWin.document.getElementById('pip-btn-reset');
    if (resetBtn) resetBtn.onclick = () => handleReset();

    const logBtn = pipWin.document.getElementById('pip-btn-log');
    if (logBtn) logBtn.onclick = () => saveAndLogSession();
  };

  // Popup Window fallback updater
  const updatePopupDom = () => {
    const pop = popupWindowRef.current;
    if (!pop || pop.closed) return;

    const currentSecs = mode === 'countdown' ? secondsLeft : stopwatchSeconds;
    const formatted = getFormattedTimeStr(currentSecs);
    const cfg = SUBJECT_CONFIGS[selectedSubject] || SUBJECT_CONFIGS.Physics;

    pop.document.body.innerHTML = `
      <div style="display:flex; flex-direction:column; justify-content:space-between; height:100%; box-sizing:border-box; color:white; font-family:system-ui, sans-serif;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <span style="font-size:13px; font-weight:800; color:${cfg.color};">${selectedSubject} (${mode})</span>
          <span style="font-size:11px; font-family:monospace; color:${isRunning ? '#34d399' : '#fbbf24'}; font-weight:bold;">
            ${isRunning ? 'ACTIVE' : 'PAUSED'}
          </span>
        </div>
        <div style="text-align:center; font-size:46px; font-weight:900; font-family:monospace; margin:12px 0;">
          ${formatted}
        </div>
        <div style="display:flex; gap:8px;">
          <button id="pop-playpause" style="flex:2; background:${isRunning ? '#d97706' : '#10b981'}; color:white; border:none; padding:8px; border-radius:8px; font-weight:bold; cursor:pointer;">
            ${isRunning ? 'Pause' : 'Start'}
          </button>
          <button id="pop-reset" style="flex:1; background:#334155; color:white; border:none; padding:8px; border-radius:8px; font-weight:bold; cursor:pointer;">
            Reset
          </button>
          <button id="pop-log" style="flex:1; background:#0284c7; color:white; border:none; padding:8px; border-radius:8px; font-weight:bold; cursor:pointer;">
            Log
          </button>
        </div>
      </div>
    `;

    const playBtn = pop.document.getElementById('pop-playpause');
    if (playBtn) playBtn.onclick = () => handleStartPause();
    const resetBtn = pop.document.getElementById('pop-reset');
    if (resetBtn) resetBtn.onclick = () => handleReset();
    const logBtn = pop.document.getElementById('pop-log');
    if (logBtn) logBtn.onclick = () => saveAndLogSession();
  };

  // Sync external PiP windows whenever timer state updates
  // Pre-initialize hidden PiP canvas & video shell WITHOUT autoplay so it never hijacks timer state on load
  useEffect(() => {
    try {
      if (typeof document === 'undefined') return;

      // 1. Create or ensure canvas
      let canvas = canvasRef.current;
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 288;
        canvasRef.current = canvas;
      }

      // 2. Create or ensure hidden video element (paused, no autoplay)
      let video = videoRef.current;
      if (!video) {
        video = document.createElement('video');
        video.muted = true;
        video.playsInline = true;
        video.autoplay = false;
        video.width = 512;
        video.height = 288;
        // Non-zero dimensions & layout presence required by browser PiP engines
        video.style.position = 'fixed';
        video.style.bottom = '4px';
        video.style.right = '4px';
        video.style.width = '2px';
        video.style.height = '2px';
        video.style.opacity = '0.01';
        video.style.zIndex = '-9999';
        video.style.pointerEvents = 'none';
        document.body.appendChild(video);
        videoRef.current = video;

        video.addEventListener('leavepictureinpicture', () => {
          activeExternalPipTypeRef.current = null;
          setActiveExternalPipType(null);
          if (video && !video.paused) {
            video.pause();
          }
        });

        // Remote control from native OS PiP window play/pause controls — ONLY when OS Video PiP is active
        video.addEventListener('pause', () => {
          if (activeExternalPipTypeRef.current === 'video' && isRunningRef.current) {
            handleStartPauseRef.current();
          }
        });
        video.addEventListener('play', () => {
          if (activeExternalPipTypeRef.current === 'video' && !isRunningRef.current) {
            handleStartPauseRef.current();
          }
        });
      }

      // Initial static draw only (no captureStream / play() until user requests Video PiP)
      drawTimerCanvasHUD();
    } catch (err) {
      console.warn('PiP engine init note:', err);
    }
  }, []);

  // Sync external PiP windows whenever timer state updates
  useEffect(() => {
    if (activeExternalPipType === 'document') {
      updateDocumentPipDom();
    } else if (activeExternalPipType === 'video') {
      drawTimerCanvasHUD();
      // Ensure canvas stream pushes fresh frame
      const video = videoRef.current;
      if (video && video.srcObject) {
        const track = (video.srcObject as MediaStream).getVideoTracks()[0];
        if (track && (track as any).requestFrame) {
          (track as any).requestFrame();
        }
      }
    } else if (activeExternalPipType === 'popup') {
      updatePopupDom();
    }
  }, [secondsLeft, stopwatchSeconds, isRunning, mode, selectedSubject, activeExternalPipType, initialCountdownSeconds]);

  // Open dedicated standalone OS mini-window (Always works across any desktop and stays open when main tab is minimized)
  const openStandalonePipWindow = (): boolean => {
    try {
      const w = 380;
      const h = 260;
      const left = window.screenLeft !== undefined ? window.screenLeft + Math.max(10, window.innerWidth - w - 40) : 100;
      const top = window.screenTop !== undefined ? window.screenTop + 100 : 100;
      const url = `${window.location.origin}${window.location.pathname}?pip_window=true`;
      const win = window.open(
        url,
        'StudyTrackerOSMini',
        `width=${w},height=${h},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes`
      );
      if (win) {
        popupWindowRef.current = win;
        setActiveExternalPipType('popup');
        win.focus();
        return true;
      }
    } catch (err) {
      console.warn('Failed to open standalone window:', err);
    }
    return false;
  };

  // Request Picture-in-Picture Beyond Website Window (OS Always-on-Top)
  const requestBeyondWindowPiP = async (preferredType: 'auto' | 'document' | 'video' | 'popup' = 'auto'): Promise<boolean> => {
    if (preferredType === 'popup') {
      return openStandalonePipWindow();
    }

    // 1. Try Document Picture-in-Picture first if supported and not restricted by iframe policy
    if ((preferredType === 'auto' || preferredType === 'document') && isDocumentPipSupported) {
      try {
        const pipWindow = await (window as any).documentPictureInPicture.requestWindow({
          width: 360,
          height: 220,
        });

        nativePipWindowRef.current = pipWindow;
        setActiveExternalPipType('document');

        // Style the window body
        pipWindow.document.body.style.margin = '0';
        pipWindow.document.body.style.padding = '14px';
        pipWindow.document.body.style.fontFamily = 'system-ui, -apple-system, sans-serif';
        pipWindow.document.body.style.backgroundColor = '#020617';
        pipWindow.document.body.style.color = '#ffffff';
        pipWindow.document.body.style.height = '100vh';
        pipWindow.document.body.style.boxSizing = 'border-box';
        pipWindow.document.body.style.userSelect = 'none';
        pipWindow.document.title = 'StudyTracker Focus Chamber';

        updateDocumentPipDom();

        pipWindow.addEventListener('pagehide', () => {
          setActiveExternalPipType(null);
          nativePipWindowRef.current = null;
        });

        return true;
      } catch {
        if (preferredType === 'document') {
          return openStandalonePipWindow();
        }
      }
    }

    // 2. Universal Video Picture-in-Picture (Available across Chrome, Edge, Safari, Firefox, Android)
    // Pre-warmed video element ensures synchronous, instant pop-out without InvalidStateError
    const video = videoRef.current;
    if (video && (preferredType === 'auto' || preferredType === 'video')) {
      try {
        drawTimerCanvasHUD();

        // If video srcObject isn't attached yet, attach now
        if (!video.srcObject && canvasRef.current) {
          const stream = (canvasRef.current as any).captureStream ? (canvasRef.current as any).captureStream(30) : null;
          if (stream) {
            video.srcObject = stream;
          }
        }

        if (video.paused) {
          await video.play().catch(() => {});
        }

        if ((video as any).requestPictureInPicture) {
          await (video as any).requestPictureInPicture();
          activeExternalPipTypeRef.current = 'video';
          setActiveExternalPipType('video');

          // Hook mediaSession for OS-level overlay controls safely
          try {
            if ('mediaSession' in navigator && typeof (window as any).MediaMetadata !== 'undefined') {
              navigator.mediaSession.metadata = new (window as any).MediaMetadata({
                title: `${selectedSubject} Focus Session`,
                artist: 'StudyTracker Focus Chamber',
                album: isRunning ? 'Active' : 'Paused',
              });
              try { navigator.mediaSession.setActionHandler('play', () => handleStartPauseRef.current()); } catch {}
              try { navigator.mediaSession.setActionHandler('pause', () => handleStartPauseRef.current()); } catch {}
              try { navigator.mediaSession.setActionHandler('stop', () => handleReset()); } catch {}
            }
          } catch {}

          return true;
        }
      } catch (err) {
        console.warn('Native Video PiP failed or restricted by sandbox:', err);
      }
    }

    // 3. Fallback: Standalone Pop-out Window that stays on OS desktop even when main tab is minimized!
    return openStandalonePipWindow();
  };

  const closeBeyondWindowPiP = () => {
    if (activeExternalPipType === 'document' && nativePipWindowRef.current && !nativePipWindowRef.current.closed) {
      nativePipWindowRef.current.close();
      nativePipWindowRef.current = null;
    }

    if (activeExternalPipType === 'video') {
      activeExternalPipTypeRef.current = null;
      if (document.pictureInPictureElement) {
        (document as any).exitPictureInPicture().catch(() => {});
      }
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
    }

    if (activeExternalPipType === 'popup' && popupWindowRef.current && !popupWindowRef.current.closed) {
      popupWindowRef.current.close();
      popupWindowRef.current = null;
    }

    activeExternalPipTypeRef.current = null;
    setActiveExternalPipType(null);
  };

  // Backward compatibility aliases
  const requestNativePiP = () => requestBeyondWindowPiP('auto');
  const closeNativePiP = () => closeBeyondWindowPiP();

  // Full focus enter/exit
  const enterFullFocus = async () => {
    setIsFullFocusMode(true);
    try {
      const el = document.documentElement;
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if ((el as any).webkitRequestFullscreen) {
        await (el as any).webkitRequestFullscreen();
      }
    } catch {
      // Ignored
    }
  };

  const exitFullFocus = async () => {
    setIsFullFocusMode(false);
    try {
      const isFs = Boolean(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement
      );
      if (isFs && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignored
    }
  };

  // Handle ESC key for fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullFocusMode) {
        exitFullFocus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullFocusMode]);

  return (
    <TimerContext.Provider
      value={{
        mode,
        setMode,
        selectedSubject,
        setSelectedSubject,
        selectedVariant,
        setSelectedVariant,
        secondsLeft,
        setSecondsLeft,
        initialCountdownSeconds,
        setInitialCountdownSeconds,
        stopwatchSeconds,
        setStopwatchSeconds,
        isRunning,
        setIsRunning,
        customMinutes,
        setCustomMinutes,
        sessionNotes,
        setSessionNotes,
        showVisualizer,
        setShowVisualizer,
        handleStartPause,
        handleReset,
        handleTimerCompleted,
        saveAndLogSession,
        setPresetCountdown,
        isPipMode,
        setIsPipMode,
        togglePipMode,
        pipVariant,
        setPipVariant,
        pipPosition,
        setPipPosition,
        isNativePiPSupported,
        isNativePiPActive,
        isDocumentPipSupported,
        isVideoPipSupported,
        activeExternalPipType,
        requestNativePiP,
        requestBeyondWindowPiP,
        openStandalonePipWindow,
        closeNativePiP,
        closeBeyondWindowPiP,
        isFullFocusMode,
        setIsFullFocusMode,
        enterFullFocus,
        exitFullFocus,
        ambientAudioActive,
        setAmbientAudioActive,
        completedNotification,
        setCompletedNotification,
        loggedNotificationText,
        setLoggedNotificationText,
        sessionRestoredNotice,
        setSessionRestoredNotice,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = (): TimerContextType => {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error('useTimer must be used within a TimerProvider');
  }
  return context;
};
