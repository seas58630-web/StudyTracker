import React from 'react';
import { X, Award, CheckCircle, XCircle, Clock, Zap, ArrowRight, RotateCcw } from 'lucide-react';
import { QuestionItem, UserQuestionState, SubjectType } from '../../types';
import { useApp } from '../../context/AppContext';
import { soundManager } from '../../utils/soundManager';

interface ScorecardModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: QuestionItem[];
  userStates: Record<string, UserQuestionState>;
  totalSecondsElapsed: number;
  onRestartPractice: () => void;
}

export const ScorecardModal: React.FC<ScorecardModalProps> = ({
  isOpen,
  onClose,
  questions,
  userStates,
  totalSecondsElapsed,
  onRestartPractice,
}) => {
  const { logStudySession, triggerCelebration, triggerStreakXpParticleCelebration, settings } = useApp();

  if (!isOpen) return null;

  // Calculate statistics
  let totalScore = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const subjectBreakdown: Record<SubjectType, { total: number; correct: number; attempted: number }> = {
    Physics: { total: 0, correct: 0, attempted: 0 },
    Chemistry: { total: 0, correct: 0, attempted: 0 },
    Biology: { total: 0, correct: 0, attempted: 0 },
    Mathematics: { total: 0, correct: 0, attempted: 0 },
  };

  questions.forEach((q) => {
    const state = userStates[q.id];
    subjectBreakdown[q.subject].total += 1;

    if (state?.selectedOptionId) {
      subjectBreakdown[q.subject].attempted += 1;
      if (state.selectedOptionId === q.correctOptionId) {
        totalScore += q.marks;
        correctCount += 1;
        subjectBreakdown[q.subject].correct += 1;
      } else {
        totalScore -= q.negativeMarks;
        incorrectCount += 1;
      }
    } else {
      unattemptedCount += 1;
    }
  });

  const attemptedCount = correctCount + incorrectCount;
  const maxPossibleScore = questions.reduce((sum, q) => sum + q.marks, 0);
  const accuracyPct = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}m ${s < 10 ? '0' : ''}${s}s`;
  };

  const handleLogToStudyTracker = async () => {
    // Determine prominent subject
    const subjectEntries = Object.entries(subjectBreakdown) as [SubjectType, { total: number; correct: number; attempted: number }][];
    const topSubject = subjectEntries.sort((a, b) => b[1].attempted - a[1].attempted)[0]?.[0] || 'Physics';

    // Log study session with elapsed time
    const duration = Math.max(totalSecondsElapsed, 120); // At least 2 minutes
    const today = new Date().toISOString().split('T')[0];

    await logStudySession({
      subject: topSubject,
      durationSeconds: duration,
      date: today,
      mode: 'stopwatch',
      notes: `Question Practice: ${correctCount}/${attemptedCount} correct (${accuracyPct}% accuracy, ${totalScore}/${maxPossibleScore} marks)`,
    });

    if (settings.soundEnabled) {
      soundManager.playLevelUp();
    }
    triggerCelebration();
    triggerStreakXpParticleCelebration();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-800 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100">Performance Assessment</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Exam scorecard and detailed question analytics</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Main Score Hero Card */}
          <div className="p-5 rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent text-center relative overflow-hidden">
            <div className="text-xs uppercase font-mono tracking-wider font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
              Final Net Score
            </div>
            <div className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tracking-tight">
              {totalScore} <span className="text-xl sm:text-2xl text-slate-400 font-normal">/ {maxPossibleScore}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
              +4 for correct · -1 for incorrect
            </p>

            {/* Quick badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 text-left">
              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Correct
                </div>
                <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1">
                  {correctCount}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                  <XCircle className="w-3.5 h-3.5" />
                  Incorrect
                </div>
                <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1">
                  {incorrectCount}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                <div className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400 text-xs font-semibold">
                  <Zap className="w-3.5 h-3.5" />
                  Accuracy
                </div>
                <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1">
                  {accuracyPct}%
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  Time Taken
                </div>
                <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1">
                  {formatTime(totalSecondsElapsed)}
                </div>
              </div>
            </div>
          </div>

          {/* Subject Breakdown */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
              Subject-Wise Breakdown
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(subjectBreakdown) as SubjectType[]).map((subj) => {
                const data = subjectBreakdown[subj];
                if (data.total === 0) return null;
                const subjAcc = data.attempted > 0 ? Math.round((data.correct / data.attempted) * 100) : 0;

                return (
                  <div
                    key={subj}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">{subj}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {data.correct} / {data.total} Solved ({data.attempted} attempted)
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-bold font-mono text-indigo-600 dark:text-indigo-400">
                        {subjAcc}%
                      </span>
                      <div className="text-[10px] text-slate-400 uppercase font-mono">Accuracy</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              onRestartPractice();
              onClose();
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset & Retry Set
          </button>

          <button
            onClick={handleLogToStudyTracker}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
          >
            <Zap className="w-4 h-4 text-amber-300" />
            Log Practice to Study Tracker & Earn XP
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
