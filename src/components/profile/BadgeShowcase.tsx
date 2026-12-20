import React, { useState, useMemo } from 'react';
import { 
  Award, 
  Flame, 
  Target, 
  Clock, 
  Sparkles, 
  Lock, 
  CheckCircle2, 
  ChevronRight,
  Zap,
  ShieldAlert,
  Trophy,
  Crown,
  Compass,
  Hourglass,
  Rocket,
  BookOpen,
  Star,
  CheckSquare,
  ShieldCheck,
  TrendingUp,
  Filter
} from 'lucide-react';
import { StudyBadge, BadgeCategory, BadgeSummaryMetrics } from '../../types';
import { getBadgeTierStyles } from '../../utils/badgeSystem';
import { BadgeDetailModal } from './BadgeDetailModal';

interface BadgeShowcaseProps {
  badges: StudyBadge[];
  metrics: BadgeSummaryMetrics;
  soundEnabled: boolean;
  theme: string;
}

export const BadgeShowcase: React.FC<BadgeShowcaseProps> = ({
  badges,
  metrics,
  soundEnabled,
  theme,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<BadgeCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [selectedBadge, setSelectedBadge] = useState<StudyBadge | null>(null);

  // Filtered badges
  const filteredBadges = useMemo(() => {
    return badges.filter((b) => {
      // Category filter
      if (selectedCategory !== 'all' && b.category !== selectedCategory) {
        return false;
      }
      // Status filter
      if (statusFilter === 'unlocked' && !b.isUnlocked) {
        return false;
      }
      if (statusFilter === 'locked' && b.isUnlocked) {
        return false;
      }
      return true;
    });
  }, [badges, selectedCategory, statusFilter]);

  // Counts for category tabs
  const categoryCounts = useMemo(() => {
    return {
      all: badges.length,
      streak: badges.filter((b) => b.category === 'streak').length,
      daily_goal: badges.filter((b) => b.category === 'daily_goal').length,
      focus_milestone: badges.filter((b) => b.category === 'focus_milestone').length,
    };
  }, [badges]);

  // Render appropriate badge icon
  const renderIcon = (iconName: string, className: string = 'w-6 h-6') => {
    switch (iconName) {
      case 'Flame': return <Flame className={className} />;
      case 'Zap': return <Zap className={className} />;
      case 'ShieldAlert': return <ShieldAlert className={className} />;
      case 'Trophy': return <Trophy className={className} />;
      case 'Crown': return <Crown className={className} />;
      case 'Sparkles': return <Sparkles className={className} />;
      case 'Target': return <Target className={className} />;
      case 'CheckCircle2': return <CheckCircle2 className={className} />;
      case 'Award': return <Award className={className} />;
      case 'Compass': return <Compass className={className} />;
      case 'Hourglass': return <Hourglass className={className} />;
      case 'Rocket': return <Rocket className={className} />;
      case 'Clock': return <Clock className={className} />;
      case 'BookOpen': return <BookOpen className={className} />;
      case 'Star': return <Star className={className} />;
      case 'CheckSquare': return <CheckSquare className={className} />;
      case 'ShieldCheck': return <ShieldCheck className={className} />;
      default: return <Award className={className} />;
    }
  };

  const isAvengers = theme === 'avengers';

  return (
    <div id="academic-badge-system" className="space-y-6">
      {/* Section Header & Metrics Overview */}
      <div className="bento-card rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-xs backdrop-blur-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                <Award className="w-5 h-5" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isAvengers ? 'Heroic Honor Badges' : 'Academic Badges & Honors'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Earn badges by crushing daily study targets and building consecutive study streaks.
            </p>
          </div>

          {/* Quick Level / XP Badge Display */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Total Badge XP</p>
              <p className="text-lg font-black text-purple-600 dark:text-purple-400 font-mono">
                +{metrics.totalXpEarned.toLocaleString()} XP
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* 4-Stat Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5">
          {/* 1. Badges Unlocked */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Unlocked</span>
              <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                {metrics.completionRate}%
              </span>
            </div>
            <p className="text-xl font-black text-slate-900 dark:text-white font-mono">
              {metrics.unlockedCount} <span className="text-xs text-slate-400 font-normal">/ {metrics.totalBadges}</span>
            </p>
            <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${metrics.completionRate}%` }}
              />
            </div>
          </div>

          {/* 2. Consecutive Streak */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Study Streak</span>
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            </div>
            <p className="text-xl font-black text-amber-500 font-mono">
              {metrics.currentStreak} <span className="text-xs text-slate-400 font-normal">days</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-1 truncate">
              Best streak: {metrics.longestStreak} days
            </p>
          </div>

          {/* 3. Daily Goals Hit */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Daily Goals Hit</span>
              <Target className="w-3.5 h-3.5 text-sky-500" />
            </div>
            <p className="text-xl font-black text-sky-500 font-mono">
              {metrics.dailyGoalsHitCount} <span className="text-xs text-slate-400 font-normal">days</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-1 truncate">
              Target achieved days
            </p>
          </div>

          {/* 4. Next Closest Badge */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Next Milestone</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            {metrics.nextBadgeToUnlock ? (
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {metrics.nextBadgeToUnlock.title}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 font-mono">
                  <span>{metrics.nextBadgeToUnlock.progressPercent}%</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    {metrics.nextBadgeToUnlock.targetValue - metrics.nextBadgeToUnlock.currentValue} {metrics.nextBadgeToUnlock.unit} left
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-emerald-500 font-bold">All Badges Mastered!</p>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs & Segmented Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Category Segmented Buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-slate-700/60 overflow-x-auto">
          <button
            type="button"
            id="tab-badges-all"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Badges ({categoryCounts.all})
          </button>

          <button
            type="button"
            id="tab-badges-streaks"
            onClick={() => setSelectedCategory('streak')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 flex items-center gap-1.5 ${
              selectedCategory === 'streak'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Streaks ({categoryCounts.streak})</span>
          </button>

          <button
            type="button"
            id="tab-badges-goals"
            onClick={() => setSelectedCategory('daily_goal')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 flex items-center gap-1.5 ${
              selectedCategory === 'daily_goal'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Target className="w-3.5 h-3.5 text-sky-500" />
            <span>Daily Goals ({categoryCounts.daily_goal})</span>
          </button>

          <button
            type="button"
            id="tab-badges-milestones"
            onClick={() => setSelectedCategory('focus_milestone')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 flex items-center gap-1.5 ${
              selectedCategory === 'focus_milestone'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            <span>Milestones ({categoryCounts.focus_milestone})</span>
          </button>
        </div>

        {/* Status Toggle (All / Unlocked / Locked) */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-slate-700/60 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
              statusFilter === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('unlocked')}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all flex items-center gap-1 ${
              statusFilter === 'unlocked'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span>Unlocked</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('locked')}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all flex items-center gap-1 ${
              statusFilter === 'locked'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Lock className="w-3 h-3 text-slate-400" />
            <span>Locked</span>
          </button>
        </div>
      </div>

      {/* Badges Grid */}
      {filteredBadges.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-slate-500">
          <p className="text-sm font-semibold">No badges match the selected filters.</p>
          <p className="text-xs mt-1">Try switching to &quot;All&quot; to view all academic awards.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBadges.map((badge) => {
            const styles = getBadgeTierStyles(badge.tier, badge.isUnlocked);
            const isGoal = badge.category === 'daily_goal';
            const isStreak = badge.category === 'streak';

            return (
              <div
                key={badge.id}
                id={`badge-card-${badge.id}`}
                onClick={() => setSelectedBadge(badge)}
                className={`bento-card group rounded-2xl border p-5 transition-all duration-200 cursor-pointer relative overflow-hidden backdrop-blur-xs flex flex-col justify-between ${styles.border} ${styles.bg} ${styles.glow} hover:-translate-y-0.5`}
              >
                <div>
                  {/* Top metadata line (clean unboxed text with typographic separator) */}
                  <div className="flex items-center justify-between text-[11px] mb-3">
                    <div className="flex items-center gap-1.5">
                      <span className={styles.badgeTag}>{badge.tier.toUpperCase()}</span>
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {isStreak ? 'Streak' : isGoal ? 'Daily Goal' : 'Milestone'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {badge.isUnlocked ? (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>UNLOCKED</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 font-mono">
                          <Lock className="w-3 h-3" />
                          <span>LOCKED</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Icon & Title Row */}
                  <div className="flex items-start gap-3.5 mb-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${styles.iconBox} transition-transform group-hover:scale-105 duration-200`}>
                      {renderIcon(badge.iconName, 'w-6 h-6')}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight truncate group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {badge.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                        {badge.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress / Status Bottom Section */}
                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                      {badge.isUnlocked 
                        ? 'Completed' 
                        : `${badge.currentValue} / ${badge.targetValue} ${badge.unit}`}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                      {badge.progressPercent}%
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700/80 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${styles.progressBar} rounded-full transition-all duration-500`}
                      style={{ width: `${badge.progressPercent}%` }}
                    />
                  </div>

                  {/* Footnote: XP & Detail trigger */}
                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <span className="text-purple-600 dark:text-purple-400 font-semibold font-mono">
                      +{badge.xpReward} XP
                    </span>
                    <span className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 flex items-center gap-0.5 transition-colors">
                      <span>Details</span>
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Badge Detail Modal */}
      <BadgeDetailModal
        badge={selectedBadge}
        onClose={() => setSelectedBadge(null)}
        soundEnabled={soundEnabled}
      />
    </div>
  );
};
