import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  GraduationCap, 
  Stethoscope,
  Layers, 
  EyeOff, 
  Sparkles, 
  ArrowRightLeft,
  ChevronDown
} from 'lucide-react';
import { NSECountdownWidget } from './NSECountdownWidget';
import { JEEMains2028CountdownWidget } from './JEEMains2028CountdownWidget';
import { NEET2028CountdownWidget } from './NEET2028CountdownWidget';

export type CountdownOption = 'jee2028' | 'neet2028' | 'nse2027' | 'all' | 'hidden';

export const ExamCountdownWidget: React.FC = () => {
  const [activeOption, setActiveOption] = useState<CountdownOption>(() => {
    try {
      const saved = localStorage.getItem('studytracker_countdown_option_v1');
      if (saved === 'nse2026') {
        localStorage.setItem('studytracker_countdown_option_v1', 'nse2027');
        return 'nse2027';
      }
      if (saved && ['jee2028', 'neet2028', 'nse2027', 'all', 'hidden'].includes(saved)) {
        return saved as CountdownOption;
      }
      return 'jee2028';
    } catch {
      return 'jee2028';
    }
  });

  const handleSelectOption = (option: CountdownOption) => {
    setActiveOption(option);
    try {
      localStorage.setItem('studytracker_countdown_option_v1', option);
    } catch {
      // ignore
    }
  };

  return (
    <div id="exam-countdown-container" className="space-y-3">
      {/* Option Selector Toolbar: Separate options for which countdown appears */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 backdrop-blur-xs">
        <div className="flex items-center justify-between sm:justify-start gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 shrink-0">
            <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-500" />
            <span>Target:</span>
          </span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
            {activeOption === 'jee2028' && 'JEE 2028'}
            {activeOption === 'neet2028' && 'NEET 2028 (Medical)'}
            {activeOption === 'nse2027' && 'NSE 2027 Olympiads'}
            {activeOption === 'all' && 'All Countdowns'}
            {activeOption === 'hidden' && 'Hidden'}
          </span>
        </div>

        {/* Option Action Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none w-full sm:w-auto -mx-1 px-1">
          {/* Option 1: JEE 2028 */}
          <button
            type="button"
            id="opt-countdown-jee-2028"
            onClick={() => handleSelectOption('jee2028')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border shrink-0 min-h-[38px] ${
              activeOption === 'jee2028'
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/70 hover:border-blue-400 dark:hover:border-blue-500'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>JEE 2028</span>
          </button>

          {/* Option 2: NEET 2028 */}
          <button
            type="button"
            id="opt-countdown-neet-2028"
            onClick={() => handleSelectOption('neet2028')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border shrink-0 min-h-[38px] ${
              activeOption === 'neet2028'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/70 hover:border-emerald-400 dark:hover:border-emerald-500'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>NEET 2028</span>
          </button>

          {/* Option 3: NSE 2027 */}
          <button
            type="button"
            id="opt-countdown-nse-2027"
            onClick={() => handleSelectOption('nse2027')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border shrink-0 min-h-[38px] ${
              activeOption === 'nse2027'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/70 hover:border-slate-400 dark:hover:border-slate-500'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>NSE 2027</span>
          </button>

          {/* Option 4: All Countdowns */}
          <button
            type="button"
            id="opt-countdown-all"
            onClick={() => handleSelectOption('all')}
            title="Display all countdowns together"
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border shrink-0 min-h-[38px] ${
              activeOption === 'all'
                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/70 hover:border-purple-400'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All</span>
          </button>

          {/* Option 5: Collapse / Hide */}
          <button
            type="button"
            id="opt-countdown-hide"
            onClick={() => handleSelectOption(activeOption === 'hidden' ? 'jee2028' : 'hidden')}
            title={activeOption === 'hidden' ? 'Restore Countdown' : 'Hide Countdown'}
            className={`p-2 rounded-lg text-xs font-mono transition-all border shrink-0 min-h-[38px] min-w-[38px] flex items-center justify-center ${
              activeOption === 'hidden'
                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30 font-bold'
                : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700/70 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Render selected countdown according to user option */}
      {activeOption === 'jee2028' && (
        <div className="animate-in fade-in duration-200">
          <JEEMains2028CountdownWidget 
            onSwitchToNEET={() => handleSelectOption('neet2028')}
            onSwitchToNSE={() => handleSelectOption('nse2027')} 
          />
        </div>
      )}

      {activeOption === 'neet2028' && (
        <div className="animate-in fade-in duration-200">
          <NEET2028CountdownWidget 
            onSwitchToJEE={() => handleSelectOption('jee2028')}
          />
        </div>
      )}

      {activeOption === 'nse2027' && (
        <div className="animate-in fade-in duration-200">
          <NSECountdownWidget 
            onSwitchToJEE={() => handleSelectOption('jee2028')}
            onSwitchToNEET={() => handleSelectOption('neet2028')} 
          />
        </div>
      )}

      {activeOption === 'all' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <JEEMains2028CountdownWidget />
          <NEET2028CountdownWidget />
          <NSECountdownWidget />
        </div>
      )}

      {activeOption === 'hidden' && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono">Exam Countdown widgets are collapsed.</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleSelectOption('jee2028')}
              className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Show JEE 2028
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleSelectOption('neet2028')}
              className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Show NEET 2028
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleSelectOption('nse2027')}
              className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 hover:underline"
            >
              Show NSE 2027
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
