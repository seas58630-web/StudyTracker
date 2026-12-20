import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Save, 
  Zap, 
  FlaskConical, 
  Dna, 
  Binary, 
  ChevronDown,
  MonitorUp,
  Sparkles
} from 'lucide-react';
import { useTimer } from '../../context/TimerContext';
import { useApp } from '../../context/AppContext';
import { SUBJECT_CONFIGS } from '../../data/initialData';
import { SubjectType } from '../../types';
import { soundManager } from '../../utils/soundManager';

export const StandalonePipWindow: React.FC = () => {
  const {
    mode,
    setMode,
    selectedSubject,
    setSelectedSubject,
    secondsLeft,
    initialCountdownSeconds,
    stopwatchSeconds,
    isRunning,
    handleStartPause,
    handleReset,
    saveAndLogSession,
    requestBeyondWindowPiP,
    isNativePiPActive,
    closeBeyondWindowPiP
  } = useTimer();

  const { settings } = useApp();
  const [showSubjectMenu, setShowSubjectMenu] = useState(false);

  const activeSubjectConfig = SUBJECT_CONFIGS[selectedSubject] || SUBJECT_CONFIGS.Physics;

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

  return (
    <div className="w-screen h-screen bg-slate-950 text-white flex flex-col justify-between p-3 select-none overflow-hidden font-sans border-2 border-slate-800">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowSubjectMenu(!showSubjectMenu)}
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            <div 
              className="w-4 h-4 rounded-md flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${activeSubjectConfig.color}25`, color: activeSubjectConfig.color }}
            >
              {renderSubjectIcon(selectedSubject, 'w-2.5 h-2.5')}
            </div>
            <span className="text-xs font-bold text-white flex items-center gap-1">
              <span>{selectedSubject}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </span>
          </button>

          {showSubjectMenu && (
            <div className="absolute top-full left-0 mt-1 w-32 py-1 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl z-50 text-xs">
              {(['Physics', 'Chemistry', 'Biology', 'Mathematics'] as SubjectType[]).map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => {
                    setSelectedSubject(subj);
                    setShowSubjectMenu(false);
                    if (settings.soundEnabled) soundManager.playClick();
                  }}
                  className={`w-full px-2.5 py-1.5 text-left flex items-center gap-2 hover:bg-white/10 ${
                    selectedSubject === subj ? 'text-purple-400 font-bold' : 'text-slate-300'
                  }`}
                >
                  {renderSubjectIcon(subj, 'w-3 h-3')}
                  <span>{subj}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Mode Toggle & Video PiP Pop-out button */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode(mode === 'countdown' ? 'stopwatch' : 'countdown')}
            className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300 uppercase hover:text-white"
          >
            {mode}
          </button>

          <button
            type="button"
            onClick={() => {
              if (isNativePiPActive) {
                closeBeyondWindowPiP();
              } else {
                requestBeyondWindowPiP('video');
              }
            }}
            title="Pop into OS Picture-in-Picture (Stays on screen when minimized)"
            className={`p-1 rounded-md text-[11px] border transition-colors ${
              isNativePiPActive 
                ? 'bg-purple-600 text-white border-purple-500' 
                : 'bg-slate-900 text-purple-400 border-slate-800 hover:border-purple-500/40'
            }`}
          >
            <MonitorUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Clock Face */}
      <div className="flex flex-col items-center justify-center my-auto py-1">
        <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white tabular-nums drop-shadow-md">
          {formattedDisplay}
        </div>

        {/* Progress Bar */}
        <div className="w-full max-w-xs h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: activeSubjectConfig.color
            }}
          />
        </div>

        <p className="text-[10px] font-mono text-slate-400 mt-1.5 flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
          <span>{isRunning ? 'FOCUS ACTIVE' : 'PAUSED'}</span>
          <span>·</span>
          <span>{mode === 'countdown' ? `${Math.round(progressPercent)}% done` : `${Math.round(stopwatchSeconds / 60)}m elapsed`}</span>
        </p>
      </div>

      {/* Bottom Interactive Controls */}
      <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-800/80">
        <button
          type="button"
          onClick={handleStartPause}
          className={`col-span-2 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-white ${
            isRunning ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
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

        <button
          type="button"
          onClick={handleReset}
          className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={() => saveAndLogSession()}
          className="py-2 px-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 border border-sky-500/40 text-xs font-bold flex items-center justify-center gap-1"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Log</span>
        </button>
      </div>
    </div>
  );
};
