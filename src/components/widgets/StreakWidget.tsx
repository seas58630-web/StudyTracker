import React, { useState } from 'react';
import { 
  Flame, 
  ShieldCheck, 
  Zap, 
  Trophy, 
  Sparkles, 
  Award, 
  ChevronRight, 
  CheckCircle2, 
  HelpCircle 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDateOffset, getTodayDateString } from '../../data/initialData';
import { calculateStreakXp, triggerStreakXpParticleBlast } from '../../utils/streakXp';

export const StreakWidget: React.FC = () => {
  const { streak, sessions, user, useFreezeDay, settings, todayDateIST, setActiveTab } = useApp();
  const [showXpInfo, setShowXpInfo] = useState(false);

  const activeToday = todayDateIST || getTodayDateString();

  // Compute live Streak XP data
  const xpData = calculateStreakXp(sessions, streak, user, activeToday);

  // Generate last 7 days list with live session checking
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const offset = 6 - i; // 6 days ago up to today (0)
    const dateStr = getDateOffset(-offset, activeToday);
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const dayName = d.toLocaleDateString('en-US', { weekday: 'narrow' });
    const isToday = offset === 0;
    const isCompleted = streak.activeDates.includes(dateStr) || sessions.some((s) => s.date === dateStr);
    return { dateStr, dayName, isToday, isCompleted };
  });

  const isAvengers = settings.theme === 'avengers';

  const handleManualParticleTrigger = () => {
    triggerStreakXpParticleBlast(settings.theme, settings.soundEnabled);
  };

  return (
    <div 
      id="streak-consistency-widget-card"
      className="bento-card floating-widget rounded-2xl sm:rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 p-5 sm:p-7 backdrop-blur-xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 dark:bg-amber-950/40 text-amber-500 border border-amber-500/20">
            <Flame className="w-5 h-5 fill-amber-500 text-amber-500 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Study Streak & XP System
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                Lvl {xpData.userLevel}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Build daily consistency and level up your academic rank
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[10px] font-mono text-slate-500 dark:text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>IST (UTC+5:30)</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold">
            <Trophy className="w-3.5 h-3.5" />
            <span>Best: {streak.bestStreak}d</span>
          </div>
        </div>
      </div>

      {/* Streak Big Counter and Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/20 gap-4">
        <div className="flex items-center gap-3.5">
          <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-500/25 shrink-0">
            <Flame className="w-8 h-8 fill-white animate-pulse" />
            <span className="absolute -bottom-1 -right-1 text-[10px] font-black bg-slate-900 text-amber-400 px-1.5 py-0.5 rounded-full border border-amber-500">
              {streak.currentStreak}
            </span>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {streak.currentStreak} <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Day Streak</span>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
              {streak.currentStreak >= 7 ? '🔥 Master Momentum! 2.0x XP Multiplier active.' : 'Consistent effort builds mastery.'}
            </p>
          </div>
        </div>

        {/* Streak Freeze and Multiplier Badge */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30 text-xs font-mono font-bold">
            <Zap className="w-3.5 h-3.5 fill-current" />
            {xpData.streakMultiplier}x XP Boost
          </span>

          <button
            id="btn-use-streak-freeze"
            onClick={useFreezeDay}
            disabled={streak.freezeDaysLeft <= 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/30 text-xs font-semibold disabled:opacity-40 transition-all"
            title="Use Streak Freeze to protect streak if you miss a study day"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{streak.freezeDaysLeft} Freezes Left</span>
          </button>
        </div>
      </div>

      {/* STREAK XP VISUAL PROGRESS BAR & DAILY GOAL COMPLETION */}
      <div 
        id="streak-xp-progress-section"
        className={`p-4 sm:p-5 rounded-2xl border transition-all relative overflow-hidden ${
          xpData.isGoalMet
            ? 'bg-gradient-to-br from-emerald-500/10 via-amber-500/5 to-purple-500/10 border-emerald-500/40 shadow-sm shadow-emerald-500/10'
            : 'bg-slate-50/80 dark:bg-slate-950/40 border-slate-200/80 dark:border-slate-800'
        }`}
      >
        {/* Level Rank & XP Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {xpData.levelTitle}
                </span>
                <span className="text-xs font-mono text-purple-600 dark:text-purple-400 font-semibold">
                  (Level {xpData.userLevel})
                </span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Daily Study Target XP
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                <span className="text-purple-600 dark:text-purple-400 text-sm">{xpData.currentDailyXp}</span> / {xpData.targetDailyXp} XP
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                {xpData.todayHours}h / {xpData.dailyGoalHours}.0h Goal
              </div>
            </div>

            <button
              onClick={() => setShowXpInfo(!showXpInfo)}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              title="How Streak XP works"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Progress Bar with Particle Glow and Shimmer */}
        <div className="space-y-2">
          <div className="relative w-full h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 shadow-inner">
            <div
              id="streak-xp-fill-bar"
              className={`h-full rounded-full transition-all duration-700 relative overflow-hidden ${
                xpData.isGoalMet
                  ? 'bg-gradient-to-r from-emerald-500 via-amber-400 to-purple-500 shadow-md shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600'
              }`}
              style={{ width: `${xpData.progressPercent}%` }}
            >
              {/* Shimmer animation highlight */}
              <div className="absolute inset-0 bg-white/20 -skew-x-12 animate-[shimmer_2s_infinite]" />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              {xpData.isGoalMet ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  🎯 100% Daily Target Achieved!
                </span>
              ) : (
                <span>
                  {xpData.progressPercent}% complete ({Math.max(0, xpData.targetDailyXp - xpData.currentDailyXp)} XP to target)
                </span>
              )}
            </span>

            {/* Particle Trigger / Celebration Action */}
            <button
              id="btn-trigger-streak-particles"
              onClick={handleManualParticleTrigger}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                xpData.isGoalMet
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 shadow-xs active:scale-95'
                  : 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/25 active:scale-95'
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-500 animate-spin" />
              <span>{xpData.isGoalMet ? 'Particle Burst ✨' : 'Particle Blast'}</span>
            </button>
          </div>
        </div>

        {/* Milestone Reward Banner when 100% Goal is Met */}
        {xpData.isGoalMet && (
          <div className="mt-3 pt-3 border-t border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-800 dark:text-emerald-300">
            <span className="flex items-center gap-1.5 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>+{xpData.streakBonusXp} Streak Bonus XP awarded for maintaining daily target!</span>
            </span>
            <span className="font-mono text-[11px] bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-200 shrink-0">
              Total Today: {xpData.totalXpToday} XP
            </span>
          </div>
        )}

        {/* Explanatory Info Drawer */}
        {showXpInfo && (
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5 animate-in fade-in duration-200">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              ⚡ How the Streak XP System works:
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[11px]">
              <li><strong>Study Target:</strong> Studying logs XP toward your {xpData.dailyGoalHours}h daily goal.</li>
              <li><strong>Streak Multipliers:</strong> 1–3d (1.25x), 4–6d (1.5x), 7–13d (2.0x), 14d+ (2.5x).</li>
              <li><strong>Target Met:</strong> Reaching 100% of your daily goal triggers celebratory particle fireworks and unlocks bonus XP!</li>
            </ul>
          </div>
        )}
      </div>

      {/* 7-Day Consistency Heatmap Circles */}
      <div>
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-purple-400" />
          Last 7 Days Consistency
        </p>
        <div className="grid grid-cols-7 gap-2 text-center">
          {past7Days.map((d) => (
            <div
              key={d.dateStr}
              className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-all ${
                d.isCompleted
                  ? isAvengers
                    ? 'bg-red-950/60 border-cyan-500/50 text-cyan-400'
                    : 'bg-purple-500/10 border-purple-500/40 text-purple-400'
                  : 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-400'
              }`}
            >
              <span className="text-[10px] font-mono uppercase font-bold">{d.dayName}</span>
              <div className="my-1">
                {d.isCompleted ? (
                  <Flame className="w-4 h-4 fill-current text-current" />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700 my-1" />
                )}
              </div>
              <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400">
                {d.isToday ? 'Today' : d.dateStr.split('-')[2]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Link to Badges on Profile */}
      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <Award className="w-4 h-4 text-amber-500" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">Badges & Honors System</span>
          <span className="hidden sm:inline text-slate-400">· Earn rewards for daily targets & streaks</span>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>View on Profile</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
