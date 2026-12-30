import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  NotebookPen,
  CheckSquare,
  Lightbulb,
  Pin,
  Trash2,
  Pencil,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  Target,
  Zap,
  Compass,
  Coffee,
  Activity,
  Plus,
  History
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DailyEntryType, DailyMoodType, DailyThoughtEntry, SubjectType } from '../../types';
import { SUBJECT_CONFIGS } from '../../data/initialData';
import { formatFriendlyISTDate, getDateOffset } from '../../utils/istDate';

type StreamFilterMode = 'all' | 'thought' | 'action';

interface MoodOption {
  id: DailyMoodType;
  label: string;
  icon: React.ElementType;
}

const MOOD_OPTIONS: MoodOption[] = [
  { id: 'focused', label: 'Locked In', icon: Target },
  { id: 'curious', label: 'Curious', icon: Compass },
  { id: 'breakthrough', label: 'Breakthrough', icon: Zap },
  { id: 'steady', label: 'Steady', icon: Activity },
  { id: 'tired', label: 'Low Energy', icon: Coffee },
];

interface ReflectionPrompt {
  id: string;
  label: string;
  starter: string;
  defaultType: DailyEntryType;
}

const REFLECTION_PROMPTS: ReflectionPrompt[] = [
  { id: 'takeaway', label: 'Key Takeaway', starter: 'Key takeaway: ', defaultType: 'thought' },
  { id: 'blocker', label: 'Blocker', starter: 'Clear blocker: ', defaultType: 'action' },
  { id: 'win', label: 'Win Today', starter: 'Today’s win: ', defaultType: 'thought' },
  { id: 'revise', label: 'Revision Note', starter: 'Revise next: ', defaultType: 'action' },
];

const SUBJECTS_LIST: SubjectType[] = ['Physics', 'Chemistry', 'Biology', 'Mathematics'];

const formatReadableDateIST = (dateStr: string): string => {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const dateObj = new Date(Date.UTC(year, month - 1, day));
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(dateObj);
  } catch {
    return dateStr;
  }
};

interface DailyThoughtsWidgetProps {
  selectedDate?: string;
  onSelectDate?: (dateStr: string) => void;
}

