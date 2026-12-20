import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar, 
  Target, 
  Flame, 
  ChevronRight, 
  BookOpen, 
  CheckCircle2,
  Stethoscope,
  HeartPulse,
  Activity,
  Sparkles,
  ShieldCheck,
  Dna
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export interface NEETExamInfo {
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
    weightage: string;
    color: string;
    topics: string[];
  }[];
}

export const NEET_2028_EXAMS: NEETExamInfo[] = [
  {
    id: 'neet-ug-2028-overall',
    name: 'NEET (UG) 2028',
    shortTag: 'NEET 2028 (UG)',
    fullName: 'National Eligibility cum Entrance Test (UG) 2028 · Medical Entrance',
    conductingBody: 'National Testing Agency (NTA) & NMC',
    targetDate: '2028-05-07T14:00:00+05:30', // First Sunday of May 2028 (14:00 - 17:20 IST)
    duration: '3 Hours 20 Minutes (200 Mins · 02:00 PM - 05:20 PM IST)',
    format: '720 Marks · 200 Questions (Attempt 180) · Pen & Paper OMR · +4 / -1 Marking',
    stagePipeline: 'NCERT 100% Mastery ➜ NEET (UG) 2028 OMR ➜ All India Merit Rank ➜ MCC Centralized AIQ (15%) & State (85%) MBBS/BDS Admissions (AIIMS, JIPMER, GMCs)',
    accentColor: {
      badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      border: 'border-emerald-500/30',
      glow: 'from-emerald-600/20 via-teal-500/10 to-transparent',
      text: 'text-emerald-600 dark:text-emerald-400',
      pill: 'bg-emerald-600 text-white',
    },
    subjectBreakdown: [
      {
        subject: 'Biology (Botany + Zoology)',
        weightage: '360 Marks (90 Qs)',
        color: 'text-emerald-500',
        topics: [
          'Genetics, Molecular Inheritance & Human Genome Project',
          'Human Physiology (Circulatory, Neural, Endocrine & Excretory)',
          'Cell Biology, Cell Cycle, Division & Biomolecules',
          'Plant Physiology, C3/C4 Photosynthesis & Respiration',
          'Biotechnology Principles, PCR & Recombinant DNA',
          'Ecology, Ecosystems, Biodiversity & Conservation',
        ],
      },
      {
        subject: 'Chemistry',
        weightage: '180 Marks (45 Qs)',
        color: 'text-teal-500',
        topics: [
          'Organic Reaction Mechanisms, Carbonyl Compounds & Amines',
          'Chemical Bonding, Hybridization & Molecular Orbital Theory',
          'Coordination Compounds, Isomerism & d-Block Elements',
          'Thermodynamics, Chemical Kinetics & Ionic Equilibrium',
          'Solutions, Colligative Properties & Electrochemistry',
        ],
      },
      {
        subject: 'Physics',
        weightage: '180 Marks (45 Qs)',
        color: 'text-sky-500',
        topics: [
          'Mechanics, Laws of Motion & Gravitation',
          'Ray & Wave Optics (Microscopes, Telescopes & Interference)',
          'Current Electricity, Magnetic Effects & EMI',
          'Thermodynamics, Heat Transfer & Kinetic Theory',
          'Modern Physics, Dual Nature & Semiconductor Electronics',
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

interface NEET2028CountdownWidgetProps {
  onSwitchToJEE?: () => void;
}

export const NEET2028CountdownWidget: React.FC<NEET2028CountdownWidgetProps> = ({ 
  onSwitchToJEE
}) => {
  const { settings } = useApp();

  const [selectedExamId, setSelectedExamId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('studytracker_selected_neet_2028_exam_v1');
      if (saved && NEET_2028_EXAMS.some(e => e.id === saved)) {
        return saved;
      }
      return 'neet-ug-2028-overall';
    } catch {
      return 'neet-ug-2028-overall';
    }
  });

  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  // 1-second live ticker with instant sync on visibility/tab restore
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
      localStorage.setItem('studytracker_selected_neet_2028_exam_v1', examId);
    } catch {
      // ignore
    }
  };

  const selectedExam = useMemo(() => {
    return NEET_2028_EXAMS.find((e) => e.id === selectedExamId) || NEET_2028_EXAMS[0];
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
      id="neet-2028-countdown-widget"
      className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-colors"
    >
      {/* Dynamic Ambient Background Glow */}
      <div className={`absolute top-0 right-0 w-80 h-48 bg-gradient-to-br ${selectedExam.accentColor.glow} blur-3xl pointer-events-none opacity-50 dark:opacity-30`} />

      {/* Header Banner */}
      <div className="p-5 pb-3 border-b border-slate-200/80 dark:border-slate-800/80 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white dark:bg-emerald-500 dark:text-white flex items-center justify-center shadow-sm shrink-0">
              <Stethoscope className="w-5 h-5 text-emerald-100" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                  NEET 2028 Countdown
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  NTA · NMC Target 2028
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                National Eligibility cum Entrance Test (UG) · All India Medical MBBS/BDS Gateway
              </p>
            </div>
          </div>

          {/* Single Stage OMR Badge */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-3 py-1.5 text-xs font-mono font-bold rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 shadow-xs">
              Pen & Paper OMR · May 7, 2028
            </span>
          </div>
        </div>
      </div>

      {/* Main Countdown Digits Display */}
      <div className="p-5 sm:p-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          {/* Active Track Title & Details */}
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
            <div className="hidden sm:flex flex-col items-center justify-center p-2 sm:p-3.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/10 border border-emerald-500/30 min-w-[70px] text-center">
              <span className="font-mono text-xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight animate-pulse">
                {String(timeUnits.seconds).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mt-0.5">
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
              <Target className="w-3.5 h-3.5 text-emerald-500" />
              <strong className="text-slate-900 dark:text-slate-200">{timeUnits.totalHours.toLocaleString()}</strong> Target Study Window Hours
            </span>
          </div>

          <button
            type="button"
            id="btn-toggle-neet-syllabus"
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            <span>{showDetails ? 'Hide Syllabus & Marking Scheme' : 'View Syllabus & Marking Scheme'}</span>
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
                  {selectedExam.name} Marking Scheme & High-Yield Blueprint
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Official NTA / NMC Medical Curriculum (Class 11 & 12 NCERT)
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-mono">
              <span className="font-bold text-slate-900 dark:text-white">Format & Pattern: </span>
              {selectedExam.format}
            </div>

            {/* Subject High-Yield Breakdowns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {selectedExam.subjectBreakdown.map((sec, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className={`text-xs font-bold font-mono uppercase tracking-wider ${sec.color}`}>
                      {sec.subject}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {sec.weightage}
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
              <span className="shrink-0 font-semibold text-slate-700 dark:text-slate-300">Target NEET 2028</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
