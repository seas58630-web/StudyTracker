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
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Weekly Hours */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Weekly Hours
            </span>
            <Clock className="w-4 h-4 text-sky-500 shrink-0" />
          </div>

          <div className="flex items-baseline gap-1.5 mb-2.5">
            <span
              id="summary-total-weekly-hours"
              className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight font-mono tabular-nums"
            >
              {totalWeeklyHours}h
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              / {weeklyGoalHours}h
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isAvengers ? 'bg-cyan-500' : 'bg-sky-500'
              }`}
              style={{ width: `${weeklyPercentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono tabular-nums">
            <span className="flex items-center gap-1 text-sky-600 dark:text-sky-400">
              <TrendingUp className="w-3 h-3" /> {weeklyPercentage}%
            </span>
            <span>{weeklySessions.length} ses. ({totalWeeklyMinutes}m)</span>
          </div>
        </div>

        {/* Today's Focus */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Today&apos;s Focus
            </span>
            <Target className="w-4 h-4 text-emerald-500 shrink-0" />
          </div>

          <div className="flex items-baseline gap-1.5 mb-2.5">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight font-mono tabular-nums">
              {totalTodayHours}h
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              / {dailyGoalHours}h
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isAvengers ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${dailyPercentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono tabular-nums">
            <span className="text-emerald-600 dark:text-emerald-400 truncate">
              {dailyPercentage >= 100 ? 'Goal hit' : `${dailyPercentage}% goal`}
            </span>
            <span>{totalTodayMinutes}m</span>
          </div>
        </div>

        {/* Streak */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Streak
            </span>
            <Flame className="w-4 h-4 text-amber-500 shrink-0" />
          </div>

          <div className="flex items-baseline gap-1.5 mb-2.5">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight font-mono tabular-nums">
              {streak.currentStreak}d
            </span>
            <span className="text-xs text-amber-600 dark:text-amber-400 font-mono tabular-nums">
              {xpData.streakMultiplier}x XP
            </span>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
            {xpData.levelTitle}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums flex items-center justify-between">
            <span>{xpData.currentDailyXp} XP</span>
            <span>{streak.freezeDaysLeft} freeze</span>
          </div>
        </div>

        {/* Tasks Done */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              Tasks Done
            </span>
            <CheckCircle className="w-4 h-4 text-violet-500 shrink-0" />
          </div>

          <div className="flex items-baseline gap-1.5 mb-2.5">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight font-mono tabular-nums">
              {todayCompletedTasks}/{todayTotalTasks}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              today
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 bg-violet-500"
              style={{ width: `${todayTaskPercentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono tabular-nums">
            <span className="text-violet-600 dark:text-violet-400 truncate">
              {todayTaskPercentage === 100 && todayTotalTasks > 0 ? 'All done' : `${todayTaskPercentage}%`}
            </span>
            <span>
              {todayTotalTasks > todayCompletedTasks ? `${todayTotalTasks - todayCompletedTasks} left` : '0 left'}
            </span>
          </div>
        </div>
      </div>

      {/* Subject Distribution Breakdown */}
      {Object.keys(subjectHours).length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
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
