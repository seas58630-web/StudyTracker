import React from 'react';
import { 
  X, 
  CheckCircle2, 
  Lock, 
  Sparkles, 
  Share2, 
  Gift, 
  Calendar,
  Flame,
  Zap,
  ShieldAlert,
  Trophy,
  Crown,
  Target,
  Award,
  Compass,
  Hourglass,
  Rocket,
  Clock,
  BookOpen,
  Star,
  CheckSquare,
  ShieldCheck
} from 'lucide-react';
import { StudyBadge } from '../../types';
import { getBadgeTierStyles } from '../../utils/badgeSystem';
import confetti from 'canvas-confetti';
import { soundManager } from '../../utils/soundManager';

interface BadgeDetailModalProps {
  badge: StudyBadge | null;
  onClose: () => void;
  soundEnabled: boolean;
}

export const BadgeDetailModal: React.FC<BadgeDetailModalProps> = ({ badge, onClose, soundEnabled }) => {
  if (!badge) return null;

  const styles = getBadgeTierStyles(badge.tier, badge.isUnlocked);

  // Render appropriate badge icon
  const renderIcon = (size: string = 'w-10 h-10') => {
    switch (badge.iconName) {
      case 'Flame': return <Flame className={size} />;
      case 'Zap': return <Zap className={size} />;
      case 'ShieldAlert': return <ShieldAlert className={size} />;
      case 'Trophy': return <Trophy className={size} />;
      case 'Crown': return <Crown className={size} />;
      case 'Sparkles': return <Sparkles className={size} />;
      case 'Target': return <Target className={size} />;
      case 'CheckCircle2': return <CheckCircle2 className={size} />;
      case 'Award': return <Award className={size} />;
      case 'Compass': return <Compass className={size} />;
      case 'Hourglass': return <Hourglass className={size} />;
      case 'Rocket': return <Rocket className={size} />;
      case 'Clock': return <Clock className={size} />;
      case 'BookOpen': return <BookOpen className={size} />;
      case 'Star': return <Star className={size} />;
      case 'CheckSquare': return <CheckSquare className={size} />;
      case 'ShieldCheck': return <ShieldCheck className={size} />;
      default: return <Award className={size} />;
    }
  };

  const handleCelebrate = () => {
    if (soundEnabled) {
      soundManager.playBadgeUnlock();
    }
    try {
      confetti({
        particleCount: 70,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#a855f7', '#f59e0b', '#3b82f6', '#10b981', '#ec4899'],
      });
    } catch {
      // Ignored
    }
  };

  const formattedDate = badge.unlockedAt 
    ? new Date(badge.unlockedAt).toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      })
    : null;

  const tierLabel = badge.tier.toUpperCase();
  const categoryLabel = 
    badge.category === 'streak' 
      ? 'Consecutive Study Streak' 
      : badge.category === 'daily_goal' 
      ? 'Daily Study Goal Target' 
      : 'Focus Milestone';

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        id="badge-detail-modal"
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle decorative background glow for unlocked badges */}
        {badge.isUnlocked && (
          <div className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Badge Hero Icon */}
        <div className="flex flex-col items-center text-center mt-2">
          <div className="relative mb-4">
            <div className={`w-24 h-24 rounded-3xl flex items-center justify-center p-5 ${styles.iconBox} shadow-xl relative transition-transform hover:scale-105 duration-200`}>
              {renderIcon('w-12 h-12')}
            </div>

            {badge.isUnlocked ? (
              <div 
                title="Badge Unlocked"
                className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-emerald-500 text-white shadow-md border-2 border-white dark:border-slate-900"
              >
                <CheckCircle2 className="w-4 h-4" />
              </div>
            ) : (
              <div 
                title="Locked"
                className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-slate-700 text-slate-300 shadow-md border-2 border-white dark:border-slate-900"
              >
                <Lock className="w-4 h-4" />
              </div>
            )}
          </div>

          {/* Metadata indicators */}
          <div className="flex items-center gap-2 text-xs mb-1">
            <span className={styles.badgeTag}>{tierLabel} TIER</span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400">{categoryLabel}</span>
          </div>

          <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
            {badge.title}
          </h3>

          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mb-4 leading-relaxed">
            {badge.description}
          </p>
        </div>

        {/* Status & Progress Box */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 mb-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-400">Unlock Requirement</span>
            <span className="text-slate-900 dark:text-white text-right font-mono">{badge.requirementText}</span>
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
              <span className="text-slate-500 dark:text-slate-400">
                Progress ({badge.currentValue} / {badge.targetValue} {badge.unit})
              </span>
              <span className="font-bold text-slate-900 dark:text-white">
                {badge.progressPercent}%
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div 
                className={`h-full ${styles.progressBar} rounded-full transition-all duration-500`}
                style={{ width: `${badge.progressPercent}%` }}
              />
            </div>
          </div>

          {/* Unlocked / Locked status date */}
          <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Status</span>
            </span>
            <span className="font-semibold">
              {badge.isUnlocked ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                  Unlocked on {formattedDate || 'Today'}
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-mono">
                  {badge.targetValue - badge.currentValue > 0 
                    ? `${badge.targetValue - badge.currentValue} ${badge.unit} remaining`
                    : 'In Progress'}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Reward & Perks Banner */}
        <div className="p-3.5 rounded-2xl bg-purple-500/10 dark:bg-purple-950/30 border border-purple-500/20 text-xs flex items-center gap-3 mb-5">
          <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 shrink-0">
            <Gift className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-purple-900 dark:text-purple-200">
              Badge Perk & Reward: +{badge.xpReward} XP
            </p>
            <p className="text-purple-700 dark:text-purple-300 text-[11px] mt-0.5">
              {badge.perk}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2">
          {badge.isUnlocked ? (
            <button
              type="button"
              id="btn-celebrate-badge"
              onClick={handleCelebrate}
              className="flex-1 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Celebrate Achievement</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-sm transition-all"
            >
              Keep Focusing
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
