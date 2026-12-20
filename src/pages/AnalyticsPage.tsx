import React, { useState } from 'react';
import { 
  BarChart3, 
  Download, 
  BookOpen
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_CONFIGS, getDateOffset } from '../data/initialData';
import { SubjectType } from '../types';

export const AnalyticsPage: React.FC = () => {
  const { sessions, user, settings } = useApp();
  const [timeRange, setTimeRange] = useState<'7d' | '14d' | '30d'>('7d');

  const rangeDays = timeRange === '7d' ? 7 : timeRange === '14d' ? 14 : 30;
  const dateList = Array.from({ length: rangeDays }, (_, i) => getDateOffset(- (rangeDays - 1 - i)));

  // Filter sessions within time range
  const filteredSessions = sessions.filter((s) => dateList.includes(s.date));
  const totalSeconds = filteredSessions.reduce((acc, s) => acc + s.durationSeconds, 0);
  const totalHours = (totalSeconds / 3600).toFixed(1);
  const avgDailyHours = (parseFloat(totalHours) / rangeDays).toFixed(1);

  // Subject breakdown calculation
  const subjectHoursMap: Record<string, number> = {};
  filteredSessions.forEach((s) => {
    subjectHoursMap[s.subject] = (subjectHoursMap[s.subject] || 0) + s.durationSeconds / 3600;
  });

  const subjectEntries = Object.entries(subjectHoursMap).sort((a, b) => b[1] - a[1]);

  // Daily hours map for bar chart
  const dailyHoursMap: Record<string, number> = {};
  dateList.forEach((d) => { dailyHoursMap[d] = 0; });
  filteredSessions.forEach((s) => {
    if (dailyHoursMap[s.date] !== undefined) {
      dailyHoursMap[s.date] += s.durationSeconds / 3600;
    }
  });

  const maxDailyHour = Math.max(5, ...Object.values(dailyHoursMap));

  // Hourly time of day distribution
  const timeOfDayBuckets = {
    'Morning (6am - 12pm)': 0,
    'Afternoon (12pm - 5pm)': 0,
    'Evening (5pm - 9pm)': 0,
    'Night (9pm - 2am)': 0,
  };

  filteredSessions.forEach((s) => {
    const hour = new Date(s.timestamp || Date.now()).getHours();
    const hrs = s.durationSeconds / 3600;
    if (hour >= 6 && hour < 12) timeOfDayBuckets['Morning (6am - 12pm)'] += hrs;
    else if (hour >= 12 && hour < 17) timeOfDayBuckets['Afternoon (12pm - 5pm)'] += hrs;
    else if (hour >= 17 && hour < 21) timeOfDayBuckets['Evening (5pm - 9pm)'] += hrs;
    else timeOfDayBuckets['Night (9pm - 2am)'] += hrs;
  });

  // Export CSV summary report
  const handleExportCSV = () => {
    const headers = ['Session ID', 'Subject', 'Date', 'Duration (Minutes)', 'Mode', 'Notes'];
    const rows = filteredSessions.map((s) => [
      s.id,
      s.subject,
      s.date,
      Math.round(s.durationSeconds / 60),
      s.mode,
      `"${(s.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `studytracker-report-${timeRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAvengers = settings.theme === 'avengers';

  return (
    <div id="analytics-reports-page" className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-violet-500/10 dark:bg-violet-950/40 text-violet-500 border border-violet-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Detailed Analytics & Reports
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Quantify your study metrics, subject mastery, and productivity trends.
          </p>
        </div>

        {/* Time range toggle & CSV export */}
        <div className="flex items-center gap-2">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(['7d', '14d', '30d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                  timeRange === range
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Last {range}
              </button>
            ))}
          </div>

          <button
            id="btn-export-csv-report"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors border border-slate-200/60 dark:border-slate-700"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Top 4 Performance Metric Bento Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bento-card p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-xs backdrop-blur-xs">
          <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate block">
            Total Focus Time
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 font-mono">
            {totalHours}h
          </div>
          <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono mt-1 block truncate">
            {filteredSessions.length} sessions
          </span>
        </div>

        <div className="bento-card p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-xs backdrop-blur-xs">
          <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate block">
            Daily Average
          </span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
            {avgDailyHours}h
          </div>
          <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono mt-1 block truncate">
            Target: {user?.targetDailyHours || 4}h/day
          </span>
        </div>

        <div className="bento-card p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-xs backdrop-blur-xs">
          <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate block">
            Top Subject
          </span>
          <div className="text-xl sm:text-2xl font-bold text-sky-600 dark:text-sky-400 mt-1 truncate">
            {subjectEntries[0]?.[0] || 'Physics'}
          </div>
          <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono mt-1 block truncate">
            {subjectEntries[0]?.[1]?.toFixed(1) || 0} hrs
          </span>
        </div>

        <div className="bento-card p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-xs backdrop-blur-xs">
          <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate block">
            Avg Session
          </span>
          <div className="text-2xl sm:text-3xl font-black text-violet-600 dark:text-violet-400 mt-1 font-mono">
            {filteredSessions.length > 0 ? Math.round(totalSeconds / filteredSessions.length / 60) : 0}m
          </div>
          <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono mt-1 block truncate">
            Deep work interval
          </span>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Study Trend Bar Chart (7 Cols) */}
        <div className="bento-card lg:col-span-7 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-6 shadow-xs backdrop-blur-xs">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Daily Study Distribution Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hours studied per day over the last {rangeDays} days
              </p>
            </div>
          </div>

          {/* Bar Chart Visualization with smooth horizontal scrolling */}
          <div className="overflow-x-auto pb-2 scrollbar-thin -mx-1 px-1">
            <div className="h-52 sm:h-56 min-w-[320px] sm:min-w-0 flex items-end gap-1.5 sm:gap-2 pt-6 pb-2 border-b border-slate-200 dark:border-slate-800">
              {dateList.map((dateStr) => {
                const hrs = dailyHoursMap[dateStr] || 0;
                const heightPct = Math.max(4, (hrs / maxDailyHour) * 100);
                const dayNum = dateStr.split('-')[2];
                const isToday = dateStr === getDateOffset(0);

                return (
                  <div key={dateStr} className="flex-1 flex flex-col items-center h-full justify-end group min-w-[14px]">
                    <div className="text-[9px] sm:text-[10px] font-mono text-slate-400 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {hrs.toFixed(1)}h
                    </div>
                    <div
                      className={`w-full max-w-[28px] rounded-t-lg transition-all duration-500 group-hover:brightness-110 ${
                        isToday
                          ? isAvengers
                            ? 'bg-gradient-to-t from-red-600 to-cyan-400 shadow-md'
                            : 'bg-gradient-to-t from-emerald-500 to-sky-400 shadow-md'
                          : hrs > 0
                          ? 'bg-slate-700 dark:bg-slate-600'
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[9px] sm:text-[10px] font-mono text-slate-400 mt-2">
                      {dayNum}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Subject Share & Time of Day (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Subject Distribution */}
          <div className="bento-card rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs backdrop-blur-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Subject Mastery Allocation
            </h3>
            
            <div className="space-y-3">
              {subjectEntries.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  <BookOpen className="w-6 h-6 mx-auto mb-2 opacity-40" />
                  <p>No study sessions recorded yet.</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    Start a focus timer or use quick log to see subject distribution.
                  </p>
                </div>
              ) : (
                subjectEntries.map(([subject, hrs]) => {
                  const cfg = SUBJECT_CONFIGS[subject as SubjectType] || SUBJECT_CONFIGS.Physics;
                  const pct = totalHours !== '0.0' ? Math.round((hrs / parseFloat(totalHours)) * 100) : 0;
                  return (
                    <div key={subject} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cfg.color }} />
                          <span className="text-slate-800 dark:text-slate-200">{subject}</span>
                        </div>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          {hrs.toFixed(1)} hrs ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: cfg.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Time of Day Heatmap */}
          <div className="bento-card rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs backdrop-blur-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              Optimal Focus Time Windows
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(timeOfDayBuckets).map(([bucket, hrs]) => (
                <div key={bucket} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block truncate">
                    {bucket}
                  </span>
                  <span className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-1 block">
                    {hrs.toFixed(1)} hrs
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
