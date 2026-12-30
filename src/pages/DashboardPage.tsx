import React from 'react';
import { WeeklySummarySection } from '../components/widgets/WeeklySummarySection';
import { StopwatchTimerWidget } from '../components/widgets/StopwatchTimerWidget';
import { DailyTasksWidget } from '../components/widgets/DailyTasksWidget';
import { StreakWidget } from '../components/widgets/StreakWidget';
import { SubjectVisualizerSection } from '../components/widgets/SubjectVisualizerSection';
import { ExamCountdownWidget } from '../components/widgets/ExamCountdownWidget';
import { useApp } from '../context/AppContext';
import { Zap, Sparkles, BookOpen, Compass, Quote, RefreshCw, ArrowRight } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user, currentQuote, refreshQuote, setActiveTab, settings } = useApp();
  const isAvengers = settings.theme === 'avengers';

  return (
    <div id="dashboard-page-container" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {isAvengers ? 'Stark Command Center' : `Welcome back, ${user?.name?.split(' ')[0] || 'Student'}`}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isAvengers
              ? 'Focus sessions, daily objectives, and progress tracking in one place.'
              : 'Track daily focus hours, plan tasks, and stay consistent.'}
          </p>
        </div>

        {/* Quick Shortcuts */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto shrink-0">
          <button
            onClick={() => setActiveTab('history')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors shrink-0 whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Calendar</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors shrink-0 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* Daily Quote */}
      <div
        id="motivational-quote-free-section"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1"
      >
        <div className="space-y-1 max-w-3xl">
          <p className="font-quote-italic text-lg sm:text-xl text-slate-800 dark:text-slate-100 leading-snug">
            &ldquo;{currentQuote.text}&rdquo;
          </p>
          {currentQuote.author && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentQuote.author}
            </p>
          )}
        </div>

        <button
          id="btn-refresh-quote-dashboard"
          onClick={refreshQuote}
          className="self-start sm:self-center flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors shrink-0 whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New quote</span>
        </button>
      </div>

      {/* Live Exam Countdown Section (JEE Mains 2028 & NSE 2027 Olympiads) */}
      <ExamCountdownWidget />

      {/* Main Workspace: Focus Timer + Daily Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5">
          <StopwatchTimerWidget />
        </div>

        <div className="lg:col-span-5 space-y-5">
          <DailyTasksWidget />
        </div>
      </div>

      {/* Weekly Summary & Streak */}
      <div className="space-y-5">
        <WeeklySummarySection />
        <StreakWidget />
      </div>

      {/* Subject Simulations Lab (always live) */}
      <SubjectVisualizerSection />
    </div>
  );
};
