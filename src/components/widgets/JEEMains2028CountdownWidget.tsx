import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, 
  Calendar, 
  Target, 
  Flame, 
  Award, 
  ChevronRight, 
  BookOpen, 
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Zap,
  Layers,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export interface JEEExamInfo {
  id: string;
  name: string;
  shortTag: string;
  fullName: string;
  conductingBody: string;
  targetDate: string; // ISO date string
  duration: string;
  format: string;
  stagePipeline: string;
  accentColor: {
    badge: string;
    border: string;
    glow: string;
    text: string;
    pill: string;
  };
  subjectBreakdown: {
    subject: string;
    color: string;
    topics: string[];
  }[];
}

export const JEE_2028_EXAMS: JEEExamInfo[] = [
  {
    id: 'jee-main-2028-s1',
    name: 'JEE Main 2028 (Session 1)',
    shortTag: 'Session 1 (Jan)',
    fullName: 'Joint Entrance Examination (Main) 2028 · Winter Session',
    conductingBody: 'National Testing Agency (NTA)',
    targetDate: '2028-01-24T09:00:00+05:30', // Tuesday, Jan 24, 2028 (Shift 1 IST)
    duration: '3 Hours (09:00 AM - 12:00 PM IST)',
    format: '300 Marks · 75 Questions (25 Phys, 25 Chem, 25 Math) · +4 / -1 Marking',
    stagePipeline: 'Foundation Phase ➜ JEE Main Session 1 (Jan 2028) ➜ Percentile Scorecard & Confidence Benchmark',
    accentColor: {
      badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      border: 'border-blue-500/30',
      glow: 'from-blue-600/20 via-indigo-500/10 to-transparent',
      text: 'text-blue-600 dark:text-blue-400',
      pill: 'bg-blue-600 text-white',
    },
    subjectBreakdown: [
      {
        subject: 'Physics',
        color: 'text-sky-500',
        topics: [
          'Rotational Motion & Moment of Inertia',
          'Current Electricity & Magnetism (Biot-Savart & Ampere)',
          'Ray & Wave Optics (Interference, Lens System)',
          'Thermodynamics & Heat Engines',
          'Modern Physics (Photoelectric, De Broglie, Nuclear)',
        ],
      },
      {
        subject: 'Chemistry',
        color: 'text-emerald-500',
        topics: [
          'Coordination Compounds & Crystal Field Splitting',
          'General Organic Chemistry (GOC) & Reaction Mechanisms',
          'Chemical & Ionic Equilibrium',
          'Chemical Bonding & Molecular Orbital Theory (MOT)',
          'Electrochemistry & Nernst Equation',
        ],
      },
      {
        subject: 'Mathematics',
        color: 'text-violet-500',
        topics: [
          'Definite Integrals & Areas under Curves',
          'Vectors & 3D Geometry (Lines & Planes)',
          'Conic Sections (Parabola, Ellipse, Hyperbola)',
          'Matrices & Determinants (System of Equations)',
          'Permutations, Combinations & Probability',
        ],
      },
    ],
  },
  {
    id: 'jee-main-2028-s2',
    name: 'JEE Main 2028 (Session 2)',
    shortTag: 'Session 2 (Apr)',
    fullName: 'Joint Entrance Examination (Main) 2028 · Spring Session',
    conductingBody: 'National Testing Agency (NTA)',
    targetDate: '2028-04-06T09:00:00+05:30', // Thursday, Apr 6, 2028 (Shift 1 IST)
    duration: '3 Hours (09:00 AM - 12:00 PM IST)',
    format: '300 Marks · 75 Questions · Best of 2 Sessions Evaluated for All India Rank (AIR)',
    stagePipeline: 'Session 1 Gap Analysis ➜ Intensive Mock Test Drills ➜ JEE Main Session 2 ➜ Final AIR Ranking (Top 2.5L to Advanced)',
    accentColor: {
      badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      border: 'border-amber-500/30',
      glow: 'from-amber-500/20 via-orange-500/10 to-transparent',
      text: 'text-amber-600 dark:text-amber-400',
      pill: 'bg-amber-600 text-white',
    },
    subjectBreakdown: [
      {
        subject: 'Physics',
        color: 'text-sky-500',
        topics: [
          'Electromagnetic Induction (EMI) & AC Circuits',
          'Rigid Body Dynamics & Pure Rolling',
          'Fluid Mechanics & Surface Tension',
          'Oscillations & Simple Harmonic Motion (SHM)',
          'Semiconductors, Logic Gates & Communications',
        ],
      },
      {
        subject: 'Chemistry',
        color: 'text-emerald-500',
        topics: [
          'Aldehydes, Ketones & Carboxylic Acid Syntheses',
          'Solutions, Raoult’s Law & Colligative Properties',
          'd- and f-Block Elements & Metallurgy',
          'Chemical Kinetics & Arrhenius Rate Law',
          'Biomolecules & Principles of Qualitative Analysis',
        ],
      },
      {
        subject: 'Mathematics',
        color: 'text-violet-500',
        topics: [
          'Differential Equations (Linear & Homogeneous)',
          'Sequence & Series (Arithmetic-Geometric Progressions)',
          'Complex Numbers & De Moivre’s Theorem',
          'Binomial Theorem & Multi-term Expansions',
          'Application of Derivatives (Max-Min, Tangents)',
        ],
      },
    ],
  },
  {
    id: 'jee-adv-2028',
    name: 'JEE Advanced 2028',
    shortTag: 'JEE Advanced (May)',
    fullName: 'Joint Entrance Examination (Advanced) 2028 · Premier IIT Gateway',
    conductingBody: 'Organizing Indian Institute of Technology (IIT)',
    targetDate: '2028-05-21T09:00:00+05:30', // Sunday, May 21, 2028 (Paper 1 IST)
    duration: '6 Hours Total (Paper 1: 09:00-12:00 | Paper 2: 14:30-17:30)',
    format: 'Multi-correct, Numerical Value, Matrix Match & Paragraph Comprehension · High Analytical Rigor',
    stagePipeline: 'Top 2,50,000 JEE Main Qualifiers ➜ JEE Advanced 2028 ➜ JoSAA Centralized Counseling ➜ 23 IITs Admissions',
    accentColor: {
      badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      border: 'border-rose-500/30',
      glow: 'from-rose-500/20 via-purple-500/10 to-transparent',
      text: 'text-rose-600 dark:text-rose-400',
      pill: 'bg-rose-600 text-white',
    },
    subjectBreakdown: [
      {
        subject: 'Physics',
        color: 'text-sky-500',
        topics: [
          'Multi-concept Classical Mechanics & Constraints',
          'Advanced Electrodynamics & Maxwell Equations',
          'Physical Optics & Polarization',
          'Relativistic Effects & Atomic Spectrum Quantization',
          'Non-ideal Heat Engines & Entropy Calculations',
        ],
      },
      {
        subject: 'Chemistry',
        color: 'text-emerald-500',
        topics: [
          'Multi-step Organic Synthesis Pathways',
          'Spectroscopy, Stereoisomerism & Conformations',
          'Thermodynamic Potentials & Non-ideal Solutions',
          'Crystal Lattice Defect Thermodynamics',
          'Qualitative Inorganic Salt Analysis & Complex Formation',
        ],
      },
      {
        subject: 'Mathematics',
        color: 'text-violet-500',
        topics: [
          'Advanced Multi-variable Definite Integrals & Limits',
          'Non-linear Coordinate Transformations & Conics',
          'Vector Triple Products & Skew Lines in 3D',
          'Combinatorial Probability & Bayes Theorems',
          'Functional Equations & Advanced Inequalities',
        ],
      },
    ],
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

  const nowObj = new Date();
  const targetObj = new Date(targetIso);

  let yearDiff = targetObj.getFullYear() - nowObj.getFullYear();
  let monthDiff = targetObj.getMonth() - nowObj.getMonth();
  let totalMonths = yearDiff * 12 + monthDiff;

  let dayDiff = targetObj.getDate() - nowObj.getDate();
  if (dayDiff < 0) {
    totalMonths = Math.max(0, totalMonths - 1);
    const prevMonthLastDay = new Date(targetObj.getFullYear(), targetObj.getMonth(), 0).getDate();
    dayDiff = prevMonthLastDay + dayDiff;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);

  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    months: Math.max(0, totalMonths),
    days: Math.max(0, dayDiff),
    hours,
    minutes,
    seconds,
    totalDays,
    totalHours,
    isPast: false,
  };
};

