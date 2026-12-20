import React from 'react';
import { 
  Clock, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  Flame, 
  BarChart2, 
  Sparkles 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBJECT_CONFIGS, getTodayDateString, getDateOffset } from '../../data/initialData';
import { SubjectType } from '../../types';
import { calculateStreakXp } from '../../utils/streakXp';

export const WeeklySummarySection: React.FC = () => {
  const { sessions, tasks, user, settings, streak, todayDateIST } = useApp();

  const todayStr = todayDateIST || getTodayDateString();
  const xpData = calculateStreakXp(sessions, streak, user, todayStr);
  
  // Calculate dates for the last 7 days based on current IST date
  const last7Days = Array.from({ length: 7 }, (_, i) => getDateOffset(-i, todayStr));

  // Sessions in last 7 days
  const weeklySessions = sessions.filter((s) => last7Days.includes(s.date));
  const totalWeeklySeconds = weeklySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
  const totalWeeklyHours = (totalWeeklySeconds / 3600).toFixed(1);
  const totalWeeklyMinutes = Math.round(totalWeeklySeconds / 60);

  // Today's sessions (using active reactive IST date)
  const todaySessions = sessions.filter((s) => s.date === todayStr);
  const totalTodaySeconds = todaySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
  const totalTodayHours = (totalTodaySeconds / 3600).toFixed(1);
  const totalTodayMinutes = Math.round(totalTodaySeconds / 60);

  // Helper format for friendly display (e.g., "45m" or "2.5h")
  const formatTimeDisplay = (totalSecs: number, hoursStr: string) => {
    if (totalSecs < 3600 && totalSecs > 0) {
      return `${Math.round(totalSecs / 60)}m`;
    }
    return `${hoursStr}h`;
  };

  // Weekly Goal calculation
  const weeklyGoalHours = settings.targetWeeklyHours || 28;
  const weeklyPercentage = Math.min(100, Math.round(((totalWeeklySeconds / 3600) / weeklyGoalHours) * 100));

  // Daily Goal calculation
  const dailyGoalHours = user?.targetDailyHours || 4;
  const dailyPercentage = Math.min(100, Math.round(((totalTodaySeconds / 3600) / dailyGoalHours) * 100));

  // Everyday tasks calculation (tasks scheduled for today or carried over)
  const todayRoadmapTasks = tasks.filter(
    (t) => t.dueDate === todayStr || (!t.completed && t.dueDate < todayStr)
  );
  const todayTotalTasks = todayRoadmapTasks.length;
  const todayCompletedTasks = todayRoadmapTasks.filter((t) => t.completed).length;
  const todayTaskPercentage = todayTotalTasks === 0 
    ? 0 
    : Math.min(100, Math.round((todayCompletedTasks / todayTotalTasks) * 100));

  // Calculate subject breakdown in hours
  const subjectHours: Partial<Record<SubjectType, number>> = {};
  weeklySessions.forEach((s) => {
    subjectHours[s.subject] = (subjectHours[s.subject] || 0) + s.durationSeconds / 3600;
  });

  const isAvengers = settings.theme === 'avengers';

  return (
    <div id="weekly-summary-section" className="space-y-4">
      {/* 4 Bento Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Bento Card 1: Total Hours This Week */}
        <div className="bento-card floating-widget relative rounded-xl sm:rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 p-3.5 sm:p-5 overflow-hidden backdrop-blur-xl">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
              Weekly Hours
            </span>
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-sky-500/10 dark:bg-sky-950/50 text-sky-500 border border-sky-500/20 shrink-0">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
            <span 
              id="summary-total-weekly-hours" 
              className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight font-mono"
            >
              {totalWeeklyHours}h
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
              / {weeklyGoalHours}h
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 sm:h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                isAvengers 
                  ? 'bg-gradient-to-r from-red-600 to-cyan-400' 
                  : 'bg-gradient-to-r from-sky-500 to-blue-600'
              }`}
              style={{ width: `${weeklyPercentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 sm:mt-2">
            <span className="flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold font-mono">
              <TrendingUp className="w-3 h-3" /> {weeklyPercentage}%
            </span>
            <span className="font-mono text-[9px] sm:text-[11px]">
              {weeklySessions.length} ses. ({totalWeeklyMinutes}m)
            </span>
          </div>
        </div>

        {/* Bento Card 2: Today's Focus Time */}
        <div className="bento-card floating-widget relative rounded-xl sm:rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 p-3.5 sm:p-5 overflow-hidden backdrop-blur-xl">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
              Today&apos;s Focus
            </span>
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-emerald-500/10 dark:bg-emerald-950/50 text-emerald-500 border border-emerald-500/20 shrink-0">
              <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight font-mono">
              {totalTodayHours}h
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
              / {dailyGoalHours}h
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 sm:h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                isAvengers 
                  ? 'bg-gradient-to-r from-amber-500 to-red-500' 
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{ width: `${dailyPercentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 sm:mt-2">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-mono truncate">
              {dailyPercentage >= 100 ? '🎯 Achieved!' : `${dailyPercentage}% goal`}
            </span>
            <span className="font-mono text-[9px] sm:text-[11px]">
              {totalTodayMinutes}m
            </span>
          </div>
        </div>

        {/* Bento Card 3: Consistency Streak */}
        <div className="bento-card floating-widget relative rounded-xl sm:rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 p-3.5 sm:p-5 overflow-hidden backdrop-blur-xl">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
              Streak
            </span>
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-amber-500/10 dark:bg-amber-950/50 text-amber-500 border border-amber-500/20 shrink-0">
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-amber-500 text-amber-500" />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight font-mono">
              {streak.currentStreak}d
            </span>
            <span className="text-[10px] sm:text-xs text-orange-600 dark:text-orange-400 font-mono font-bold">
              {xpData.streakMultiplier}x XP
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-amber-600 dark:text-amber-400 font-medium truncate">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span className="truncate">{xpData.levelTitle}</span>
          </div>
          <div className="mt-1.5 sm:mt-2 text-[9px] sm:text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>{xpData.currentDailyXp} XP</span>
            <span>{streak.freezeDaysLeft} Frz</span>
          </div>
        </div>

        {/* Bento Card 4: Everyday Tasks Accomplished */}
        <div className="bento-card floating-widget relative rounded-xl sm:rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 p-3.5 sm:p-5 overflow-hidden backdrop-blur-xl">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
              Tasks Done
            </span>
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-violet-500/10 dark:bg-violet-950/50 text-violet-500 border border-violet-500/20 shrink-0">
              <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight font-mono">
              {todayCompletedTasks}/{todayTotalTasks}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
              Today
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 sm:h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                isAvengers 
                  ? 'bg-gradient-to-r from-red-500 to-cyan-400' 
                  : 'bg-gradient-to-r from-violet-500 to-pink-500'
              }`}
              style={{ width: `${todayTaskPercentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 sm:mt-2">
            <span className="text-violet-600 dark:text-violet-400 font-semibold font-mono truncate">
              {todayTaskPercentage === 100 ? '🎯 Done!' : `${todayTaskPercentage}%`}
            </span>
            <span className="font-mono text-[9px] sm:text-[10px] text-slate-400">
              {todayTotalTasks > todayCompletedTasks ? `${todayTotalTasks - todayCompletedTasks} pend` : '0 pend'}
            </span>
          </div>
        </div>
      </div>

      {/* Mini Subject Distribution Visual Bento Card */}
      {Object.keys(subjectHours).length > 0 && (
        <div className="bento-card p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-xs backdrop-blur-xs">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
              <BarChart2 className="w-4 h-4 text-emerald-500" />
              <span>Weekly Subject Focus Breakdown</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              {totalWeeklyHours} hrs total
            </span>
          </div>

          {/* Segmented Subject Bar */}
          <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800 my-2">
            {Object.entries(subjectHours).map(([sub, hrs]) => {
              const config = SUBJECT_CONFIGS[sub as SubjectType] || SUBJECT_CONFIGS.Physics;
              const widthPct = (hrs / Math.max(0.1, parseFloat(totalWeeklyHours))) * 100;
              return (
                <div
                  key={sub}
                  title={`${sub}: ${hrs.toFixed(1)} hrs (${Math.round(widthPct)}%)`}
                  className="h-full transition-all hover:opacity-80 cursor-help"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: config.color,
                  }}
                />
              );
            })}
          </div>

          {/* Subject Legend Pills */}
          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
            {Object.entries(subjectHours).map(([sub, hrs]) => {
              const config = SUBJECT_CONFIGS[sub as SubjectType] || SUBJECT_CONFIGS.Physics;
              return (
                <div key={sub} className="flex items-center gap-1.5 font-medium">
                  <span 
                    className="w-2.5 h-2.5 rounded-full" 
                    style={{ backgroundColor: config.color }} 
                  />
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">{sub}:</span>
                  <span className="text-slate-500 dark:text-slate-400 font-mono">{hrs.toFixed(1)}h</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