export const DailyThoughtsWidget: React.FC<DailyThoughtsWidgetProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  const {
    user,
    settings,
    todayDateIST,
    dailyLogs,
    setDailyMood,
    addDailyEntry,
    toggleDailyEntryCompleted,
    toggleDailyEntryPinned,
    updateDailyEntryContent,
    deleteDailyEntry,
    promoteDailyEntryToTask,
  } = useApp();

  const [internalDateIST, setInternalDateIST] = useState<string>(todayDateIST);
  const selectedDateIST = selectedDate || internalDateIST;
  const setSelectedDateIST = (dateStr: string) => {
    if (onSelectDate) {
      onSelectDate(dateStr);
    } else {
      setInternalDateIST(dateStr);
    }
  };

  const [composerType, setComposerType] = useState<DailyEntryType>('thought');
  const [composerText, setComposerText] = useState<string>('');
  const [activePromptTag, setActivePromptTag] = useState<string | undefined>(undefined);
  const [filterMode, setFilterMode] = useState<StreamFilterMode>('all');
  const [showArchiveList, setShowArchiveList] = useState<boolean>(false);

  // Per-row inline UI state
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>('');
  const [promotingEntryId, setPromotingEntryId] = useState<string | null>(null);

  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const isAvengers = settings.theme === 'avengers';

  // Keep selected date synced to today when IST midnight rolls over if user was viewing today
  const prevTodayRef = useRef<string>(todayDateIST);
  useEffect(() => {
    if (prevTodayRef.current !== todayDateIST) {
      if (selectedDateIST === prevTodayRef.current) {
        setSelectedDateIST(todayDateIST);
      }
      prevTodayRef.current = todayDateIST;
    }
  }, [todayDateIST, selectedDateIST]);

  const currentDayLog = dailyLogs[selectedDateIST] || {
    date: selectedDateIST,
    mood: undefined,
    entries: [],
  };

  const isViewingToday = selectedDateIST === todayDateIST;
  const isAtOrAfterToday = selectedDateIST >= todayDateIST;

  // Sorted archive dates with entries or mood logs
  const loggedArchiveDates = useMemo(() => {
    return Object.values(dailyLogs)
      .filter((day) => day.entries.length > 0 || Boolean(day.mood))
      .map((day) => day.date)
      .sort((a, b) => (a < b ? 1 : -1));
  }, [dailyLogs]);

  // Filtered + Pinned-first stream
  const visibleEntries = useMemo(() => {
    const filtered = currentDayLog.entries.filter((entry) => {
      if (filterMode === 'all') return true;
      return entry.type === filterMode;
    });

    return [...filtered].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return a.createdAtISO < b.createdAtISO ? 1 : -1;
    });
  }, [currentDayLog.entries, filterMode]);

  const totalEntriesCount = currentDayLog.entries.length;
  const thoughtsCount = currentDayLog.entries.filter((e) => e.type === 'thought').length;
  const actionsCount = currentDayLog.entries.filter((e) => e.type === 'action').length;
  const completedActionsCount = currentDayLog.entries.filter((e) => e.type === 'action' && e.completed).length;
  const pinnedCount = currentDayLog.entries.filter((e) => e.pinned).length;

  const handleComposerSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!composerText.trim()) return;

    addDailyEntry(selectedDateIST, {
      type: composerType,
      content: composerText,
      promptTag: activePromptTag,
    });

    setComposerText('');
    setActivePromptTag(undefined);
  };

  const handleApplyPrompt = (prompt: ReflectionPrompt) => {
    setComposerType(prompt.defaultType);
    setActivePromptTag(prompt.label);
    setComposerText((prev) => {
      const cleaned = prev.trim();
      if (!cleaned) return prompt.starter;
      return cleaned;
    });
    setTimeout(() => {
      composerRef.current?.focus();
    }, 10);
  };

  const handleStartEditing = (entry: DailyThoughtEntry) => {
    setPromotingEntryId(null);
    setEditingEntryId(entry.id);
    setEditingText(entry.content);
  };

  const handleSaveEdit = (entryId: string) => {
    if (editingText.trim()) {
      updateDailyEntryContent(selectedDateIST, entryId, editingText);
    }
    setEditingEntryId(null);
    setEditingText('');
  };

  const handlePromoteToRoadmap = async (entryId: string, subject: SubjectType) => {
    await promoteDailyEntryToTask(selectedDateIST, entryId, subject);
    setPromotingEntryId(null);
  };

  const handleStepDay = (offset: number) => {
    const nextDate = getDateOffset(offset, selectedDateIST);
    if (offset > 0 && nextDate > todayDateIST) return;
    setSelectedDateIST(nextDate);
    setEditingEntryId(null);
    setPromotingEntryId(null);
    setShowArchiveList(false);
  };

  return (
    <section
      id="daily-thoughts-actions-widget"
      aria-label="Daily Thoughts and Actions"
      className="bento-card rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 shadow-xs backdrop-blur-xs"
    >
      {/* Header & IST Archive Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`p-2 rounded-xl border shrink-0 ${
              isAvengers
                ? 'bg-cyan-500/10 dark:bg-cyan-950/40 text-cyan-500 border-cyan-500/20'
                : 'bg-sky-500/10 dark:bg-sky-950/40 text-sky-500 border-sky-500/20'
            }`}
          >
            <NotebookPen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Daily Thoughts &amp; Actions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5 font-mono tabular-nums">
              <span>{formatFriendlyISTDate(selectedDateIST, todayDateIST)}</span>
              <span aria-hidden="true">·</span>
              <span>{formatReadableDateIST(selectedDateIST)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {totalEntriesCount} {totalEntriesCount === 1 ? 'entry' : 'entries'}
              </span>
              {pinnedCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{pinnedCount} pinned</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Date Stepper & Archive Jump */}
        <div className="relative flex items-center gap-1 self-start shrink-0">
          <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70">
            <button
              type="button"
              id="btn-thoughts-prev-day"
              onClick={() => handleStepDay(-1)}
              title="Previous IST day"
              aria-label="Previous day"
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              id="btn-thoughts-today"
              onClick={() => {
                setSelectedDateIST(todayDateIST);
                setShowArchiveList(false);
              }}
              disabled={isViewingToday}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isViewingToday
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs cursor-default'
                  : 'text-sky-600 dark:text-sky-400 hover:bg-white dark:hover:bg-slate-900'
              }`}
            >
              Today
            </button>

            <button
              type="button"
              id="btn-thoughts-next-day"
              onClick={() => handleStepDay(1)}
              disabled={isAtOrAfterToday}
              title="Next IST day"
              aria-label="Next day"
              className={`p-1.5 rounded-lg transition-colors ${
                isAtOrAfterToday
                  ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            id="btn-thoughts-archive-menu"
            onClick={() => setShowArchiveList((prev) => !prev)}
            title="Browse days with entries"
            aria-label="Browse previous logged days"
            aria-expanded={showArchiveList}
            className={`p-2 rounded-xl border transition-colors ${
              showArchiveList
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200/70 dark:border-slate-700/70 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
          </button>

          {showArchiveList && (
            <div className="absolute right-0 top-full mt-2 w-60 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-30 py-2">
              <div className="px-3 pb-1.5 mb-1 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Logged Days</span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {loggedArchiveDates.length}
                </span>
              </div>
              {loggedArchiveDates.length === 0 ? (
                <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                  No archived journal days yet.
                </p>
              ) : (
                <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
                  {loggedArchiveDates.map((dateStr) => {
                    const dayObj = dailyLogs[dateStr];
                    const isActive = dateStr === selectedDateIST;
                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => {
                          setSelectedDateIST(dateStr);
                          setShowArchiveList(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                          isActive
                            ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="truncate">
                          {formatFriendlyISTDate(dateStr, todayDateIST)} · {formatReadableDateIST(dateStr)}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0 ml-2">
                          {dayObj.entries.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Daily Mood / Focus Selector */}
      <div className="mb-4 pb-4 border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Daily Focus Check-In
          </span>
          {currentDayLog.mood && (
            <button
              type="button"
              onClick={() => setDailyMood(selectedDateIST, undefined)}
              className="text-[11px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {MOOD_OPTIONS.map((moodOpt) => {
            const Icon = moodOpt.icon;
            const isSelected = currentDayLog.mood === moodOpt.id;
            return (
              <button
                key={moodOpt.id}
                type="button"
                id={`btn-daily-mood-${moodOpt.id}`}
                aria-pressed={isSelected}
                onClick={() => setDailyMood(selectedDateIST, isSelected ? undefined : moodOpt.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isSelected
                    ? isAvengers
                      ? 'bg-red-600 text-white border-red-500 shadow-2xs'
                      : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-2xs'
                    : 'bg-slate-50 dark:bg-slate-950/50 text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{moodOpt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Reflection Prompts + Unified Composer */}
      <form onSubmit={handleComposerSubmit} className="mb-5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Thought vs Action Mode Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs">
            <button
              type="button"
              id="btn-composer-mode-thought"
              onClick={() => setComposerType('thought')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                composerType === 'thought'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>Thought</span>
            </button>
            <button
              type="button"
              id="btn-composer-mode-action"
              onClick={() => setComposerType('action')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                composerType === 'action'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
              <span>Action</span>
            </button>
          </div>

          {activePromptTag && (
            <span className="text-[11px] font-mono text-sky-600 dark:text-sky-400 flex items-center gap-1">
              <span>Prompt: {activePromptTag}</span>
              <button
                type="button"
                onClick={() => setActivePromptTag(undefined)}
                aria-label="Clear active prompt label"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>

        {/* Textarea Input */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 focus-within:border-sky-500/60 dark:focus-within:border-sky-400/60 transition-colors p-3">
          <textarea
            ref={composerRef}
            id="input-daily-thought-action"
            rows={2}
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleComposerSubmit();
              }
            }}
            placeholder={
              composerType === 'thought'
                ? 'Jot down a study insight, concept gap, or daily reflection...'
                : 'Add a quick checkable action for today...'
            }
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none focus:outline-none leading-relaxed"
          />

          <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            {/* Quick Timestamped Reflection Prompt Starters */}
            <div className="flex flex-wrap items-center gap-1">
              {REFLECTION_PROMPTS.map((prompt) => (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => handleApplyPrompt(prompt)}
                  className="px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  + {prompt.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              id="btn-save-daily-entry"
              disabled={!composerText.trim()}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                composerText.trim()
                  ? isAvengers
                    ? 'bg-red-600 hover:bg-red-500 text-white shadow-xs'
                    : 'bg-sky-600 hover:bg-sky-500 text-white shadow-xs'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save {composerType === 'thought' ? 'Thought' : 'Action'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Stream Filter Tabs */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-xs w-full">
          <button
            type="button"
            id="tab-stream-all"
            onClick={() => setFilterMode('all')}
            className={`flex-1 py-1.5 px-2.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
              filterMode === 'all'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All <span className="font-mono tabular-nums text-[11px] opacity-75">({totalEntriesCount})</span>
          </button>
          <button
            type="button"
            id="tab-stream-thoughts"
            onClick={() => setFilterMode('thought')}
            className={`flex-1 py-1.5 px-2.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
              filterMode === 'thought'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Thoughts <span className="font-mono tabular-nums text-[11px] opacity-75">({thoughtsCount})</span>
          </button>
          <button
            type="button"
            id="tab-stream-actions"
            onClick={() => setFilterMode('action')}
            className={`flex-1 py-1.5 px-2.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
              filterMode === 'action'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Actions{' '}
            <span className="font-mono tabular-nums text-[11px] opacity-75">
              ({completedActionsCount}/{actionsCount})
            </span>
          </button>
        </div>
      </div>

      {/* Unified Chronological & Pinned Stream */}
      {visibleEntries.length === 0 ? (
        <div className="py-8 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
          <Sparkles className="w-5 h-5 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {isViewingToday
              ? filterMode === 'all'
                ? 'No thoughts or quick actions logged today'
                : `No ${filterMode}s captured yet today`
              : `Nothing logged for ${formatReadableDateIST(selectedDateIST)}`}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            {isViewingToday
              ? 'Use the composer above or pick a reflection prompt to record insights as you study.'
              : 'Use the date switcher above to jump back to Today or browse another logged day.'}
          </p>
          {!isViewingToday && (
            <button
              type="button"
              onClick={() => setSelectedDateIST(todayDateIST)}
              className="mt-3 px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold transition-colors"
            >
              Return to Today
            </button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/80 max-h-[380px] overflow-y-auto pr-0.5">
          {visibleEntries.map((entry) => {
            const isEditing = editingEntryId === entry.id;
            const isPromoting = promotingEntryId === entry.id;
            const isAction = entry.type === 'action';
            const isDone = Boolean(isAction && entry.completed);

            return (
              <li
                key={entry.id}
                className={`py-3 transition-colors ${
                  entry.pinned ? 'bg-amber-500/[0.04] dark:bg-amber-400/[0.04] -mx-2 px-2 rounded-lg' : ''
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {/* Left Indicator / Action Checkbox */}
                  {isAction ? (
                    <button
                      type="button"
                      onClick={() => toggleDailyEntryCompleted(selectedDateIST, entry.id)}
                      aria-label={isDone ? 'Mark action incomplete' : 'Mark action complete'}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        isDone
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <div
                      className="mt-1 w-5 h-5 flex items-center justify-center shrink-0 text-amber-500/90"
                      aria-hidden="true"
                    >
                      <Lightbulb className="w-4 h-4" />
                    </div>
                  )}

                  {/* Entry Main Content & Unboxed Metadata */}
                  <div className="flex-1 min-w-0">
                    {/* Clean Unboxed Metadata Line (Zero-Pill Rule) */}
                    <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums mb-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {isAction ? 'Action' : 'Thought'}
                      </span>
                      {entry.promptTag && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{entry.promptTag}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{entry.timeLabelIST} IST</span>
                      {entry.pinned && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-600 dark:text-amber-400 font-semibold">Pinned</span>
                        </>
                      )}
                      {entry.convertedTaskId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            In Roadmap ({entry.convertedSubject || 'Task'})
                          </span>
                        </>
                      )}
                    </div>

                    {/* Content or Inline Edit Box */}
                    {isEditing ? (
                      <div className="space-y-2 mt-1">
                        <textarea
                          rows={2}
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSaveEdit(entry.id);
                            } else if (e.key === 'Escape') {
                              setEditingEntryId(null);
                            }
                          }}
                          autoFocus
                          className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-sky-500/60 px-2.5 py-1.5 text-sm text-slate-900 dark:text-white focus:outline-none resize-none"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(entry.id)}
                            className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingEntryId(null)}
                            className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p
                        className={`text-sm leading-relaxed whitespace-pre-wrap break-words ${
                          isDone
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {entry.content}
                      </p>
                    )}

                    {/* Inline Subject Picker for "Promote to Roadmap" */}
                    {isPromoting && !entry.convertedTaskId && (
                      <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Pick Roadmap subject for Today:
                          </span>
                          <button
                            type="button"
                            onClick={() => setPromotingEntryId(null)}
                            aria-label="Cancel promote to roadmap"
                            className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {SUBJECTS_LIST.map((subj) => {
                            const cfg = SUBJECT_CONFIGS[subj];
                            const isFav = user?.favoriteSubject === subj;
                            return (
                              <button
                                key={subj}
                                type="button"
                                onClick={() => handlePromoteToRoadmap(entry.id, subj)}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-500 text-slate-800 dark:text-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                              >
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{ backgroundColor: cfg.color }}
                                />
                                <span>{subj}</span>
                                {isFav && <span className="text-[10px] text-slate-400 font-mono">★</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Row Controls Bar */}
                    {!isEditing && (
                      <div className="flex items-center gap-3 mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <button
                          type="button"
                          onClick={() => toggleDailyEntryPinned(selectedDateIST, entry.id)}
                          title={entry.pinned ? 'Unpin entry' : 'Pin to top'}
                          className={`inline-flex items-center gap-1 transition-colors ${
                            entry.pinned
                              ? 'text-amber-600 dark:text-amber-400 font-semibold'
                              : 'hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          <span>{entry.pinned ? 'Unpin' : 'Pin'}</span>
                        </button>

                        {!entry.convertedTaskId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEntryId(null);
                              setPromotingEntryId(isPromoting ? null : entry.id);
                            }}
                            title="Convert into a subject task in Daily Action Roadmap"
                            className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                          >
                            <ArrowUpRight className="w-3 h-3" />
                            <span>Move to Roadmap</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleStartEditing(entry)}
                          title="Edit entry"
                          className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteDailyEntry(selectedDateIST, entry.id)}
                          title="Delete entry"
                          className="inline-flex items-center gap-1 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ml-auto"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