interface JEEMains2028CountdownWidgetProps {
  onSwitchToNSE?: () => void;
  onSwitchToNEET?: () => void;
}

export const JEEMains2028CountdownWidget: React.FC<JEEMains2028CountdownWidgetProps> = ({ 
  onSwitchToNSE,
  onSwitchToNEET
}) => {
  const { settings } = useApp();

  const [selectedExamId, setSelectedExamId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('studytracker_selected_jee_2028_exam_v1');
      if (saved && JEE_2028_EXAMS.some(e => e.id === saved)) {
        return saved;
      }
      return 'jee-main-2028-s1';
    } catch {
      return 'jee-main-2028-s1';
    }
  });

  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  // Live 1-second ticker with visibility & focus sync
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
      localStorage.setItem('studytracker_selected_jee_2028_exam_v1', examId);
    } catch {
      // ignore
    }
  };

  const selectedExam = useMemo(() => {
    return JEE_2028_EXAMS.find((e) => e.id === selectedExamId) || JEE_2028_EXAMS[0];
  }, [selectedExamId]);

  const timeUnits = useMemo(() => {
    return calculateTimeUnits(selectedExam.targetDate);
  }, [selectedExam.targetDate, currentTime]);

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
      id="jee-mains-2028-countdown-widget"
      className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-colors"
    >
      {/* Dynamic Ambient Background Glow */}
      <div className={`absolute top-0 right-0 w-80 h-48 bg-gradient-to-br ${selectedExam.accentColor.glow} blur-3xl pointer-events-none opacity-50 dark:opacity-30`} />

      {/* Header Banner */}
      <div className="p-5 pb-3 border-b border-slate-200/80 dark:border-slate-800/80 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white dark:bg-blue-500 dark:text-white flex items-center justify-center shadow-sm shrink-0">
              <GraduationCap className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                  JEE 2028 Countdown
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
                  NTA Target 2028
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                National Testing Agency · Joint Entrance Examination & IIT-JEE Roadmap
              </p>
            </div>
          </div>

          {/* Session Selector Buttons (Session 1, Session 2, JEE Advanced) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {JEE_2028_EXAMS.map((exam) => {
              const isSelected = exam.id === selectedExamId;
              return (
                <button
                  key={exam.id}
                  id={`btn-select-jee-${exam.id}`}
                  onClick={() => handleSelectExam(exam.id)}
                  className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg border transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 hover:border-slate-400 dark:hover:border-slate-500'
                  }`}
                >
                  {exam.shortTag}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Countdown Digits Display */}
      <div className="p-4 sm:p-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          
          {/* Active Session Title & Details */}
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
              ⏱ {selectedExam.duration} · {selectedExam.conductingBody}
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
            <div className="hidden sm:flex flex-col items-center justify-center p-2 sm:p-3.5 rounded-xl bg-blue-500/10 dark:bg-blue-500/10 border border-blue-500/30 min-w-[70px] text-center">
              <span className="font-mono text-xl sm:text-3xl font-black text-blue-600 dark:text-blue-400 tracking-tight animate-pulse">
                {String(timeUnits.seconds).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 mt-0.5">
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
              <strong className="text-slate-900 dark:text-slate-200">{timeUnits.totalDays}</strong> Days Remaining
            </span>
            <span className="hidden sm:inline-block text-slate-300 dark:text-slate-700">•</span>
            <span className="hidden sm:flex items-center gap-1.5 font-medium">
              <Target className="w-3.5 h-3.5 text-blue-500" />
              <strong className="text-slate-900 dark:text-slate-200">{timeUnits.totalHours.toLocaleString()}</strong> Target Study Window Hours
            </span>
          </div>

          <button
            type="button"
            id="btn-toggle-jee-syllabus"
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-1 font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>{showDetails ? 'Hide Syllabus & Blueprint' : 'View Syllabus & Blueprint'}</span>
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showDetails ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {/* Collapsible Syllabus & Exam Blueprint Drawer */}
        {showDetails && (
          <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 animate-in fade-in slide-in-from-top-2 duration-200 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                  {selectedExam.name} Exam Blueprint & Scope
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Official NTA Curriculum (Physics · Chemistry · Mathematics)
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-mono">
              <span className="font-bold text-slate-900 dark:text-white">Format: </span>
              {selectedExam.format}
            </div>

            {/* Subject High-Yield Breakdowns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {selectedExam.subjectBreakdown.map((sec, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-bold font-mono uppercase tracking-wider ${sec.color}`}>
                      {sec.subject}
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {sec.topics.map((topic, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-1.5 text-xs text-slate-700 dark:text-slate-300 leading-snug">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700/40 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span className="truncate">{selectedExam.stagePipeline}</span>
              <span className="shrink-0 font-semibold text-slate-700 dark:text-slate-300">Target JEE 2028</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
