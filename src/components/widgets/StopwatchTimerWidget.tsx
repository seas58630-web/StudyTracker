import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Save, 
  Clock, 
  Timer, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Sliders, 
  CheckCircle2, 
  Plus, 
  Maximize2, 
  Minimize2, 
  PictureInPicture2,
  Zap, 
  FlaskConical, 
  Dna, 
  Binary, 
  Headphones,
  Flame,
  X,
  ArrowLeft,
  MonitorUp,
  Move
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTimer } from '../../context/TimerContext';
import { SubjectType } from '../../types';
import { SUBJECT_CONFIGS } from '../../data/initialData';
import { soundManager } from '../../utils/soundManager';
import { SubjectAnimation } from '../animations/SubjectAnimation';
import { SlashedDigitalClock } from './SlashedDigitalClock';

export const StopwatchTimerWidget: React.FC = () => {
  const { logStudySession, settings, streak, currentQuote } = useApp();
  const {
    mode,
    setMode,
    selectedSubject,
    setSelectedSubject,
    selectedVariant,
    setSelectedVariant,
    showVisualizer,
    setShowVisualizer,
    secondsLeft,
    initialCountdownSeconds,
    stopwatchSeconds,
    isRunning,
    setIsRunning,
    customMinutes,
    setCustomMinutes,
    sessionNotes,
    setSessionNotes,
    handleStartPause,
    handleReset,
    saveAndLogSession,
    setPresetCountdown,
    isPipMode,
    setIsPipMode,
    togglePipMode,
    isNativePiPActive,
    requestBeyondWindowPiP,
    closeBeyondWindowPiP,
    isFullFocusMode,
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
  } = useTimer();

  // Subject simulation models mapping
  const subjectVariants: Record<SubjectType, { id: string; label: string }[]> = {
    Physics: [
      { id: 'cradle', label: 'Cradle' },
      { id: 'waves', label: 'Wave Optics' },
      { id: 'orbit', label: 'Kepler Orbit' },
    ],
    Chemistry: [
      { id: 'atom', label: 'Atom Core' },
      { id: 'crystal', label: '3D Crystal' },
      { id: 'benzene', label: 'Benzene' },
    ],
    Biology: [
      { id: 'dna', label: 'DNA 3D' },
      { id: 'neuron', label: 'Synapse' },
      { id: 'cardiac', label: 'ECG Heart' },
    ],
    Mathematics: [
      { id: 'complex', label: 'Argand Plane' },
      { id: 'fourier', label: 'Fourier Series' },
      { id: 'fractal', label: 'Fractals' },
    ],
  };

  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [showQuickLogModal, setShowQuickLogModal] = useState<boolean>(false);
  const [quickLogSubject, setQuickLogSubject] = useState<SubjectType>('Physics');
  const [quickLogMinutes, setQuickLogMinutes] = useState<number>(30);
  const [quickLogNotes, setQuickLogNotes] = useState<string>('');

  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Auto-dismiss session restored banner after 6s
  useEffect(() => {
    if (sessionRestoredNotice) {
      const t = setTimeout(() => setSessionRestoredNotice(false), 6000);
      return () => clearTimeout(t);
    }
  }, [sessionRestoredNotice, setSessionRestoredNotice]);

  // Ambient sound synthesizer for full focus mode
  useEffect(() => {
    if (ambientAudioActive && isFullFocusMode) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;

        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
          b6 = white * 0.115926;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, ctx.currentTime);

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
        gainNodeRef.current = gainNode;

        whiteNoise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);
        whiteNoise.start(0);
      } catch {
        // audio context fallback
      }
    } else {
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, [ambientAudioActive, isFullFocusMode]);

  const handleManualQuickLog = (e: React.FormEvent) => {
    e.preventDefault();
    const duration = quickLogMinutes * 60;
    logStudySession({
      subject: quickLogSubject,
      durationSeconds: duration,
      date: new Date().toISOString().split('T')[0],
      notes: quickLogNotes.trim() || `${quickLogSubject} study block (${quickLogMinutes} min)`,
      mode: 'timer',
    });

    setLoggedNotificationText(`Successfully logged ${quickLogMinutes}m of ${quickLogSubject}!`);
    setCompletedNotification(true);
    setShowQuickLogModal(false);
    setQuickLogNotes('');
  };

  const handleSaveAndLog = () => {
    saveAndLogSession();
  };

  const formatTime = (totalSeconds: number): string => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Progress percentage
  const progressPercent = mode === 'countdown' 
    ? initialCountdownSeconds > 0 
      ? Math.max(0, Math.min(100, ((initialCountdownSeconds - secondsLeft) / initialCountdownSeconds) * 100))
      : 0
    : Math.min(100, (stopwatchSeconds % 3600) / 36);

  const activeSubjectConfig = SUBJECT_CONFIGS[selectedSubject] || SUBJECT_CONFIGS.Physics;
  const subjectsList: SubjectType[] = ['Physics', 'Chemistry', 'Biology', 'Mathematics'];

  const renderSubjectIcon = (sub: SubjectType, className = 'w-4 h-4') => {
    switch (sub) {
      case 'Physics': return <Zap className={className} />;
      case 'Chemistry': return <FlaskConical className={className} />;
      case 'Biology': return <Dna className={className} />;
      case 'Mathematics': return <Binary className={className} />;
      default: return <Zap className={className} />;
    }
  };

  return (
    <>
      {/* NORMAL WIDGET CARD VIEW */}
      <div 
        id="study-session-widget-card"
        className="bento-card floating-widget relative rounded-2xl sm:rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 p-5 sm:p-7 flex flex-col justify-between overflow-hidden backdrop-blur-xl"
      >
        {/* Dynamic Subject Accent Bar */}
        <div 
          className="absolute top-0 left-0 right-0 h-1.5 transition-colors duration-500"
          style={{ backgroundColor: activeSubjectConfig.color }}
        />

        <div>
          {/* Header & Mode Switcher */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div 
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm transition-all"
                style={{ backgroundColor: activeSubjectConfig.color }}
              >
                {mode === 'countdown' ? <Timer className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <span>Study Session</span>
                  <span 
                    className="text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-bold"
                    style={{ 
                      backgroundColor: `${activeSubjectConfig.color}20`, 
                      color: activeSubjectConfig.color 
                    }}
                  >
                    {selectedSubject}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {mode === 'countdown' ? 'Targeted Focus Interval' : 'Continuous Stopwatch Mode'}
                </p>
              </div>
            </div>

            {/* Actions: Fullscreen & Mode Buttons */}
            <div className="flex items-center gap-1.5">
              <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60">
                <button
                  id="study-timer-tab-btn"
                  onClick={() => setMode('countdown')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                    mode === 'countdown'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>Timer</span>
                </button>
                <button
                  id="study-stopwatch-tab-btn"
                  onClick={() => setMode('stopwatch')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                    mode === 'stopwatch'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Stopwatch</span>
                </button>
              </div>

              {/* In-App Picture-in-Picture Trigger Button */}
              <button
                id="btn-open-pip-mode"
                type="button"
                onClick={togglePipMode}
                title="Minimize to Picture-in-Picture (Freely draggable across screen)"
                className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold shadow-xs hover:scale-105 ${
                  isPipMode 
                    ? 'bg-purple-600 text-white border-purple-500 shadow-purple-500/25 ring-2 ring-purple-500/30' 
                    : 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-300 border-purple-500/30'
                }`}
              >
                <PictureInPicture2 className="w-4 h-4 text-purple-500 dark:text-purple-400" />
                <span className="hidden sm:inline">{isPipMode ? 'PiP Active' : 'Minimize PiP'}</span>
              </button>

              {/* Beyond Window Floating OS PiP Trigger Button */}
              <button
                id="btn-float-beyond-window"
                type="button"
                onClick={() => {
                  if (isNativePiPActive) {
                    closeBeyondWindowPiP();
                  } else {
                    requestBeyondWindowPiP('video');
                  }
                }}
                title="Float timer beyond website window (Stays on screen above all apps even when browser is minimized)"
                className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold shadow-xs hover:scale-105 ${
                  isNativePiPActive
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-500/25 ring-2 ring-emerald-500/30'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <MonitorUp className={`w-4 h-4 ${isNativePiPActive ? 'text-white' : 'text-purple-500 dark:text-purple-400'}`} />
                <span className="hidden sm:inline">{isNativePiPActive ? 'OS PiP Active' : 'Float Outside'}</span>
              </button>

              {/* Full Focus Mode Trigger */}
              <button
                id="btn-open-full-focus-mode"
                onClick={enterFullFocus}
                title="Enter Full Focus Mode (Turns entire screen/tab fullscreen)"
                className="p-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-600 dark:text-purple-300 border border-purple-500/30 transition-all flex items-center gap-1.5 text-xs font-bold shadow-xs hover:scale-105"
              >
                <Maximize2 className="w-4 h-4 text-purple-400" />
                <span className="hidden sm:inline">Fullscreen Focus</span>
              </button>
            </div>
          </div>

          {/* Picture-in-Picture Active Banner */}
          {(isPipMode || isNativePiPActive) && (
            <div className="mb-4 p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-between text-xs text-purple-600 dark:text-purple-300 animate-in fade-in">
              <div className="flex items-center gap-2">
                <Move className="w-4 h-4 text-purple-400 shrink-0 animate-pulse" />
                <span>
                  <strong>Picture-in-Picture Active:</strong> Move freely anywhere on screen by dragging, or click <em>Float Outside</em> to stay on top of desktop PDFs and apps.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isNativePiPActive && (
                  <button
                    type="button"
                    onClick={closeBeyondWindowPiP}
                    className="font-bold text-rose-500 hover:text-rose-400 text-xs px-2 py-0.5 rounded hover:bg-white/10"
                  >
                    Close OS Window
                  </button>
                )}
                {isPipMode && (
                  <button
                    type="button"
                    onClick={() => setIsPipMode(false)}
                    className="font-bold underline text-purple-500 hover:text-purple-400 text-xs px-2 py-0.5 rounded hover:bg-white/10"
                  >
                    Dock In Widget
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Session Restored from Reload Banner */}
          {sessionRestoredNotice && (
            <div className="mb-4 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 animate-in fade-in slide-in-from-top-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-semibold">Ongoing study session restored seamlessly across reload!</span>
              </div>
              <button 
                type="button" 
                onClick={() => setSessionRestoredNotice(false)}
                className="text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-white/10"
              >
                ✕
              </button>
            </div>
          )}

          {/* 4 Core Subjects Selector (Strictly No Brackets) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-5">
            {subjectsList.map((subjectKey) => {
              const cfg = SUBJECT_CONFIGS[subjectKey];
              const isSelected = selectedSubject === subjectKey;
              return (
                <button
                  key={subjectKey}
                  type="button"
                  id={`select-subject-btn-${subjectKey.toLowerCase()}`}
                  onClick={() => {
                    setSelectedSubject(subjectKey);
                    setSelectedVariant(subjectVariants[subjectKey][0].id);
                  }}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? 'shadow-xs scale-[1.02]'
                      : 'bg-slate-100/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                  style={{
                    backgroundColor: isSelected ? `${cfg.color}15` : undefined,
                    borderColor: isSelected ? cfg.color : undefined,
                    color: isSelected ? cfg.color : undefined,
                  }}
                >
                  {renderSubjectIcon(subjectKey, 'w-3.5 h-3.5')}
                  <span>{subjectKey}</span>
                </button>
              );
            })}
          </div>

          {/* Timer Clock Face & Slashed Zero Digital Display */}
          <div className="relative py-3 my-1 flex flex-col items-center justify-center text-center w-full">
            <div 
              id="slashed-digital-clock-chamber"
              className="w-full py-6 sm:py-7 px-4 sm:px-6 rounded-2xl sm:rounded-3xl bg-slate-950/90 dark:bg-black/90 border border-slate-800/80 shadow-2xl relative flex flex-col items-center justify-center overflow-hidden"
            >
              {/* Subtle Subject Ambient Glow Spotlight */}
              <div 
                className="absolute inset-0 pointer-events-none opacity-20 blur-2xl transition-all duration-700"
                style={{
                  background: `radial-gradient(circle at center, ${activeSubjectConfig.color} 0%, transparent 70%)`
                }}
              />

              {/* Status Header Badge */}
              <div className="relative z-10 flex items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-white/10 text-slate-300 border border-white/10">
                  <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-400'}`} />
                  {isRunning ? 'DEEP FOCUS ACTIVE' : (mode === 'countdown' ? 'TIMER READY' : 'STOPWATCH READY')}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {selectedSubject}
                </span>
              </div>

              {/* The Slashed Digital Clock (exact replica of user reference) */}
              <div className="relative z-10 my-1 py-1">
                <SlashedDigitalClock 
                  time={mode === 'countdown' ? formatTime(secondsLeft) : formatTime(stopwatchSeconds)}
                  size="xl"
                  color="#ffffff"
                  glow={true}
                />
              </div>

              {/* Sleek Progress Bar Indicator */}
              <div className="relative z-10 w-full max-w-xs mt-4">
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full transition-all duration-300 rounded-full"
                    style={{
                      width: `${progressPercent}%`,
                      backgroundColor: activeSubjectConfig.color
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1.5 px-0.5">
                  <span>{mode === 'countdown' ? `${Math.round(progressPercent)}% completed` : `${stopwatchSeconds}s elapsed`}</span>
                  <span>{mode === 'countdown' ? `${Math.round(secondsLeft / 60)}m remaining` : `${selectedSubject}`}</span>
                </div>
              </div>
            </div>

            {/* Quick Preset Buttons (Countdown Mode) */}
            {mode === 'countdown' && (
              <div className="flex items-center gap-1.5 mt-4 flex-wrap justify-center">
                {[15, 25, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => setPresetCountdown(mins)}
                    className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border transition-all ${
                      customMinutes === String(mins)
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
                <button
                  id="btn-custom-timer-modal"
                  onClick={() => setShowCustomModal(true)}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-slate-400 flex items-center gap-1"
                >
                  <Sliders className="w-3 h-3" />
                  <span>Custom</span>
                </button>
              </div>
            )}

            {/* Subject Animation Visualizer Bar */}
            <div className="w-full mt-4 flex flex-col items-center">
              <div className="w-full flex items-center justify-between px-1 mb-1.5">
                <span className="text-[11px] font-mono font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-purple-400" />
                  {selectedSubject} Simulation
                </span>
                <button
                  type="button"
                  onClick={() => setShowVisualizer(!showVisualizer)}
                  className="text-[11px] text-purple-500 dark:text-purple-400 hover:underline font-medium"
                >
                  {showVisualizer ? 'Hide Visualizer' : 'Show Visualizer'}
                </button>
              </div>

              {showVisualizer && (
                <div className="w-full flex flex-col items-center gap-2 animate-in fade-in duration-300">
                  {/* Model pills */}
                  <div className="flex items-center gap-1.5 flex-wrap justify-center">
                    {subjectVariants[selectedSubject].map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v.id)}
                        className={`px-2 py-0.5 text-[10px] font-mono rounded-md border transition-all ${
                          selectedVariant === v.id
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs font-bold'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>

                  <SubjectAnimation
                    subject={selectedSubject}
                    variant={selectedVariant}
                    isActive={isRunning}
                    className="w-full max-w-[280px]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Session Notes Input */}
          <div className="mb-4">
            <input
              id="study-session-notes-input"
              type="text"
              placeholder={`Add notes for this ${selectedSubject} session...`}
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>
        </div>

        {/* Primary Controls & Action Bar */}
        <div>
          <div className="grid grid-cols-4 gap-2">
            {/* Play / Pause */}
            <button
              id="study-start-pause-btn"
              onClick={handleStartPause}
              className={`col-span-2 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all text-white ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Focus</span>
                </>
              )}
            </button>

            {/* Reset */}
            <button
              id="study-reset-btn"
              onClick={handleReset}
              className="py-3 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>

            {/* Log / Save Session */}
            <button
              id="study-save-log-btn"
              onClick={handleSaveAndLog}
              className="py-3 px-3 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/30 text-xs font-bold transition-all flex items-center justify-center gap-1"
            >
              <Save className="w-4 h-4" />
              <span>Log</span>
            </button>
          </div>

          {/* Quick Manual Log Link */}
          <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400">
            <span>Streak: <strong className="text-slate-700 dark:text-slate-200">{streak.currentStreak} days</strong></span>
            <button
              onClick={() => setShowQuickLogModal(true)}
              className="text-purple-500 hover:text-purple-400 font-semibold underline flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              Quick log past hours
            </button>
          </div>
        </div>

        {/* Live Notification / Logged confirmation */}
        {completedNotification && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {loggedNotificationText}
              </p>
            </div>
            <button
              onClick={() => setCompletedNotification(false)}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline ml-2"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* FULL FOCUS MODE (IMMERSIVE FULLSCREEN OVERLAY) */}
      {isFullFocusMode && (
        <div 
          id="full-focus-mode-overlay"
          className="fixed inset-0 w-screen h-screen min-h-screen z-[9999] flex flex-col justify-between p-4 sm:p-8 md:p-10 bg-slate-950/98 backdrop-blur-3xl text-white animate-in fade-in select-none overflow-y-auto"
        >
          {/* Floating Sticky Top-Right Quick Exit Button */}
          <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-2">
            <button
              id="btn-sticky-exit-fullscreen"
              onClick={exitFullFocus}
              title="Exit Fullscreen Focus (Esc)"
              className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/90 hover:bg-rose-950/80 text-slate-300 hover:text-white border border-white/20 hover:border-rose-500/50 shadow-2xl backdrop-blur-md transition-all text-xs font-mono font-bold hover:scale-105 active:scale-95 group"
            >
              <X className="w-4 h-4 text-slate-400 group-hover:text-rose-400 transition-colors" />
              <span>Exit Fullscreen</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-slate-400">ESC</kbd>
            </button>
          </div>

          {/* Dynamic Theme Ambient Glow Layer */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div 
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[750px] rounded-full blur-[180px] opacity-30 transition-all duration-1000"
              style={{ backgroundColor: activeSubjectConfig.color }}
            />
          </div>

          {/* Top Bar: Focus Mode Branding, Audio Synthesizer, and Exit Button */}
          <div className="relative z-10 flex items-center justify-between gap-3 flex-wrap pr-32 sm:pr-0">
            <div className="flex items-center gap-3">
              <button
                onClick={exitFullFocus}
                title="Return to Dashboard"
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg hover:scale-105 active:scale-95 transition-all group"
                style={{ backgroundColor: activeSubjectConfig.color }}
              >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
              </button>
              <div>
                <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                  <span>FULL FOCUS MODE</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/10 text-purple-300">
                    {mode === 'countdown' ? 'TIMER' : 'STOPWATCH'}
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Immersion Active • Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px]">ESC</kbd> or click Exit to return
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* White noise / Binaural sound toggle */}
              <button
                id="btn-ambient-audio-toggle"
                onClick={() => setAmbientAudioActive(!ambientAudioActive)}
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                  ambientAudioActive 
                    ? 'bg-purple-500/20 border-purple-500/60 text-purple-300' 
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Headphones className="w-4 h-4" />
                <span className="hidden sm:inline">{ambientAudioActive ? 'Ambient Noise ON' : 'Ambient Noise OFF'}</span>
              </button>

              {/* Mode Toggle inside Fullscreen */}
              <div className="flex p-1 bg-white/10 rounded-xl border border-white/10">
                <button
                  onClick={() => setMode('countdown')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    mode === 'countdown' ? 'bg-white text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Timer
                </button>
                <button
                  onClick={() => setMode('stopwatch')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    mode === 'stopwatch' ? 'bg-white text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Stopwatch
                </button>
              </div>

              {/* Picture-in-Picture from Fullscreen */}
              <button
                id="btn-fullscreen-to-pip"
                onClick={() => {
                  exitFullFocus();
                  setIsPipMode(true);
                }}
                title="Minimize directly to Picture-in-Picture floating window"
                className="px-3.5 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-200 hover:text-white transition-all flex items-center gap-1.5 text-xs font-bold hover:scale-105 active:scale-95"
              >
                <PictureInPicture2 className="w-4 h-4 text-purple-300" />
                <span className="hidden sm:inline">Minimize PiP</span>
              </button>

              {/* Exit Full Focus Mode (returns to tab) */}
              <button
                id="btn-exit-full-focus-mode"
                onClick={exitFullFocus}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-slate-200 hover:text-white transition-all flex items-center gap-2 text-xs font-bold hover:scale-105 active:scale-95"
              >
                <Minimize2 className="w-4 h-4 text-purple-400" />
                <span>Exit Fullscreen</span>
              </button>
            </div>
          </div>

          {/* Inspirational Display Serif Quote Banner during Full Focus */}
          {currentQuote && (
            <div className="relative z-10 max-w-2xl mx-auto my-3 text-center px-6 py-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md animate-in fade-in">
              <p className="font-quote-italic text-base sm:text-xl md:text-2xl text-slate-100 font-normal leading-snug tracking-tight">
                &ldquo;{currentQuote.text}&rdquo;
              </p>
              {currentQuote.author && (
                <p className="text-[11px] sm:text-xs font-mono text-purple-300 mt-1">
                  — {currentQuote.author}
                </p>
              )}
            </div>
          )}

          {/* Center Stage: Giant Breathing Ring & Monospace Digital Clock */}
          <div className="relative z-10 flex flex-col items-center justify-center my-auto text-center">
            {/* Core Subject Selector inside Full Focus */}
            <div className="flex items-center gap-2 mb-8 flex-wrap justify-center">
              {subjectsList.map((subjectKey) => {
                const cfg = SUBJECT_CONFIGS[subjectKey];
                const isSelected = selectedSubject === subjectKey;
                return (
                  <button
                    key={subjectKey}
                    onClick={() => {
                      setSelectedSubject(subjectKey);
                      setSelectedVariant(subjectVariants[subjectKey][0].id);
                    }}
                    className={`py-2 px-4 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                      isSelected
                        ? 'shadow-lg scale-105'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                    }`}
                    style={{
                      backgroundColor: isSelected ? `${cfg.color}25` : undefined,
                      borderColor: isSelected ? cfg.color : undefined,
                      color: isSelected ? '#ffffff' : undefined,
                    }}
                  >
                    {renderSubjectIcon(subjectKey, 'w-4 h-4')}
                    <span>{subjectKey}</span>
                  </button>
                );
              })}
            </div>

            {/* Giant Slashed Digital Clock in Full Focus Mode */}
            <div 
              id="slashed-digital-clock-fullscreen-chamber"
              className="w-full max-w-4xl py-8 sm:py-12 px-6 sm:px-12 rounded-3xl bg-slate-950/85 border border-white/10 shadow-2xl relative flex flex-col items-center justify-center overflow-hidden my-4 backdrop-blur-xl"
            >
              {/* Diffused Ambient Glow Behind Clock */}
              <div 
                className="absolute inset-0 pointer-events-none opacity-25 blur-3xl transition-all duration-700"
                style={{
                  background: `radial-gradient(circle at center, ${activeSubjectConfig.color} 0%, transparent 75%)`
                }}
              />

              <div className="relative z-10 flex items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono font-bold tracking-widest uppercase bg-white/10 text-white border border-white/15">
                  <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-400'}`} />
                  {isRunning ? 'DEEP FOCUS ENGAGED' : 'PAUSED • CLICK START'}
                </span>
                <span className="text-xs font-mono text-slate-300">
                  {selectedSubject}
                </span>
              </div>

              {/* The Slashed Digital Clock in Fullscreen */}
              <div className="relative z-10 my-4 py-2">
                <SlashedDigitalClock 
                  time={mode === 'countdown' ? formatTime(secondsLeft) : formatTime(stopwatchSeconds)}
                  size="giant"
                  color="#ffffff"
                  glow={true}
                />
              </div>

              {/* Progress bar in Full Focus */}
              <div className="relative z-10 w-full max-w-md mt-4">
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full transition-all duration-300 rounded-full"
                    style={{
                      width: `${progressPercent}%`,
                      backgroundColor: activeSubjectConfig.color
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 mt-2 px-1">
                  <span>{mode === 'countdown' ? `${Math.round(progressPercent)}% completed` : `${stopwatchSeconds}s elapsed`}</span>
                  <span>{mode === 'countdown' ? `${Math.round(secondsLeft / 60)}m remaining` : `${selectedSubject}`}</span>
                </div>
              </div>
            </div>

            {/* Presets in Fullscreen */}
            {mode === 'countdown' && (
              <div className="flex items-center gap-2 mt-6 flex-wrap justify-center">
                {[15, 25, 45, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => setPresetCountdown(mins)}
                    className={`px-3.5 py-1.5 text-xs font-mono font-bold rounded-xl border transition-all ${
                      customMinutes === String(mins)
                        ? 'bg-white text-slate-950 border-white shadow-lg'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/30'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            )}

            {/* Live Subject Simulation in Full Focus */}
            <div className="mt-6 flex flex-col items-center gap-2 animate-in fade-in">
              {/* Simulation model quick-switcher pills in Full Focus */}
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                {subjectVariants[selectedSubject].map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v.id)}
                    className={`px-3 py-1 text-xs font-mono rounded-lg border transition-all ${
                      selectedVariant === v.id
                        ? 'bg-white text-slate-950 font-bold border-white shadow-md scale-105'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:border-white/30'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <div className="p-3 rounded-2xl bg-black/60 border border-white/15 backdrop-blur-md shadow-2xl">
                <SubjectAnimation
                  subject={selectedSubject}
                  variant={selectedVariant}
                  isActive={isRunning}
                  className="w-full max-w-[280px]"
                />
              </div>
            </div>
          </div>

          {/* Bottom Bar: Action Controls */}
          <div className="relative z-10 max-w-md w-full mx-auto flex flex-col items-center gap-3">
            <div className="flex items-center gap-3 w-full">
              <button
                onClick={handleStartPause}
                className={`flex-1 py-4 px-6 rounded-2xl font-bold text-base flex items-center justify-center gap-2 shadow-2xl transition-all text-white ${
                  isRunning
                    ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/40'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/40'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-5 h-5 fill-current" />
                    <span>Pause Session</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>Begin Focus</span>
                  </>
                )}
              </button>

              <button
                onClick={handleReset}
                className="py-4 px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>

              <button
                onClick={handleSaveAndLog}
                className="py-4 px-4 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Log & Save</span>
              </button>
            </div>

            {/* Bottom Secondary Return to Dashboard Button */}
            <button
              id="btn-bottom-exit-fullscreen"
              onClick={exitFullFocus}
              className="py-2.5 px-5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white border border-white/10 hover:border-white/25 transition-all text-xs font-mono flex items-center gap-2"
            >
              <Minimize2 className="w-3.5 h-3.5 text-purple-400" />
              <span>Exit Fullscreen • Return to Dashboard</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Manual Log Modal */}
      {showQuickLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                Quick Log Study Session
              </h4>
              <button
                onClick={() => setShowQuickLogModal(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Directly record offline study hours or completed study blocks without running the live timer.
            </p>

            <form onSubmit={handleManualQuickLog} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <select
                  value={quickLogSubject}
                  onChange={(e) => setQuickLogSubject(e.target.value as SubjectType)}
                  className="w-full px-3 py-2 text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium"
                >
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="Mathematics">Mathematics</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Duration (Minutes)
                </label>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {[15, 30, 45, 60].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setQuickLogMinutes(m)}
                      className={`py-1 rounded-lg text-xs font-mono font-bold border ${
                        quickLogMinutes === m
                          ? 'bg-emerald-500 text-white border-emerald-500'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="1"
                  max="600"
                  required
                  value={quickLogMinutes}
                  onChange={(e) => setQuickLogMinutes(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Topic / Session Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chapter review, problem sets..."
                  value={quickLogNotes}
                  onChange={(e) => setQuickLogNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuickLogModal(false)}
                  className="flex-1 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-md"
                >
                  Log Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Minutes Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-xs w-full shadow-2xl">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              Set Custom Duration
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Enter target focus minutes for your study session:
            </p>
            <input
              type="number"
              min="1"
              max="240"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              className="w-full px-3 py-2 text-lg font-mono font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowCustomModal(false)}
                className="flex-1 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const m = parseInt(customMinutes, 10) || 25;
                  setPresetCountdown(m);
                  setShowCustomModal(false);
                }}
                className="flex-1 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-md"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
