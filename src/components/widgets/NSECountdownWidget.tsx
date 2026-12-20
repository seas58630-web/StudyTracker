import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, 
  Calendar, 
  Trophy, 
  Sparkles, 
  Flame, 
  Target, 
  Award, 
  ChevronRight, 
  BookOpen, 
  Info,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export interface NSEExamInfo {
  id: string;
  name: string;
  fullName: string;
  subject: string;
  targetDate: string; // ISO date string
  duration: string;
  format: string;
  accentColor: {
    badge: string;
    border: string;
    glow: string;
    text: string;
  };
  highYieldTopics: string[];
  stagePipeline: string;
}

export const NSE_EXAMS: NSEExamInfo[] = [
  {
    id: 'nsep',
    name: 'NSEP 2027',
    fullName: 'National Standard Examination in Physics',
    subject: 'Physics',
    targetDate: '2027-11-21T08:30:00+05:30', // Sunday late Nov 2027 (IST)
    duration: '2 Hours (08:30 - 10:30 AM)',
    format: '60 MCQs (Part A1: 48 Single-choice, Part A2: 12 Multi-choice) · 216 Marks',
    accentColor: {
      badge: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      border: 'border-indigo-500/30',
      glow: 'from-indigo-500/20 via-sky-500/10 to-transparent',
      text: 'text-indigo-600 dark:text-indigo-400',
    },
    highYieldTopics: [
      'Rotational Dynamics & Moment of Inertia',
      'Electromagnetism & Faraday Induction',
      'Wave Optics & Interference Fringes',
      'Thermodynamics & Kinetic Theory',
      'Modern Physics & Photoelectric Effect',
    ],
    stagePipeline: 'NSEP ➜ INPhO ➜ OCSC (HBCSE) ➜ IPhO (International Physics Olympiad)',
  },
  {
    id: 'nsec',
    name: 'NSEC 2027',
    fullName: 'National Standard Examination in Chemistry',
    subject: 'Chemistry',
    targetDate: '2027-11-21T11:30:00+05:30',
    duration: '2 Hours (11:30 AM - 01:30 PM)',
    format: '60 MCQs (Single + Multiple Correct) · 216 Marks',
    accentColor: {
      badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      border: 'border-emerald-500/30',
      glow: 'from-emerald-500/20 via-teal-500/10 to-transparent',
      text: 'text-emerald-600 dark:text-emerald-400',
    },
    highYieldTopics: [
      'Chemical Thermodynamics & Gibbs Free Energy',
      'Reaction Kinetics & Arrhenius Equation',
      'Coordination Compounds & Crystal Field Theory',
      'Organic Reaction Mechanisms & Stereochemistry',
      'Ionic & Chemical Equilibrium',
    ],
    stagePipeline: 'NSEC ➜ INChO ➜ OCSC (HBCSE) ➜ IChO (International Chemistry Olympiad)',
  },
  {
    id: 'nseb',
    name: 'NSEB 2027',
    fullName: 'National Standard Examination in Biology',
    subject: 'Biology',
    targetDate: '2027-11-21T14:30:00+05:30',
    duration: '2 Hours (02:30 - 04:30 PM)',
    format: '60 MCQs · Critical Analysis & Problem Solving · 216 Marks',
    accentColor: {
      badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      border: 'border-rose-500/30',
      glow: 'from-rose-500/20 via-amber-500/10 to-transparent',
      text: 'text-rose-600 dark:text-rose-400',
    },
    highYieldTopics: [
      'Molecular Genetics & DNA Replication',
      'Cell Physiology & Signal Transduction',
      'Human Circulatory, Renal & Endocrine Systems',
      'Plant Physiology & Photosynthesis (C3/C4)',
      'Ecology, Population Dynamics & Evolution',
    ],
    stagePipeline: 'NSEB ➜ INBO ➜ OCSC (HBCSE) ➜ IBO (International Biology Olympiad)',
  },
  {
    id: 'nsea',
    name: 'NSEA 2027',
    fullName: 'National Standard Examination in Astronomy',
    subject: 'Astronomy',
    targetDate: '2027-11-28T14:00:00+05:30',
    duration: '2 Hours (02:00 - 04:00 PM)',
    format: 'Physics & Math Grounded Astronomy Problems · 216 Marks',
    accentColor: {
      badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      border: 'border-amber-500/30',
      glow: 'from-amber-500/20 via-orange-500/10 to-transparent',
      text: 'text-amber-600 dark:text-amber-400',
    },
    highYieldTopics: [
      'Keplerian Orbits & Celestial Mechanics',
      'Stellar Luminosity, Spectra & HR Diagram',
      'Spherical Trigonometry & Coordinate Systems',
      'Optics, Telescopes & Resolving Power',
      'Gravitational Dynamics & Escape Velocity',
    ],
    stagePipeline: 'NSEA ➜ INAO ➜ OCSC (HBCSE) ➜ IOAA (International Olympiad on Astronomy)',
  },
  {
    id: 'nsejs',
    name: 'NSEJS 2027',
    fullName: 'National Standard Examination in Junior Science',
    subject: 'Junior Science',
    targetDate: '2027-11-28T10:00:00+05:30',
    duration: '2 Hours (10:00 AM - 12:00 PM)',
    format: 'Integrated Physics, Chemistry, Biology & Math (Class 9/10 Stage)',
    accentColor: {
      badge: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
      border: 'border-cyan-500/30',
      glow: 'from-cyan-500/20 via-blue-500/10 to-transparent',
      text: 'text-cyan-600 dark:text-cyan-400',
    },
    highYieldTopics: [
      'Kinematics, Laws of Motion & Energy',
      'Stoichiometry & Atomic Structure',
      'Cell Biology & Organism Systems',
      'Coordinate Geometry & Algebraic Polynomials',
      'Optics & Electric Current',
    ],
    stagePipeline: 'NSEJS ➜ INJSO ➜ OCSC (HBCSE) ➜ IJSO (International Junior Science Olympiad)',
  },
];

