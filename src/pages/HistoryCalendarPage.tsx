import React, { useState } from 'react';
import { 
  CalendarDays, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  CheckCircle2, 
  Trash2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_CONFIGS, getTodayDateString } from '../data/initialData';
import { SubjectType } from '../types';
import { soundManager } from '../utils/soundManager';
import { DailyThoughtsWidget } from '../components/widgets/DailyThoughtsWidget';

export const HistoryCalendarPage: React.FC = () => {
  const { 
    tasks, 
    sessions, 
    addTask, 
    toggleTaskCompleted, 
    deleteTask, 
    deleteStudySession, 
    logStudySession,
    settings,
    triggerCelebration 
  } = useApp();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(getTodayDateString());
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [searchQuery] = useState<string>('');

  // Add Task Modal State for specific date
  const [showAddTaskModal, setShowAddTaskModal] = useState<boolean>(false);
  const [modalTaskTitle, setModalTaskTitle] = useState('');
  const [modalTaskSubject, setModalTaskSubject] = useState<SubjectType>('Physics');
  const [modalTaskMinutes, setModalTaskMinutes] = useState('45');

  // Manual Log Session State for specific date
  const [showManualLogModal, setShowManualLogModal] = useState<boolean>(false);
  const [logSubject, setLogSubject] = useState<SubjectType>('Physics');
  const [logMinutes, setLogMinutes] = useState('60');
  const [logNotes, setLogNotes] = useState('');

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    if (settings.soundEnabled) soundManager.playClick();
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    if (settings.soundEnabled) soundManager.playClick();
  };

  const handleTodayMonth = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDateStr(getTodayDateString());
    if (settings.soundEnabled) soundManager.playClick();
  };

  // Helper to format date string YYYY-MM-DD
  const formatCalendarDayString = (day: number): string => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  // Filtered tasks and sessions for the selected day
  const selectedDayTasks = tasks.filter((t) => {
    const matchesDate = t.dueDate === selectedDateStr;
    const matchesSubject = subjectFilter === 'All' || t.subject === subjectFilter;
    const matchesSearch = !searchQuery || t.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDate && matchesSubject && matchesSearch;
  });

  const selectedDaySessions = sessions.filter((s) => {
    const matchesDate = s.date === selectedDateStr;
    const matchesSubject = subjectFilter === 'All' || s.subject === subjectFilter;
    return matchesDate && matchesSubject;
  });

  const selectedDayTotalSeconds = selectedDaySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
  const selectedDayTotalHours = (selectedDayTotalSeconds / 3600).toFixed(1);

  // Submit new task on selected date
  const handleSaveModalTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTaskTitle.trim()) return;

    addTask({
      title: modalTaskTitle.trim(),
      subject: modalTaskSubject,
      completed: false,
      dueDate: selectedDateStr,
      priority: 'medium',
      estimatedMinutes: parseInt(modalTaskMinutes, 10) || 30,
    });

    setModalTaskTitle('');
    setShowAddTaskModal(false);
  };

  // Submit manual session log
  const handleSaveManualLog = (e: React.FormEvent) => {
    e.preventDefault();
    const duration = (parseInt(logMinutes, 10) || 30) * 60;
    logStudySession({
      subject: logSubject,
      durationSeconds: duration,
      date: selectedDateStr,
      notes: logNotes || `Study block logged on ${selectedDateStr}`,
      mode: 'timer',
    });
    setLogNotes('');
    setShowManualLogModal(false);
  };

  const isAvengers = settings.theme === 'avengers';

  return (
    <div id="history-tracking-calendar-page" className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/10 dark:bg-purple-950/40 text-purple-400 border border-purple-500/20">
              <CalendarDays className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              History Tracking & Interactive Calendar
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Visual roadmap of your scheduled tasks and logged study hours across days.
          </p>
        </div>

        {/* Global Filter & Quick Log */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            id="history-subject-filter-select"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
          >
            <option value="All">All Subjects</option>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Biology">Biology</option>
            <option value="Mathematics">Mathematics</option>
          </select>

          <button
            id="btn-manual-log-session"
            onClick={() => setShowManualLogModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Log Study Hours</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Calendar Grid (Left) + Selected Day Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Grid Container (7 Cols) */}
        <div className="bento-card lg:col-span-7 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs backdrop-blur-xs">
          {/* Calendar Month Navigation Header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {monthNames[month]} {year}
              </h2>
              <button
                onClick={handleTodayMonth}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
              >
                Today
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                id="cal-prev-month-btn"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                id="cal-next-month-btn"
                onClick={handleNextMonth}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs font-bold text-slate-400 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Day Tiles */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {/* Blank offset tiles for first day */}
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[70px] sm:min-h-[85px] rounded-xl bg-transparent" />
            ))}

            {/* Actual Days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNumber = i + 1;
              const dateStr = formatCalendarDayString(dayNumber);
              const isSelected = selectedDateStr === dateStr;
              const isToday = dateStr === getTodayDateString();

              // Calculate tasks and sessions for this day
              const dayTasks = tasks.filter((t) => t.dueDate === dateStr);
              const daySessions = sessions.filter((s) => s.date === dateStr);
              const dayTotalSecs = daySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
              const dayHours = (dayTotalSecs / 3600).toFixed(1);

              const completedDayTasks = dayTasks.filter((t) => t.completed).length;

              return (
                <button
                  key={dateStr}
                  id={`calendar-day-tile-${dateStr}`}
                  onClick={() => {
                    setSelectedDateStr(dateStr);
                    if (settings.soundEnabled) soundManager.playClick();
                  }}
                  className={`min-h-[52px] sm:min-h-[85px] p-1 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-all relative ${
                    isSelected
                      ? isAvengers
                        ? 'bg-red-950/70 border-cyan-400 shadow-md ring-2 ring-cyan-500/50'
                        : 'bg-purple-500/15 border-purple-500 shadow-md ring-2 ring-purple-500/30'
                      : isToday
                      ? 'bg-slate-100 dark:bg-slate-800/80 border-slate-400 dark:border-slate-600'
                      : 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200/80 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span 
                      className={`text-[11px] sm:text-xs font-bold font-mono ${
                        isToday 
                          ? 'px-1 sm:px-1.5 py-0.2 rounded-full bg-purple-600 text-white' 
                          : isSelected 
                          ? 'text-purple-400 font-bold' 
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {dayNumber}
                    </span>

                    {parseFloat(dayHours) > 0 && (
                      <span className="text-[9px] sm:text-[10px] font-mono font-semibold text-purple-400 bg-purple-500/10 px-1 rounded">
                        {dayHours}h
                      </span>
                    )}
                  </div>

                  {/* Mobile Task Dot Indicators (sm:hidden) */}
                  <div className="sm:hidden flex items-center justify-center gap-1 my-0.5">
                    {dayTasks.slice(0, 3).map((t) => {
                      const cfg = SUBJECT_CONFIGS[t.subject] || SUBJECT_CONFIGS.Physics;
                      return (
                        <span
                          key={t.id}
                          className={`w-1.5 h-1.5 rounded-full ${t.completed ? 'opacity-40' : ''}`}
                          style={{ backgroundColor: cfg.color }}
                        />
                      );
                    })}
                    {dayTasks.length > 3 && (
                      <span className="text-[8px] font-mono text-slate-400">+</span>
                    )}
                  </div>

                  {/* Desktop Task Indicators with Titles (hidden sm:block) */}
                  <div className="hidden sm:block space-y-1 my-1 w-full">
                    {dayTasks.slice(0, 2).map((t) => {
                      const cfg = SUBJECT_CONFIGS[t.subject] || SUBJECT_CONFIGS.Physics;
                      return (
                        <div
                          key={t.id}
                          className={`text-[9px] font-medium truncate px-1 rounded flex items-center gap-1 ${
                            t.completed ? 'line-through opacity-60 bg-slate-200 dark:bg-slate-800 text-slate-500' : `${cfg.badgeBg} ${cfg.badgeText}`
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: cfg.color }} />
                          <span className="truncate">{t.title}</span>
                        </div>
                      );
                    })}
                    {dayTasks.length > 2 && (
                      <div className="text-[8px] font-mono text-slate-400 pl-1">
                        +{dayTasks.length - 2} more
                      </div>
                    )}
                  </div>

                  {/* Bottom indicator status */}
                  <div className="hidden sm:flex items-center justify-between text-[9px] text-slate-400 font-mono w-full">
                    {dayTasks.length > 0 ? (
                      <span>{completedDayTasks}/{dayTasks.length} done</span>
                    ) : (
                      <span className="opacity-0">-</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Inspector Detail (Right Column - 5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bento-card rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-xs backdrop-blur-xs">
            {/* Header for Day */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Inspecting Date
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {new Date(selectedDateStr + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </h3>
              </div>

              <button
                id="btn-schedule-task-on-date"
                onClick={() => setShowAddTaskModal(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Plan Task</span>
              </button>
            </div>

            {/* Quick Summary of the day */}
            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="p-3 rounded-xl bg-purple-500/10 dark:bg-purple-950/40 border border-purple-500/20 text-center">
                <span className="text-xs text-purple-400 font-medium">Logged Focus</span>
                <div className="text-xl font-black text-purple-300 font-mono">
                  {selectedDayTotalHours} hrs
                </div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/20 text-center">
                <span className="text-xs text-emerald-400 font-medium">Tasks Scheduled</span>
                <div className="text-xl font-black text-emerald-300 font-mono">
                  {selectedDayTasks.filter((t) => t.completed).length} / {selectedDayTasks.length}
                </div>
              </div>
            </div>

            {/* Section 1: Tasks scheduled on this day */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
                  Scheduled Tasks ({selectedDayTasks.length})
                </h4>
              </div>

              {selectedDayTasks.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  No tasks assigned to this date yet. Click &quot;Plan Task&quot; above to organize your day.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedDayTasks.map((t) => {
                    const cfg = SUBJECT_CONFIGS[t.subject] || SUBJECT_CONFIGS.Physics;
                    return (
                      <div
                        key={t.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                          t.completed 
                            ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 opacity-70' 
                            : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={t.completed}
                            onChange={() => {
                              toggleTaskCompleted(t.id);
                              if (!t.completed) triggerCelebration();
                            }}
                            className="w-3.5 h-3.5 rounded text-purple-500 cursor-pointer"
                          />
                          <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded border ${cfg.badgeBg} ${cfg.badgeText} ${cfg.borderColor}`}>
                            {t.subject}
                          </span>
                          <span className={`font-medium truncate ${t.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                            {t.title}
                          </span>
                        </div>
                        <button
                          onClick={() => deleteTask(t.id)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section 2: Study Sessions Logged on this day */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-purple-400" />
                  Logged Study Blocks ({selectedDaySessions.length})
                </h4>
              </div>

              {selectedDaySessions.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  No study sessions recorded for this date.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedDaySessions.map((s) => {
                    const cfg = SUBJECT_CONFIGS[s.subject] || SUBJECT_CONFIGS.Physics;
                    const mins = Math.round(s.durationSeconds / 60);
                    return (
                      <div
                        key={s.id}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-semibold ${cfg.badgeBg} ${cfg.badgeText}`}>
                            {s.subject}
                          </span>
                          <div className="truncate">
                            <span className="font-bold text-slate-900 dark:text-white font-mono">{mins} mins</span>
                            {s.notes && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {s.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteStudySession(s.id)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Thoughts & Actions Journal (synced with selected calendar date) */}
      <DailyThoughtsWidget
        selectedDate={selectedDateStr}
        onSelectDate={(dateStr) => {
          setSelectedDateStr(dateStr);
          const [y, m] = dateStr.split('-').map(Number);
          if (y && m && (y !== year || m - 1 !== month)) {
            setCurrentDate(new Date(y, m - 1, 1));
          }
        }}
      />

      {/* Plan Task Modal */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Plan Task for {selectedDateStr}
            </h3>
            <form onSubmit={handleSaveModalTask} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Physics Formulas Revision"
                  value={modalTaskTitle}
                  onChange={(e) => setModalTaskTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Subject
                  </label>
                  <select
                    value={modalTaskSubject}
                    onChange={(e) => setModalTaskSubject(e.target.value as SubjectType)}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="Mathematics">Mathematics</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="240"
                    value={modalTaskMinutes}
                    onChange={(e) => setModalTaskMinutes(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTaskModal(false)}
                  className="flex-1 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Add to Calendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Study Hours Modal */}
      {showManualLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Log Past Study Session ({selectedDateStr})
            </h3>
            <form onSubmit={handleSaveManualLog} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Subject
                </label>
                <select
                  value={logSubject}
                  onChange={(e) => setLogSubject(e.target.value as SubjectType)}
                  className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="Mathematics">Mathematics</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Total Duration (minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  max="480"
                  step="5"
                  value={logMinutes}
                  onChange={(e) => setLogMinutes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Notes / Topic Covered
                </label>
                <input
                  type="text"
                  placeholder="e.g. Thermodynamics practice problems"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualLogModal(false)}
                  className="flex-1 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
