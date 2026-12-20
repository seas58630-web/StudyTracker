import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Trash2, 
  Clock, 
  ListFilter, 
  Sparkles, 
  Flame,
  Calendar,
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SubjectType, PriorityType } from '../../types';
import { SUBJECT_CONFIGS } from '../../data/initialData';
import { 
  formatFriendlyISTDate, 
  getTodayISTLongFormat,
  isTodayIST, 
  isPastIST,
  getDateOffset
} from '../../utils/istDate';
import { soundManager } from '../../utils/soundManager';

type TimeViewMode = 'today' | 'pending';

export const DailyTasksWidget: React.FC = () => {
  const { 
    tasks, 
    todayDateIST,
    addTask, 
    toggleTaskCompleted, 
    deleteTask,
    updateTask,
    rolloverIncompleteTasksToToday,
    clearCompletedTasks,
    settings,
    triggerCelebration 
  } = useApp();

  const [timeHorizon, setTimeHorizon] = useState<TimeViewMode>('today');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('All');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState<SubjectType>('Physics');
  const [newTaskPriority, setNewTaskPriority] = useState<PriorityType>('medium');
  const [newTaskMinutes, setNewTaskMinutes] = useState('30');
  const [newTaskDueDate, setNewTaskDueDate] = useState(todayDateIST);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [isRollingOver, setIsRollingOver] = useState(false);

  // Strictly 4 subjects (without brackets)
  const subjectFilterList: string[] = ['All', 'Physics', 'Chemistry', 'Biology', 'Mathematics'];
  const subjectsList: SubjectType[] = ['Physics', 'Chemistry', 'Biology', 'Mathematics'];

  // Count overdue incomplete tasks from past IST days
  const overdueIncompleteTasks = tasks.filter(
    (t) => !t.completed && isPastIST(t.dueDate, todayDateIST)
  );

  // Filter tasks based on view mode (Today vs Pending) and Subject
  const filteredTasks = tasks.filter((task) => {
    // Subject filter
    if (selectedSubjectFilter !== 'All' && task.subject !== selectedSubjectFilter) {
      return false;
    }

    // Time horizon filter
    if (timeHorizon === 'today') {
      // In Today's plan: Show tasks scheduled for today, or overdue incomplete tasks that need attention today
      return isTodayIST(task.dueDate, todayDateIST) || (!task.completed && isPastIST(task.dueDate, todayDateIST));
    }
    if (timeHorizon === 'pending') {
      return !task.completed;
    }
    return true;
  });

  // Calculate daily completion stats specifically for Today's roadmap
  const todayRoadmapTasks = tasks.filter(
    (t) => isTodayIST(t.dueDate, todayDateIST) || (!t.completed && isPastIST(t.dueDate, todayDateIST))
  );
  const todayTotalCount = todayRoadmapTasks.length;
  const todayCompletedCount = todayRoadmapTasks.filter((t) => t.completed).length;
  const todayPercentage = todayTotalCount === 0 ? 0 : Math.round((todayCompletedCount / todayTotalCount) * 100);

  // Display percentage based on current view
  const activeViewTotal = filteredTasks.length;
  const activeViewCompleted = filteredTasks.filter((t) => t.completed).length;
  const displayPercentage = timeHorizon === 'today' 
    ? todayPercentage 
    : (activeViewTotal === 0 ? 0 : Math.round((activeViewCompleted / activeViewTotal) * 100));

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    addTask({
      title: newTaskTitle.trim(),
      subject: newTaskSubject,
      completed: false,
      dueDate: newTaskDueDate || todayDateIST,
      priority: newTaskPriority,
      estimatedMinutes: parseInt(newTaskMinutes, 10) || 30,
    });

    setNewTaskTitle('');
    setIsAddingTask(false);
    if (settings.soundEnabled) soundManager.playClick();
  };

  const handleManualRollover = async () => {
    setIsRollingOver(true);
    const count = await rolloverIncompleteTasksToToday();
    setIsRollingOver(false);
  };

  const isAvengers = settings.theme === 'avengers';

  return (
    <div 
      id="daily-tasks-widget-card"
      className="bento-card floating-widget rounded-2xl sm:rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 p-5 sm:p-7 backdrop-blur-xl"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-500 border border-emerald-500/20">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Daily Action Roadmap
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3 h-3 text-slate-400" />
              <span>{getTodayISTLongFormat()}</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {todayCompletedCount} of {todayTotalCount} done today
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {tasks.some((t) => t.completed) && (
            <button
              id="btn-clear-completed-tasks"
              onClick={clearCompletedTasks}
              title="Clear completed tasks"
              className="px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span className="hidden sm:inline">Clean</span>
            </button>
          )}

          <button
            id="btn-open-add-task"
            onClick={() => {
              setNewTaskDueDate(todayDateIST);
              setIsAddingTask(!isAddingTask);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-all ${
              isAvengers 
                ? 'bg-red-600 hover:bg-red-500 text-white' 
                : 'bg-emerald-500 hover:bg-emerald-600 text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAddingTask ? 'Cancel' : 'Add Subject Task'}</span>
          </button>
        </div>
      </div>

      {/* Dynamic Real-Time Percentage Slider & Progress Visualizer */}
      <div className="mb-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{timeHorizon === 'today' ? "Today's Task Completion" : 'Current View Completion'}</span>
          </span>
          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
            {displayPercentage}%
          </span>
        </div>

        {/* Interactive Dynamic Slider Bar */}
        <div className="relative w-full">
          <input
            id="task-completion-percentage-slider"
            type="range"
            min="0"
            max="100"
            value={displayPercentage}
            readOnly
            aria-label="Daily tasks completion percentage"
            className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-default accent-emerald-500 pointer-events-none"
          />
          {/* Glowing Animated fill */}
          <div 
            className={`absolute top-0 left-0 h-2.5 rounded-lg transition-all duration-500 pointer-events-none ${
              isAvengers 
                ? 'bg-gradient-to-r from-red-600 via-amber-500 to-cyan-400' 
                : 'bg-gradient-to-r from-emerald-500 to-sky-400'
            }`}
            style={{ width: `${displayPercentage}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-mono">
          <span>0%</span>
          <span>{displayPercentage === 100 ? '🎉 All tasks accomplished today!' : `${todayTotalCount - todayCompletedCount} tasks pending today`}</span>
          <span>100%</span>
        </div>
      </div>

      {/* Overdue Rollover Prompt Banner (If uncompleted tasks exist from previous IST days) */}
      {overdueIncompleteTasks.length > 0 && (
        <div className="mb-4 p-3 rounded-xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-in fade-in">
          <div className="flex items-start sm:items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>{overdueIncompleteTasks.length} pending task{overdueIncompleteTasks.length > 1 ? 's' : ''}</strong> from previous days carried forward.
            </span>
          </div>
          <button
            id="btn-rollover-tasks-today"
            onClick={handleManualRollover}
            disabled={isRollingOver}
            className="px-3 py-1 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-2xs transition-all flex items-center justify-center gap-1.5 self-start sm:self-auto shrink-0"
          >
            <RotateCcw className={`w-3 h-3 ${isRollingOver ? 'animate-spin' : ''}`} />
            <span>Roll Over to Today</span>
          </button>
        </div>
      )}

      {/* View Horizon & Subject Filter Tabs */}
      <div className="space-y-2 mb-4">
        {/* Horizon Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-xs">
          <button
            id="tab-horizon-today"
            onClick={() => setTimeHorizon('today')}
            className={`flex-1 py-1.5 px-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 ${
              timeHorizon === 'today'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-500" />
            <span>Today's Plan</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 font-mono">
              {todayRoadmapTasks.length}
            </span>
          </button>

          <button
            id="tab-horizon-pending"
            onClick={() => setTimeHorizon('pending')}
            className={`flex-1 py-1.5 px-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 ${
              timeHorizon === 'pending'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Pending</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 font-mono">
              {tasks.filter((t) => !t.completed).length}
            </span>
          </button>
        </div>

        {/* Subject Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          <div className="flex items-center gap-1 text-slate-400 text-xs mr-1">
            <ListFilter className="w-3 h-3" />
            <span className="text-[10px] font-medium hidden sm:inline">Subject:</span>
          </div>
          {subjectFilterList.map((subj) => {
            const isSelected = selectedSubjectFilter === subj;
            return (
              <button
                key={subj}
                id={`filter-subject-${subj.toLowerCase().replace(' ', '-')}-btn`}
                onClick={() => setSelectedSubjectFilter(subj)}
                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? isAvengers
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-xs'
                      : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {subj}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add New Task Form Modal / Collapse */}
      {isAddingTask && (
        <form onSubmit={handleCreateTask} className="mb-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-emerald-500/30 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Create Task for Daily Roadmap
            </h4>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
              📅 {formatFriendlyISTDate(newTaskDueDate, todayDateIST)}
            </span>
          </div>

          <div>
            <input
              id="new-task-title-input"
              type="text"
              required
              placeholder="What do you plan to study or solve today?"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {/* Subject Label Selector */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Subject
              </label>
              <select
                id="new-task-subject-select"
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value as SubjectType)}
                className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                {subjectsList.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Target Due Date */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Target Date
              </label>
              <input
                id="new-task-due-date-input"
                type="date"
                value={newTaskDueDate}
                onChange={(e) => setNewTaskDueDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            {/* Estimated Duration */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Duration (mins)
              </label>
              <input
                id="new-task-minutes-input"
                type="number"
                min="5"
                max="240"
                step="5"
                value={newTaskMinutes}
                onChange={(e) => setNewTaskMinutes(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Priority
              </label>
              <select
                id="new-task-priority-select"
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value as PriorityType)}
                className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="high">🔥 High</option>
                <option value="medium">⚡ Medium</option>
                <option value="low">🌱 Low</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setNewTaskDueDate(todayDateIST)}
                className="px-2 py-1 text-[10px] font-mono rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setNewTaskDueDate(getDateOffset(1, todayDateIST))}
                className="px-2 py-1 text-[10px] font-mono rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
              >
                Tomorrow
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsAddingTask(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-submit-new-task"
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 shadow-xs"
              >
                Save to Roadmap
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Task Items List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-800">
            <CheckSquare className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {timeHorizon === 'today' 
                ? `No tasks scheduled for Today (${getTodayISTLongFormat()})` 
                : `No tasks found for "${selectedSubjectFilter}"`}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Add a new task with this subject to populate today's daily roadmap!
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const config = SUBJECT_CONFIGS[task.subject] || SUBJECT_CONFIGS.Physics;
            const isDueToday = isTodayIST(task.dueDate, todayDateIST);
            const isOverdue = !task.completed && isPastIST(task.dueDate, todayDateIST);

            return (
              <div
                key={task.id}
                id={`task-item-${task.id}`}
                className={`group flex items-start sm:items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                  task.completed
                    ? 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/60 opacity-75'
                    : isOverdue
                    ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-500/30 shadow-2xs'
                    : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/70 hover:border-emerald-500/40 shadow-2xs'
                }`}
              >
                {/* Left: Checkbox + Subject Label + Title */}
                <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                  <input
                    id={`task-checkbox-${task.id}`}
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => {
                      toggleTaskCompleted(task.id);
                      if (!task.completed) triggerCelebration();
                    }}
                    className="w-4 h-4 mt-0.5 sm:mt-0 rounded border-slate-300 dark:border-slate-700 text-emerald-500 focus:ring-emerald-500 cursor-pointer shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      {/* Subject Label Badge */}
                      <span 
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${config.badgeBg} ${config.badgeText} ${config.borderColor}`}
                      >
                        {task.subject}
                      </span>

                      {/* Date Badge */}
                      <span 
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded flex items-center gap-1 ${
                          isDueToday 
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20' 
                            : isOverdue 
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/20' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <Calendar className="w-2.5 h-2.5" />
                        {isOverdue ? 'Rolled Over' : formatFriendlyISTDate(task.dueDate, todayDateIST)}
                      </span>

                      {/* Priority Tag */}
                      {task.priority === 'high' && (
                        <span className="text-[10px] font-semibold text-rose-500 bg-rose-500/10 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <Flame className="w-2.5 h-2.5" /> High
                        </span>
                      )}

                      {/* Estimated time */}
                      <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {task.estimatedMinutes}m
                      </span>
                    </div>

                    <p 
                      className={`text-xs sm:text-sm font-medium leading-snug transition-all ${
                        task.completed 
                          ? 'line-through text-slate-400 dark:text-slate-500' 
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  {/* Quick button to set date to Today if overdue */}
                  {isOverdue && !task.completed && (
                    <button
                      onClick={() => updateTask(task.id, { dueDate: todayDateIST })}
                      title="Move to Today"
                      className="px-2 py-1 text-[10px] font-bold rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors"
                    >
                      To Today
                    </button>
                  )}

                  <button
                    id={`delete-task-${task.id}-btn`}
                    onClick={() => deleteTask(task.id)}
                    title="Delete task"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors opacity-80 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