interface TimeUnits {
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
  totalHours: number;
  isPast: boolean;
}

const calculateTimeUnits = (targetIso: string): TimeUnits => {
  const targetTime = new Date(targetIso).getTime();
  const now = new Date().getTime();
  const diff = targetTime - now;

  if (diff <= 0) {
    return {
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
      totalHours: 0,
      isPast: true,
    };
  }

  // Calculate calendar months and remaining days
  const nowObj = new Date();
  const targetObj = new Date(targetIso);

  let yearDiff = targetObj.getFullYear() - nowObj.getFullYear();
  let monthDiff = targetObj.getMonth() - nowObj.getMonth();
  let totalMonths = yearDiff * 12 + monthDiff;

  // Check day of month to see if a full month has passed
  let dayDiff = targetObj.getDate() - nowObj.getDate();
  if (dayDiff < 0) {
    totalMonths = Math.max(0, totalMonths - 1);
    // Approximate days in previous month
    const prevMonthLastDay = new Date(targetObj.getFullYear(), targetObj.getMonth(), 0).getDate();
    dayDiff = prevMonthLastDay + dayDiff;
  }

  // Exact breakdown from remaining diff ms
  const totalSeconds = Math.floor(diff / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);

  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  // Remaining days after subtracting full month cycles (~30.4375 days per month)
  const remainingDays = Math.max(0, dayDiff);

  return {
    months: Math.max(0, totalMonths),
    days: remainingDays,
    hours,
    minutes,
    seconds,
    totalDays,
    totalHours,
    isPast: false,
  };
};

interface NSECountdownWidgetProps {
  onSwitchToJEE?: () => void;
  onSwitchToNEET?: () => void;
}

