import React from 'react';
import { WeeklySummarySection } from '../components/widgets/WeeklySummarySection';
import { StopwatchTimerWidget } from '../components/widgets/StopwatchTimerWidget';
import { DailyTasksWidget } from '../components/widgets/DailyTasksWidget';
import { DailyThoughtsWidget } from '../components/widgets/DailyThoughtsWidget';
import { StreakWidget } from '../components/widgets/StreakWidget';
import { SubjectVisualizerSection } from '../components/widgets/SubjectVisualizerSection';
import { ExamCountdownWidget } from '../components/widgets/ExamCountdownWidget';
import { useApp } from '../context/AppContext';
import { Zap, Sparkles, BookOpen, Compass, Quote, RefreshCw, BookOpenCheck, ArrowRight } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user, currentQuote, refreshQuote, setActiveTab, settings } = useApp();
  const isAvengers = settings.theme === 'avengers';

  return (
    <div id="dashboard-page-container" className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isAvengers ? '⚡ Stark Command Center' : `Welcome back, ${user?.name?.split(' ')[0] || 'Student'}!`}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Live Session
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isAvengers 
              ? 'Arc reactor core ready. Assemble your study sessions and conquer target objectives.' 
              : 'Track daily study hours, execute subject tasks, and practice rigorous academic questions.'}
          </p>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none w-full sm:w-auto -mx-1 px-1 shrink-0">
          <button
            onClick={() => setActiveTab('questions')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-all shrink-0 min-h-[38px]"
          >
            <BookOpenCheck className="w-3.5 h-3.5 text-amber-300" />
            <span>Solve Questions</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors border border-slate-200/60 dark:border-slate-700/60 shrink-0 min-h-[38px]"
          >
            <Compass className="w-3.5 h-3.5 text-sky-500" />
            <span>Calendar</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors border border-slate-200/60 dark:border-slate-700/60 shrink-0 min-h-[38px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* Quotes in Free Background (no widget/card box) with high-contrast display serif typography */}
      <div 
        id="motivational-quote-free-section"
        className="relative my-2 sm:my-4 px-2 py-3 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6"
      >
        <div className="space-y-1.5 sm:space-y-2 max-w-4xl">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">
              <Sparkles className="w-3.5 h-3.5 text-purple-500" />
              Daily Inspiration
            </span>
          </div>
          <p className="font-quote-italic text-lg sm:text-2xl md:text-3xl text-slate-900 dark:text-slate-100 tracking-tight leading-snug drop-shadow-xs font-normal">
            &ldquo;{currentQuote.text}&rdquo;
          </p>
          {currentQuote.author && (
            <p className="text-xs sm:text-sm font-mono text-slate-600 dark:text-slate-400 flex items-center gap-2 pt-1">
              <span className="w-8 h-[1.5px] bg-purple-500/60 inline-block" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">{currentQuote.author}</span>
            </p>
          )}
        </div>

        <div className="shrink-0 flex items-center">
          <button
            id="btn-refresh-quote-dashboard"
            onClick={refreshQuote}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300 transition-all hover:bg-slate-200/50 dark:hover:bg-slate-800/60 border border-slate-300/40 dark:border-slate-700/40"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="font-semibold">Inspire Me</span>
          </button>
        </div>
      </div>

      {/* Live Exam Countdown Section (JEE Mains 2028 & NSE 2027 Olympiads with separate options) */}
      <ExamCountdownWidget />

      {/* Main Interactive Widget Grid: STUDY SESSION & DAILY ACTION ROADMAP at top */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (STUDY SESSION: Timer, Stopwatch & Scientific Simulations) */}
        <div className="lg:col-span-7 space-y-6">
          <StopwatchTimerWidget />
        </div>

        {/* Right Column (DAILY ACTION ROADMAP & DAILY THOUGHTS/ACTIONS) */}
        <div className="lg:col-span-5 space-y-6">
          <DailyTasksWidget />
          <DailyThoughtsWidget />
        </div>
      </div>

      {/* Summary Section - shifted below STUDY SESSION & DAILY ACTION ROADMAP */}
      {/* Contains WEEKLY STUDY HOURS, TODAY'S FOCUS, CONSISTENCY STREAK, and TASKS ACCOMPLISHED */}
      <div className="space-y-6">
        <WeeklySummarySection />
        
        {/* Consistency Streak Tracker Details */}
        <div className="grid grid-cols-1 gap-6">
          <StreakWidget />
        </div>
      </div>

      {/* Interactive Subject Simulations Lab */}
      <SubjectVisualizerSection />
    </div>
  );
};
