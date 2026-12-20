import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Maximize2, 
  X, 
  Check, 
  Save, 
  ExternalLink,
  ChevronDown,
  Minimize2,
  Sparkles,
  Zap,
  FlaskConical,
  Dna,
  Binary,
  Compass,
  ArrowUpRight,
  GripHorizontal,
  Move,
  MonitorUp,
  Layers
} from 'lucide-react';
import { useTimer, PiPPosition, PiPVariant } from '../../context/TimerContext';
import { useApp } from '../../context/AppContext';
import { SUBJECT_CONFIGS } from '../../data/initialData';
import { SubjectType } from '../../types';
import { soundManager } from '../../utils/soundManager';

interface FreePosition {
  x: number;
  y: number;
}

const FREE_POS_STORAGE_KEY = 'studytracker_pip_free_pos_v2';

export const TimerPictureInPicture: React.FC = () => {
  const { 
    mode,
    selectedSubject,
    setSelectedSubject,
    secondsLeft,
    initialCountdownSeconds,
    stopwatchSeconds,
    isRunning,
    handleStartPause,
    handleReset,
    saveAndLogSession,
    isPipMode,
    setIsPipMode,
    pipVariant,
    setPipVariant,
    pipPosition,
    setPipPosition,
    isNativePiPSupported,
    isDocumentPipSupported,
    isVideoPipSupported,
    activeExternalPipType,
    isNativePiPActive,
    requestBeyondWindowPiP,
    closeBeyondWindowPiP,
  } = useTimer();

  const { activeTab, setActiveTab, settings } = useApp();
  const [showSubjectMenu, setShowSubjectMenu] = useState(false);
  const [showPositionMenu, setShowPositionMenu] = useState(false);
  const [showBeyondWindowMenu, setShowBeyondWindowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Freeform dragging state & refs
  const [customPos, setCustomPos] = useState<FreePosition | null>(() => {
    try {
      const raw = localStorage.getItem(FREE_POS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch {}
    return null;
  });

  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ pointerX: number; pointerY: number; startX: number; startY: number }>({
    pointerX: 0,
    pointerY: 0,
    startX: 0,
    startY: 0,
  });

  const cardRef = useRef<HTMLElement | null>(null);

  // Auto-activate PiP when navigating away from dashboard if timer is active
  const isTimerActive = isRunning || stopwatchSeconds > 0 || secondsLeft < initialCountdownSeconds;
  const shouldRenderPiP = isPipMode || (activeTab !== 'dashboard' && isTimerActive);

  // Initialize or re-clamp position within viewport bounds
  const clampPosition = useCallback((pos: FreePosition, width: number, height: number): FreePosition => {
    const minX = 8;
    const maxX = Math.max(minX, window.innerWidth - width - 8);
    const minY = 8;
    const maxY = Math.max(minY, window.innerHeight - height - 8);

    return {
      x: Math.min(maxX, Math.max(minX, pos.x)),
      y: Math.min(maxY, Math.max(minY, pos.y)),
    };
  }, []);

  // Compute default docked position based on current variant and viewport
  const getDefaultPosition = useCallback((variant: PiPVariant, dockPos: PiPPosition = 'bottom-right'): FreePosition => {
    const width = variant === 'mini-pill' ? 240 : 320;
    const height = variant === 'mini-pill' ? 56 : 280;

    switch (dockPos) {
      case 'bottom-left':
        return { x: 20, y: Math.max(20, window.innerHeight - height - 24) };
      case 'top-right':
        return { x: Math.max(20, window.innerWidth - width - 24), y: 84 };
      case 'top-left':
        return { x: 20, y: 84 };
      case 'bottom-right':
      default:
        return {
          x: Math.max(20, window.innerWidth - width - 24),
          y: Math.max(20, window.innerHeight - height - 24),
        };
    }
  }, []);

  // Ensure valid initial position upon mounting
  useEffect(() => {
    if (!customPos) {
      const def = getDefaultPosition(pipVariant, pipPosition);
      setCustomPos(def);
    }
  }, [customPos, getDefaultPosition, pipVariant, pipPosition]);

  // Re-clamp position whenever variant switches between mini-pill and compact card
  useEffect(() => {
    if (!customPos) return;
    const width = pipVariant === 'mini-pill' ? 240 : 320;
    const height = pipVariant === 'mini-pill' ? 56 : 280;
    const clamped = clampPosition(customPos, width, height);
    if (clamped.x !== customPos.x || clamped.y !== customPos.y) {
      setCustomPos(clamped);
      try {
        localStorage.setItem(FREE_POS_STORAGE_KEY, JSON.stringify(clamped));
      } catch {}
    }
  }, [pipVariant, clampPosition]);

  // Window resize handler: Keep PiP within viewport bounds
  useEffect(() => {
    const handleResize = () => {
      if (!customPos || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const clamped = clampPosition(customPos, rect.width || 320, rect.height || 260);
      if (clamped.x !== customPos.x || clamped.y !== customPos.y) {
        setCustomPos(clamped);
        try {
          localStorage.setItem(FREE_POS_STORAGE_KEY, JSON.stringify(clamped));
        } catch {}
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [customPos, clampPosition]);

  // Pointer drag event handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    // Ignore drag start if clicked on interactive buttons, links, or menus
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('a') ||
      target.closest('input') ||
      target.closest('select') ||
      target.closest('[data-no-drag="true"]')
    ) {
      return;
    }

    // Only respond to primary button (left mouse click or touch)
    if (e.button !== 0) return;

    e.preventDefault();
    isDraggingRef.current = true;
    setIsDragging(true);

    const rect = cardRef.current?.getBoundingClientRect();
    const currentX = rect ? rect.left : (customPos?.x ?? 20);
    const currentY = rect ? rect.top : (customPos?.y ?? 20);

    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: currentX,
      startY: currentY,
    };

    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    e.preventDefault();

    const deltaX = e.clientX - dragStartRef.current.pointerX;
    const deltaY = e.clientY - dragStartRef.current.pointerY;

    const rawX = dragStartRef.current.startX + deltaX;
    const rawY = dragStartRef.current.startY + deltaY;

    const rect = cardRef.current?.getBoundingClientRect();
    const width = rect?.width || (pipVariant === 'mini-pill' ? 240 : 320);
    const height = rect?.height || (pipVariant === 'mini-pill' ? 56 : 280);

    const clamped = clampPosition({ x: rawX, y: rawY }, width, height);
    setCustomPos(clamped);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}

    if (customPos) {
      try {
        localStorage.setItem(FREE_POS_STORAGE_KEY, JSON.stringify(customPos));
      } catch {}
    }
  };

  // Quick snap to preset corner
  const snapToDock = (dock: PiPPosition | 'center') => {
    const rect = cardRef.current?.getBoundingClientRect();
    const width = rect?.width || (pipVariant === 'mini-pill' ? 240 : 320);
    const height = rect?.height || (pipVariant === 'mini-pill' ? 56 : 280);

    let target: FreePosition;
    if (dock === 'center') {
      target = {
        x: Math.round((window.innerWidth - width) / 2),
        y: Math.round((window.innerHeight - height) / 2),
      };
    } else {
      setPipPosition(dock);
      target = getDefaultPosition(pipVariant, dock);
    }

    const clamped = clampPosition(target, width, height);
    setCustomPos(clamped);
    try {
      localStorage.setItem(FREE_POS_STORAGE_KEY, JSON.stringify(clamped));
    } catch {}

    setShowPositionMenu(false);
    if (settings.soundEnabled) soundManager.playClick();
  };

  if (!shouldRenderPiP) {
    return null;
  }

  const activeSubjectConfig = SUBJECT_CONFIGS[selectedSubject] || SUBJECT_CONFIGS.Physics;

  // Format seconds to MM:SS or HH:MM:SS
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentSeconds = mode === 'countdown' ? secondsLeft : stopwatchSeconds;
  const formattedDisplay = formatTime(currentSeconds);

  // Progress percentage
  let progressPercent = 0;
  if (mode === 'countdown') {
    const elapsed = Math.max(0, initialCountdownSeconds - secondsLeft);
    progressPercent = initialCountdownSeconds > 0 
      ? Math.min(100, Math.max(0, (elapsed / initialCountdownSeconds) * 100))
      : 0;
  } else {
    progressPercent = Math.min(100, (stopwatchSeconds % 3600) / 36);
  }

  const renderSubjectIcon = (subject: SubjectType, size: string = 'w-3.5 h-3.5') => {
    switch (subject) {
      case 'Physics': return <Zap className={size} />;
      case 'Chemistry': return <FlaskConical className={size} />;
      case 'Biology': return <Dna className={size} />;
      case 'Mathematics': return <Binary className={size} />;
      default: return <Sparkles className={size} />;
    }
  };

  const handleExpandToDashboard = () => {
    setActiveTab('dashboard');
    setIsPipMode(false);
    if (settings.soundEnabled) {
      soundManager.playClick();
    }
    setTimeout(() => {
      const el = document.getElementById('slashed-digital-clock-chamber');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const handleClosePiP = () => {
    setIsPipMode(false);
    if (settings.soundEnabled) {
      soundManager.playClick();
    }
  };

  // Launch beyond window float
  const handleLaunchBeyondWindow = async (preferredType: 'auto' | 'document' | 'video' | 'popup' = 'auto') => {
    setShowBeyondWindowMenu(false);
    if (settings.soundEnabled) soundManager.playClick();
    await requestBeyondWindowPiP(preferredType);
  };

  // Current coordinate styles
  const positionStyle: React.CSSProperties = customPos
    ? {
        transform: `translate3d(${customPos.x}px, ${customPos.y}px, 0)`,
        position: 'fixed',
        left: 0,
        top: 0,
        touchAction: 'none',
      }
    : {
        position: 'fixed',
        bottom: 24,
        right: 24,
        touchAction: 'none',
      };

  // 1. MINI-PILL MODE: Ultra-compact, freely draggable floating pill
  if (pipVariant === 'mini-pill') {
    return (
      <aside 
        ref={cardRef}
        id="timer-pip-mini-pill"
        aria-label="Minimized Draggable Timer Picture in Picture"
        style={positionStyle}
        className={`z-50 select-none ${isDragging ? 'cursor-grabbing opacity-95 scale-105 shadow-purple-500/30' : 'cursor-grab'} transition-shadow duration-150`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/95 dark:bg-black/95 text-white border shadow-2xl backdrop-blur-2xl ring-1 transition-all ${
          isDragging 
            ? 'border-purple-500 ring-purple-500/50 shadow-purple-500/20' 
            : 'border-slate-700/80 ring-white/10 hover:border-purple-500/50'
        }`}>
          {/* Freeform Drag Handle Grip */}
          <div 
            className="flex items-center justify-center p-0.5 text-slate-500 hover:text-purple-300 transition-colors"
            title="Freely draggable • Grab to move anywhere across screen"
          >
            <GripHorizontal className="w-3.5 h-3.5" />
          </div>

          {/* Pulsating status dot & Subject Icon */}
          <div 
            className="flex items-center justify-center w-6 h-6 rounded-full shrink-0 relative"
            style={{ backgroundColor: `${activeSubjectConfig.color}25`, color: activeSubjectConfig.color }}
            title={`${selectedSubject} (${mode}) • Drag to reposition`}
          >
            {renderSubjectIcon(selectedSubject, 'w-3 h-3')}
            {isRunning && (
              <span 
                className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full animate-ping"
                style={{ backgroundColor: activeSubjectConfig.color }}
              />
            )}
          </div>

          {/* Time display */}
          <span className="font-mono text-xs font-black tracking-tight text-white tabular-nums px-0.5">
            {formattedDisplay}
          </span>

          {/* Play / Pause button */}
          <button
            type="button"
            data-no-drag="true"
            onClick={handleStartPause}
            title={isRunning ? 'Pause Timer' : 'Start Timer'}
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform active:scale-90 text-white ${
              isRunning ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {isRunning ? <Pause className="w-2.5 h-2.5 fill-current" /> : <Play className="w-2.5 h-2.5 fill-current ml-0.5" />}
          </button>

          {/* Float Beyond Browser Window (OS Window) */}
          <button
            type="button"
            data-no-drag="true"
            onClick={() => handleLaunchBeyondWindow('video')}
            title="Float Beyond Browser (OS PiP - stays on screen even when browser is minimized)"
            className="p-1 rounded-full text-purple-400 hover:text-purple-300 hover:bg-purple-500/20 transition-colors"
          >
            <MonitorUp className="w-3 h-3" />
          </button>

          {/* Expand to Standard PiP Card */}
          <button
            type="button"
            data-no-drag="true"
            onClick={() => setPipVariant('compact')}
            title="Expand to Full PiP Card"
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Maximize2 className="w-3 h-3" />
          </button>

          {/* Return to Dashboard */}
          <button
            type="button"
            data-no-drag="true"
            onClick={handleExpandToDashboard}
            title="Open on Dashboard"
            className="p-1 rounded-full text-sky-400 hover:text-sky-300 hover:bg-sky-500/20 transition-colors"
          >
            <ArrowUpRight className="w-3 h-3" />
          </button>

          {/* Close PiP */}
          <button
            type="button"
            data-no-drag="true"
            onClick={handleClosePiP}
            title="Close PiP"
            className="p-1 rounded-full text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </aside>
    );
  }

  // 2. COMPACT CARD MODE: Full floating draggable picture-in-picture card
  return (
    <aside 
      ref={cardRef}
      id="timer-picture-in-picture-card"
      aria-label="Timer Picture in Picture Card"
      style={positionStyle}
      className={`z-50 w-72 sm:w-80 rounded-2xl sm:rounded-3xl bg-slate-950/95 dark:bg-black/95 text-white border shadow-2xl backdrop-blur-2xl ring-1 transition-shadow duration-150 select-none overflow-hidden animate-in fade-in zoom-in-95 ${
        isDragging 
          ? 'border-purple-500 ring-purple-500/60 shadow-purple-500/30 cursor-grabbing' 
          : 'border-slate-700/80 ring-white/10 shadow-black/80'
      }`}
    >
      {/* Dynamic Subject Ambient Glow Background */}
      <div 
        className="absolute top-0 right-0 w-48 h-48 rounded-full pointer-events-none opacity-20 blur-3xl transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${activeSubjectConfig.color} 0%, transparent 70%)`
        }}
      />

      {/* TOP DRAG GRIP BAR: Primary handle for moving freely across screen */}
      <div 
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative z-10 w-full pt-2 pb-1 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing hover:bg-white/5 transition-colors border-b border-slate-800/60 group"
        title="Freely draggable • Click and drag to move anywhere on your screen"
      >
        <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-900/80 border border-slate-700/50 group-hover:border-purple-500/50 transition-colors">
          <Move className="w-2.5 h-2.5 text-purple-400 animate-pulse" />
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest group-hover:text-purple-300 font-semibold">
            {isDragging ? 'Moving Timer' : 'Drag Freely'}
          </span>
          <div className="w-8 h-1 rounded-full bg-slate-600/70 group-hover:bg-purple-400 transition-colors ml-1" />
        </div>
      </div>

      {/* Header Bar */}
      <div className="relative z-10 px-3.5 py-2 border-b border-slate-800/80 flex items-center justify-between">
        {/* Subject and Mode */}
        <div className="relative" data-no-drag="true">
          <button
            type="button"
            onClick={() => setShowSubjectMenu(!showSubjectMenu)}
            className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors group"
          >
            <div 
              className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 shadow-xs"
              style={{ backgroundColor: `${activeSubjectConfig.color}25`, color: activeSubjectConfig.color }}
            >
              {renderSubjectIcon(selectedSubject, 'w-3 h-3')}
            </div>
            <span className="text-xs font-bold text-white flex items-center gap-1 group-hover:text-purple-300 transition-colors">
              <span>{selectedSubject}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-slate-400 uppercase">
              {mode}
            </span>
          </button>

          {/* Quick Subject Switch Dropdown */}
          {showSubjectMenu && (
            <div className="absolute top-full left-0 mt-1.5 w-36 py-1 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-30 animate-in fade-in slide-in-from-top-1">
              {(['Physics', 'Chemistry', 'Biology', 'Mathematics'] as SubjectType[]).map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => {
                    setSelectedSubject(subj);
                    setShowSubjectMenu(false);
                    if (settings.soundEnabled) soundManager.playClick();
                  }}
                  className={`w-full px-3 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-white/10 transition-colors ${
                    selectedSubject === subj ? 'font-bold text-purple-400' : 'text-slate-300'
                  }`}
                >
                  {renderSubjectIcon(subj, 'w-3 h-3')}
                  <span>{subj}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Top Controls: Float Beyond Window, Quick Dock, Mini-Pill, Close */}
        <div className="flex items-center gap-1" data-no-drag="true">
          
          {/* Float Beyond Website Window Menu (OS Always-on-Top) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowBeyondWindowMenu(!showBeyondWindowMenu)}
              title="Float beyond website window (Stays above PDFs, Notion, YouTube, desktop apps)"
              className={`p-1.5 rounded-lg transition-all flex items-center gap-1 ${
                isNativePiPActive 
                  ? 'bg-purple-600 text-white shadow-purple-500/30' 
                  : 'text-purple-400 hover:text-purple-300 hover:bg-purple-500/20'
              }`}
            >
              <MonitorUp className="w-3.5 h-3.5" />
            </button>

            {showBeyondWindowMenu && (
              <div className="absolute top-full right-0 mt-1.5 w-64 py-2 px-1 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 text-xs">
                <div className="px-2.5 py-1 text-[11px] font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-1.5 mb-1">
                  <MonitorUp className="w-3 h-3" />
                  <span>Float Beyond Browser Window</span>
                </div>
                
                <p className="px-2.5 py-1 text-[11px] text-slate-400 leading-snug">
                  Stays visible on your computer screen even when this browser window is minimized!
                </p>

                {isNativePiPActive ? (
                  <button
                    type="button"
                    onClick={() => {
                      closeBeyondWindowPiP();
                      setShowBeyondWindowMenu(false);
                    }}
                    className="w-full mt-1.5 px-2.5 py-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-left font-bold flex items-center justify-between"
                  >
                    <span>Close floating window</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="mt-1 space-y-1">
                    {/* Primary Option: OS Video PiP (Floats over all apps and when minimized) */}
                    <button
                      type="button"
                      onClick={() => handleLaunchBeyondWindow('video')}
                      className="w-full px-2.5 py-2 text-left rounded-lg bg-purple-600/25 hover:bg-purple-600/40 text-purple-200 border border-purple-500/40 font-semibold flex items-center justify-between transition-colors"
                    >
                      <div>
                        <div className="font-bold flex items-center gap-1">
                          <span>OS Always-on-Top PiP</span>
                          <span className="text-[9px] font-mono bg-purple-500/30 text-purple-300 px-1 rounded">Recommended</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Floats on desktop even when browser is minimized</span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-purple-400" />
                    </button>

                    {/* Secondary Option: Detached Desktop Window */}
                    <button
                      type="button"
                      onClick={() => handleLaunchBeyondWindow('popup')}
                      className="w-full px-2.5 py-2 text-left rounded-lg hover:bg-white/10 text-slate-200 text-xs flex items-center justify-between transition-colors border border-transparent hover:border-slate-700"
                    >
                      <div>
                        <div className="font-bold text-slate-200">Detached Desktop Window</div>
                        <span className="text-[10px] text-slate-400">Independent mini-window with full controls</span>
                      </div>
                      <span className="text-[9px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">Desktop</span>
                    </button>

                    {/* Tertiary Option: Document PiP if supported */}
                    {isDocumentPipSupported && (
                      <button
                        type="button"
                        onClick={() => handleLaunchBeyondWindow('document')}
                        className="w-full px-2.5 py-1.5 text-left rounded-lg hover:bg-white/10 text-slate-300 text-[11px] flex items-center justify-between transition-colors"
                      >
                        <span>Document PiP Window</span>
                        <span className="text-[9px] font-mono bg-purple-500/20 text-purple-300 px-1 rounded">Chrome/Edge</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Dock Presets Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPositionMenu(!showPositionMenu)}
              title="Snap to corner or center"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
            </button>

            {showPositionMenu && (
              <div className="absolute top-full right-0 mt-1.5 w-44 py-1.5 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-30 text-[11px] font-mono">
                <div className="px-3 py-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800 mb-1">
                  Snap Presets
                </div>
                {(['bottom-right', 'bottom-left', 'top-right', 'top-left'] as PiPPosition[]).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => snapToDock(pos)}
                    className="w-full px-3 py-1.5 text-left capitalize hover:bg-white/10 transition-colors flex items-center justify-between text-slate-300"
                  >
                    <span>{pos.replace('-', ' ')}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => snapToDock('center')}
                  className="w-full px-3 py-1.5 text-left capitalize hover:bg-white/10 transition-colors flex items-center justify-between text-slate-300 border-t border-slate-800 mt-1 pt-1.5"
                >
                  <span>Center Screen</span>
                </button>
              </div>
            )}
          </div>

          {/* Switch to Mini-Pill */}
          <button
            type="button"
            onClick={() => setPipVariant('mini-pill')}
            title="Minimize to micro-pill"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>

          {/* Close PiP */}
          <button
            type="button"
            onClick={handleClosePiP}
            title="Close Picture-in-Picture"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Beyond Window Active Notice */}
      {isNativePiPActive && (
        <div className="px-4 py-1.5 bg-purple-950/60 border-b border-purple-500/30 flex items-center justify-between text-[11px] text-purple-200">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
            <span><strong>OS Window Floating:</strong> Stays on top of other apps.</span>
          </div>
          <button
            type="button"
            onClick={closeBeyondWindowPiP}
            className="text-[10px] underline font-bold hover:text-white"
          >
            Close OS PiP
          </button>
        </div>
      )}

      {/* Main Clock Face & Progress */}
      <div className="relative z-10 px-4 py-3 flex flex-col items-center">
        {/* Digital Time Readout */}
        <div className="my-1 text-center">
          <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-white tabular-nums drop-shadow-md">
            {formattedDisplay}
          </div>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5 flex items-center justify-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            <span>{isRunning ? 'FOCUS ACTIVE' : 'PAUSED'}</span>
            <span>·</span>
            <span>{mode === 'countdown' ? `${Math.round(progressPercent)}% done` : `${Math.round(stopwatchSeconds / 60)}m`}</span>
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2.5 overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: activeSubjectConfig.color
            }}
          />
        </div>
      </div>

      {/* Interactive Controls Bar */}
      <div className="relative z-10 px-4 pb-3.5 pt-1 grid grid-cols-4 gap-1.5" data-no-drag="true">
        {/* Play / Pause Button (2 Cols) */}
        <button
          type="button"
          id="pip-start-pause-btn"
          onClick={handleStartPause}
          className={`col-span-2 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 text-white ${
            isRunning 
              ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30' 
              : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              <span>Resume</span>
            </>
          )}
        </button>

        {/* Reset Button */}
        <button
          type="button"
          id="pip-reset-btn"
          onClick={handleReset}
          title="Reset timer"
          className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold flex items-center justify-center gap-1 transition-all active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        {/* Quick Log Button */}
        <button
          type="button"
          id="pip-log-btn"
          onClick={() => saveAndLogSession()}
          title="Log completed study block"
          className="py-2 px-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 border border-sky-500/40 text-xs font-bold flex items-center justify-center gap-1 transition-all active:scale-95"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Log</span>
        </button>
      </div>

      {/* Bottom Bar: Jump to Dashboard Link */}
      <div className="relative z-10 px-4 py-2 bg-slate-900/90 border-t border-slate-800/80 flex items-center justify-between text-[11px]" data-no-drag="true">
        <span className="text-slate-400 truncate flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
          <span>Active in {activeTab}</span>
        </span>
        <button
          type="button"
          onClick={handleExpandToDashboard}
          className="font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
        >
          <span>Open Full Timer</span>
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
    </aside>
  );
};