export const NSECountdownWidget: React.FC<NSECountdownWidgetProps> = ({ 
  onSwitchToJEE,
  onSwitchToNEET
}) => {
  const { settings } = useApp();
  const isAvengers = settings.theme === 'avengers';

  const [selectedExamId, setSelectedExamId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('studytracker_selected_nse_exam_v1');
      if (saved && NSE_EXAMS.some(e => e.id === saved)) {
        return saved;
      }
      return 'nsep';
    } catch {
      return 'nsep';
    }
  });

  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  // 1-second live countdown ticker with instant sync on tab restore / focus
  useEffect(() => {
    const syncTime = () => setCurrentTime(Date.now());
    const timer = setInterval(syncTime, 1000);

    document.addEventListener('visibilitychange', syncTime);
    window.addEventListener('focus', syncTime);
    window.addEventListener('pageshow', syncTime);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', syncTime);
      window.removeEventListener('focus', syncTime);
      window.removeEventListener('pageshow', syncTime);
    };
  }, []);

  const handleSelectExam = (examId: string) => {
    setSelectedExamId(examId);
    try {
      localStorage.setItem('studytracker_selected_nse_exam_v1', examId);
    } catch {
      // ignore
    }
  };

  const selectedExam = useMemo(() => {
    return NSE_EXAMS.find((e) => e.id === selectedExamId) || NSE_EXAMS[0];
  }, [selectedExamId]);

  const timeUnits = useMemo(() => {
    return calculateTimeUnits(selectedExam.targetDate);
  }, [selectedExam.targetDate, currentTime]);

  // Target exam date formatted
  const formattedExamDate = useMemo(() => {
    const d = new Date(selectedExam.targetDate);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedExam.targetDate]);

  return (
    <div 
      id="nse-2027-countdown-widget"
      className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-colors"
    >
      {/* Subtle Glowing Background Accent */}
      <div className={`absolute top-0 right-0 w-80 h-48 bg-gradient-to-br ${selectedExam.accentColor.glow} blur-3xl pointer-events-none opacity-50 dark:opacity-30`} />

      {/* Header Banner */}
      <div className="p-5 pb-3 border-b border-slate-200/80 dark:border-slate-800/80 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 flex items-center justify-center shadow-sm shrink-0">
              <Trophy className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                  NSE 2027 Countdown
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                  IAPT Stage-1
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Indian Association of Physics Teachers · International Olympiad Gateway
              </p>
            </div>
          </div>

          {/* Exam Selector Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {NSE_EXAMS.map((exam) => {
              const isSelected = exam.id === selectedExamId;
              return (
                <button
                  key={exam.id}
                  id={`btn-select-nse-${exam.id}`}
                  onClick={() => handleSelectExam(exam.id)}
                  className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg border transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 hover:border-slate-400 dark:hover:border-slate-500'
                  }`}
                >
                  {exam.name.replace(' 2027', '')}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Countdown Digits Display */}
      <div className="p-5 sm:p-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          {/* Active Exam Title & Timing Subtext */}
          <div className="space-y-1.5 max-w-sm">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${selectedExam.accentColor.badge}`}>
                {selectedExam.name}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5" />
                {formattedExamDate}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {selectedExam.fullName}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              ⏱ {selectedExam.duration}
            </p>
          </div>

          {/* 5-Box Digital Countdown Counter (Months, Days, Hours, Minutes, Seconds) */}
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5 sm:gap-3 w-full sm:w-auto">
            {/* Months */}
            <div className="flex flex-col items-center justify-center p-2 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 text-center shadow-xs">
              <span className="font-mono text-xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {String(timeUnits.months).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mt-0.5">
                Months
              </span>
            </div>

            {/* Days */}
            <div className="flex flex-col items-center justify-center p-2 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 text-center shadow-xs">
              <span className="font-mono text-xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {String(timeUnits.days).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mt-0.5">
                Days
              </span>
            </div>

            {/* Hours */}
            <div className="flex flex-col items-center justify-center p-2 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 text-center shadow-xs">
              <span className="font-mono text-xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {String(timeUnits.hours).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mt-0.5">
                Hours
              </span>
            </div>

            {/* Minutes */}
            <div className="flex flex-col items-center justify-center p-2 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 text-center shadow-xs">
              <span className="font-mono text-xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {String(timeUnits.minutes).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mt-0.5">
                Mins
              </span>
            </div>

            {/* Live Ticking Seconds */}
            <div className="hidden sm:flex flex-col items-center justify-center p-2 sm:p-3.5 rounded-xl bg-amber-500/10 dark:bg-amber-500/10 border border-amber-500/30 min-w-[70px] text-center">
              <span className="font-mono text-xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 tracking-tight animate-pulse">
                {String(timeUnits.seconds).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mt-0.5">
                Secs
              </span>
            </div>
          </div>
        </div>

        {/* Quick Progress Metrics Strip */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-4 text-slate-600 dark:text-slate-400 font-mono">
            <span className="flex items-center gap-1.5 font-medium">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <strong className="text-slate-900 dark:text-slate-200">{timeUnits.totalDays}</strong> Total Days Remaining
            </span>
            <span className="hidden sm:inline-block text-slate-300 dark:text-slate-700">•</span>
            <span className="hidden sm:flex items-center gap-1.5 font-medium">
              <Target className="w-3.5 h-3.5 text-indigo-500" />
              <strong className="text-slate-900 dark:text-slate-200">{timeUnits.totalHours.toLocaleString()}</strong> Total Target Hours Window
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-1 font-mono text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline"
          >
            <span>{showDetails ? 'Hide Syllabus & Pattern' : 'View Syllabus & Pattern'}</span>
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showDetails ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {/* Collapsible Syllabus & Exam Pattern Drawer */}
        {showDetails && (
          <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 animate-in fade-in slide-in-from-top-2 duration-200 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                  {selectedExam.name} Exam Pattern & Syllabus Scope
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Official IAPT Benchmark (Class 11 & 12 Advanced)
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-mono">
              <span className="font-bold text-slate-900 dark:text-white">Format: </span>
              {selectedExam.format}
            </div>

            <div>
              <span className="text-[11px] font-bold font-mono text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                High-Yield Olympiad Focus Chapters:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {selectedExam.highYieldTopics.map((topic, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">{topic}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700/40 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span className="truncate">{selectedExam.stagePipeline}</span>
              <span className="shrink-0 font-semibold text-slate-700 dark:text-slate-300">Organized by IAPT</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
