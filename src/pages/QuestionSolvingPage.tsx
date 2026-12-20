import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  BookmarkCheck, 
  RotateCcw, 
  PenTool, 
  BookOpen, 
  Award, 
  Timer, 
  Play, 
  Pause, 
  Layers, 
  Check, 
  Sparkles, 
  BarChart2, 
  Flame,
  AlertCircle,
  Database,
  Cloud,
  GraduationCap,
  RefreshCw,
  FolderOpen,
  ArrowRight,
  Clock,
  Target,
  FileQuestion,
  Filter,
  CheckCircle,
  LayoutGrid,
  Image as ImageIcon,
  Maximize2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INITIAL_QUESTIONS } from '../data/questionsData';
import { JEE_CHAPTERS, JEE_PYQ_ITEMS, JeeChapterInfo, JeePyqItem } from '../data/jeePyqDatabase';
import { 
  fetchJeePyqsFromDatabase, 
  seedPyqsToStorage, 
  recordUserPyqAttempt, 
  loadUserPyqAttempts, 
  UserPyqAttemptRecord 
} from '../lib/pyqStorageService';
import { QuestionItem, SubjectType, UserQuestionState, QuestionAttemptStatus } from '../types';
import { QuestionDiagram, FigureModal, hasQuestionDiagram } from '../components/questions/QuestionDiagram';
import { ScratchpadModal } from '../components/questions/ScratchpadModal';
import { FormulaSheetModal } from '../components/questions/FormulaSheetModal';
import { ScorecardModal } from '../components/questions/ScorecardModal';
import { soundManager } from '../utils/soundManager';

const STORAGE_KEY_STATES = 'studytracker_question_states_v2';

export const QuestionSolvingPage: React.FC = () => {
  const { settings, triggerCelebration, user } = useApp();

  // Navigation mode: 'menu' (the practice hub menu) vs 'solving' (active question solving screen)
  const [activeView, setActiveView] = useState<'menu' | 'solving'>('menu');

  // Practice tracks
  const [activeCatalogMode, setActiveCatalogMode] = useState<'chapterwise' | 'pyq' | 'simulation' | 'bookmarks'>('chapterwise');

  // Cloud database state
  const [cloudPyqs, setCloudPyqs] = useState<JeePyqItem[]>(JEE_PYQ_ITEMS);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);

  // Filters
  const [selectedSubject, setSelectedSubject] = useState<SubjectType | 'All'>('Physics');
  const [selectedChapterId, setSelectedChapterId] = useState<string | 'All'>('All');
  const [selectedClassLevel, setSelectedClassLevel] = useState<'All' | '11th' | '12th'>('All');
  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');

  // Load questions from local storage on mount
  useEffect(() => {
    let isMounted = true;
    async function loadDatabase() {
      try {
        const { pyqs, fromCloud } = await fetchJeePyqsFromDatabase();
        if (isMounted) {
          if (pyqs && pyqs.length > 0) {
            setCloudPyqs(pyqs);
          }
          setIsCloudSynced(fromCloud);
        }
      } catch (err) {
        console.error('Error loading pyqs from db:', err);
      }
    }
    loadDatabase();
    return () => { isMounted = false; };
  }, []);

  // Sync / Verify all PYQs in Local Device Storage
  const handleSeedDatabase = async () => {
    setIsSyncing(true);
    setSyncStatusMsg('Verifying questions in local device storage...');
    try {
      const res = await seedPyqsToStorage();
      setIsCloudSynced(true);
      setSyncStatusMsg(`Successfully verified ${res.count} questions in local storage!`);
      if (settings.soundEnabled) soundManager.playSuccess();
      setTimeout(() => setSyncStatusMsg(null), 3500);
    } catch {
      setSyncStatusMsg('Local question repository ready.');
      setTimeout(() => setSyncStatusMsg(null), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  // Combine JEE PYQs with standard initial question items
  const allAvailableQuestions: (QuestionItem | JeePyqItem)[] = [...cloudPyqs, ...INITIAL_QUESTIONS];

  // User responses dictionary: questionId -> UserQuestionState
  const [userStates, setUserStates] = useState<Record<string, UserQuestionState>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STATES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Persistent save
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATES, JSON.stringify(userStates));
    } catch (e) {
      console.error('Failed to save question states:', e);
    }
  }, [userStates]);

  // Compute question pool based on practice track and filters
  const filteredQuestions = allAvailableQuestions.filter((q) => {
    const pyq = q as JeePyqItem;

    // Track filter
    if (activeCatalogMode === 'pyq') {
      if (!pyq.year) return false;
      if (selectedYear !== 'All' && pyq.year !== selectedYear) return false;
    } else if (activeCatalogMode === 'bookmarks') {
      const s = userStates[q.id];
      if (!s?.isBookmarked && s?.selectedOptionId === q.correctOptionId) return false;
    } else if (activeCatalogMode === 'chapterwise') {
      if (selectedChapterId !== 'All' && pyq.chapterId !== selectedChapterId) return false;
      if (selectedClassLevel !== 'All' && pyq.chapterId) {
        const chInfo = JEE_CHAPTERS.find((c) => c.id === pyq.chapterId);
        if (chInfo && chInfo.classLevel !== selectedClassLevel) return false;
      }
    }

    // Subject filter
    if (selectedSubject !== 'All' && q.subject !== selectedSubject) return false;

    // Difficulty filter
    if (selectedDifficulty !== 'All' && q.difficulty !== selectedDifficulty) return false;

    return true;
  });

  // Current question index
  const [currentIndex, setCurrentIndex] = useState(0);

  // Timers
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [questionSeconds, setQuestionSeconds] = useState(0);

  // Modals & Tools
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [isFormulaSheetOpen, setIsFormulaSheetOpen] = useState(false);
  const [isScorecardOpen, setIsScorecardOpen] = useState(false);
  const [isFigureModalOpen, setIsFigureModalOpen] = useState(false);
  const [showExplanationAlways, setShowExplanationAlways] = useState(false);
  const [paletteMobileOpen, setPaletteMobileOpen] = useState(false);

  // Current active question
  const currentQuestion: (QuestionItem | JeePyqItem) | undefined = 
    filteredQuestions[currentIndex] || filteredQuestions[0];

  const currentState: UserQuestionState = currentQuestion ? (userStates[currentQuestion.id] || {
    selectedOptionId: undefined,
    isMarkedForReview: false,
    isAnswerChecked: false,
    timeSpentSeconds: 0,
    isBookmarked: false,
    status: 'not_visited',
  }) : {
    isMarkedForReview: false,
    isAnswerChecked: false,
    timeSpentSeconds: 0,
    isBookmarked: false,
    status: 'not_visited',
  };

  // Mark as visited when viewing in solving mode
  useEffect(() => {
    if (activeView !== 'solving' || !currentQuestion) return;
    setUserStates((prev) => {
      const existing = prev[currentQuestion.id];
      if (!existing || existing.status === 'not_visited') {
        return {
          ...prev,
          [currentQuestion.id]: {
            selectedOptionId: undefined,
            isMarkedForReview: false,
            isAnswerChecked: false,
            timeSpentSeconds: 0,
            isBookmarked: false,
            ...existing,
            status: existing?.selectedOptionId 
              ? (existing.isMarkedForReview ? 'answered_and_marked' : 'answered') 
              : 'not_answered',
          },
        };
      }
      return prev;
    });
    setQuestionSeconds(0);
  }, [currentIndex, currentQuestion?.id, activeView]);

  // Timer Tick
  useEffect(() => {
    if (!isTimerRunning || activeView !== 'solving') return;
    const interval = setInterval(() => {
      setTotalSeconds((t) => t + 1);
      setQuestionSeconds((q) => q + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, activeView]);

  // Format time (MM:SS)
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  // Keyboard shortcut listener
  useEffect(() => {
    if (activeView !== 'solving') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isScratchpadOpen || isFormulaSheetOpen || isScorecardOpen || isFigureModalOpen) return;
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (!currentQuestion) return;

      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        handleSelectOption(key);
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        const optionMap: Record<string, string> = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
        handleSelectOption(optionMap[e.key]);
      } else if (e.key === 'ArrowRight') {
        handleNextQuestion();
      } else if (e.key === 'ArrowLeft') {
        handlePrevQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentQuestion, isScratchpadOpen, isFormulaSheetOpen, isScorecardOpen, activeView]);

  // Option selection handler
  const handleSelectOption = (optionId: string) => {
    if (!currentQuestion) return;
    if (settings.soundEnabled) soundManager.playClick();

    const isCorrect = optionId === currentQuestion.correctOptionId;

    setUserStates((prev) => {
      const existing = prev[currentQuestion.id] || {
        isMarkedForReview: false,
        isAnswerChecked: false,
        timeSpentSeconds: 0,
        isBookmarked: false,
        status: 'not_answered',
      };

      const newStatus: QuestionAttemptStatus = existing.isMarkedForReview ? 'answered_and_marked' : 'answered';

      return {
        ...prev,
        [currentQuestion.id]: {
          ...existing,
          selectedOptionId: optionId,
          status: newStatus,
        },
      };
    });

    const pyq = currentQuestion as JeePyqItem;
    recordUserPyqAttempt(user?.id || null, {
      questionId: currentQuestion.id,
      selectedOptionId: optionId,
      isCorrect,
      timeSpentSeconds: questionSeconds,
      timestamp: new Date().toISOString(),
      chapterId: pyq.chapterId || 'general',
      subject: currentQuestion.subject,
    });
  };

  // Clear response
  const handleClearResponse = () => {
    if (!currentQuestion) return;
    if (settings.soundEnabled) soundManager.playClick();

    setUserStates((prev) => {
      const existing = prev[currentQuestion.id];
      if (!existing) return prev;

      const newStatus: QuestionAttemptStatus = existing.isMarkedForReview ? 'marked_for_review' : 'not_answered';

      return {
        ...prev,
        [currentQuestion.id]: {
          ...existing,
          selectedOptionId: undefined,
          isAnswerChecked: false,
          status: newStatus,
        },
      };
    });
  };

  // Toggle Mark for Review
  const handleToggleMarkForReview = () => {
    if (!currentQuestion) return;
    if (settings.soundEnabled) soundManager.playClick();

    setUserStates((prev) => {
      const existing = prev[currentQuestion.id] || {
        selectedOptionId: undefined,
        isAnswerChecked: false,
        timeSpentSeconds: 0,
        isBookmarked: false,
        status: 'not_answered',
        isMarkedForReview: false,
      };

      const willBeMarked = !existing.isMarkedForReview;
      let newStatus: QuestionAttemptStatus;

      if (willBeMarked) {
        newStatus = existing.selectedOptionId ? 'answered_and_marked' : 'marked_for_review';
      } else {
        newStatus = existing.selectedOptionId ? 'answered' : 'not_answered';
      }

      return {
        ...prev,
        [currentQuestion.id]: {
          ...existing,
          isMarkedForReview: willBeMarked,
          status: newStatus,
        },
      };
    });
  };

  // Check Answer
  const handleCheckAnswer = () => {
    if (!currentQuestion || !currentState.selectedOptionId) return;

    setUserStates((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...(prev[currentQuestion.id] || currentState),
        isAnswerChecked: true,
      },
    }));

    const isCorrect = currentState.selectedOptionId === currentQuestion.correctOptionId;
    if (settings.soundEnabled) {
      if (isCorrect) {
        soundManager.playSuccess();
      } else {
        soundManager.playError();
      }
    }

    if (isCorrect) {
      triggerCelebration();
    }
  };

  // Bookmark toggle
  const handleToggleBookmark = () => {
    if (!currentQuestion) return;
    if (settings.soundEnabled) soundManager.playClick();

    setUserStates((prev) => {
      const existing = prev[currentQuestion.id] || {
        selectedOptionId: undefined,
        isMarkedForReview: false,
        isAnswerChecked: false,
        timeSpentSeconds: 0,
        isBookmarked: false,
        status: 'not_answered',
      };

      return {
        ...prev,
        [currentQuestion.id]: {
          ...existing,
          isBookmarked: !existing.isBookmarked,
        },
      };
    });
  };

  // Navigation handlers
  const handleNextQuestion = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      if (settings.soundEnabled) soundManager.playClick();
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      if (settings.soundEnabled) soundManager.playClick();
    }
  };

  const handleJumpToQuestion = (idx: number) => {
    if (idx >= 0 && idx < filteredQuestions.length) {
      setCurrentIndex(idx);
      setPaletteMobileOpen(false);
      if (settings.soundEnabled) soundManager.playClick();
    }
  };

  // Launch solvers from Menu
  const launchPracticeMode = (
    mode: 'chapterwise' | 'pyq' | 'simulation' | 'bookmarks', 
    subject?: SubjectType, 
    chapterId?: string
  ) => {
    setActiveCatalogMode(mode);
    if (subject) setSelectedSubject(subject);
    if (chapterId) setSelectedChapterId(chapterId);
    setCurrentIndex(0);
    setActiveView('solving');
    if (settings.soundEnabled) soundManager.playClick();
  };

  // Reset practice
  const handleResetPractice = () => {
    if (window.confirm('Reset all responses in this practice set?')) {
      setUserStates({});
      localStorage.removeItem(STORAGE_KEY_STATES);
      setCurrentIndex(0);
      setTotalSeconds(0);
      setQuestionSeconds(0);
      if (settings.soundEnabled) soundManager.playClick();
    }
  };

  // Status badge styling
  const getStatusBadge = (status: QuestionAttemptStatus) => {
    switch (status) {
      case 'answered':
        return 'bg-emerald-500 text-white border-emerald-600 shadow-sm';
      case 'answered_and_marked':
        return 'bg-purple-600 text-white border-purple-700 relative after:content-[""] after:w-2 after:h-2 after:bg-amber-400 after:rounded-full after:absolute after:-top-0.5 after:-right-0.5';
      case 'marked_for_review':
        return 'bg-purple-500/20 text-purple-600 dark:text-purple-300 border-purple-500';
      case 'not_answered':
        return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40';
      case 'not_visited':
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
  };

  // Metrics for menu & top bar
  const totalCount = filteredQuestions.length;
  let answeredCount = 0;
  let markedCount = 0;
  let notAnsweredCount = 0;
  let notVisitedCount = 0;
  let correctAttemptsCount = 0;
  let bookmarkedCount = 0;

  allAvailableQuestions.forEach((q) => {
    const s = userStates[q.id];
    if (s?.selectedOptionId) {
      if (s.selectedOptionId === q.correctOptionId) correctAttemptsCount++;
    }
    if (s?.isBookmarked) bookmarkedCount++;
  });

  filteredQuestions.forEach((q) => {
    const s = userStates[q.id]?.status || 'not_visited';
    if (s === 'answered' || s === 'answered_and_marked') answeredCount++;
    if (s === 'marked_for_review' || s === 'answered_and_marked') markedCount++;
    if (s === 'not_answered') notAnsweredCount++;
    if (s === 'not_visited') notVisitedCount++;
  });

  const totalAttemptedGlobal = (Object.values(userStates) as UserQuestionState[]).filter((s) => s.selectedOptionId).length;
  const overallAccuracy = totalAttemptedGlobal > 0 ? Math.round((correctAttemptsCount / totalAttemptedGlobal) * 100) : 0;

  // Chapters for current subject
  const currentSubjectChapters = JEE_CHAPTERS.filter((c) => 
    selectedSubject === 'All' ? true : c.subject === selectedSubject
  );

  // =========================================================================
  // VIEW 1: THE QUESTION SOLVING MENU / HUB
  // =========================================================================
  if (activeView === 'menu') {
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Menu Hero Banner with Local Storage Telemetry */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-indigo-950/20 via-white/80 dark:via-slate-900/90 to-purple-950/20 backdrop-blur-md p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4" />
                  ACADEMIC PROBLEM SOLVER & CBT ARENA
                </span>
                <span className="flex items-center gap-1 text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Local Device Storage • 100% Offline
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Practice & Master Academic Problems
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Choose a targeted practice track below to drill concepts topic-by-topic, tackle genuine JEE Mains Past Year Questions with official shift grading, or launch full exam simulation.
              </p>
            </div>

            {/* Overall Quick Performance Telemetry */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
              <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/80 shadow-xs">
                <div className="text-[11px] font-mono text-slate-500 uppercase">Questions Solved</div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                  {totalAttemptedGlobal}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/80 shadow-xs">
                <div className="text-[11px] font-mono text-slate-500 uppercase">Net Accuracy</div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {overallAccuracy}%
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/80 shadow-xs flex flex-col justify-between">
                <div className="text-[11px] font-mono text-slate-500 uppercase">Local Storage</div>
                <button
                  onClick={handleSeedDatabase}
                  disabled={isSyncing}
                  className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition disabled:opacity-50"
                  title="Verify questions cached in local storage without any database"
                >
                  <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'Verifying...' : 'Verify Cache'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            THE CORE MENU OPTIONS [WIDGETS]
           ========================================================================= */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-mono uppercase tracking-widest font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-500" />
              SELECT PRACTICE TRACK
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              {allAvailableQuestions.length} Questions in Active Library
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* WIDGET 1: CHAPTERWISE PRACTICE */}
            <div className="group relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all flex flex-col justify-between overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none group-hover:scale-150 transition-transform" />

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20 group-hover:scale-110 transition-transform">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
                    28+ Chapters
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    Chapterwise Practice
                  </h3>
                  <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mt-0.5">
                    Concept Drilling & Topic Mastery
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Practice curated problems organized strictly chapter by chapter across Physics, Chemistry, and Mathematics for Class 11th and 12th. Master core principles with detailed step-by-step derivations.
                </p>

                {/* Feature Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                    Physics Mechanics
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                    Physical & Organic Chem
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                    Calculus & Vectors
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800/80 mt-6 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  {currentSubjectChapters.length} Chapters in {selectedSubject}
                </span>

                <button
                  onClick={() => launchPracticeMode('chapterwise')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 group-hover:translate-x-0.5 transition-all"
                >
                  <span>Explore Chapters & Practice</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* WIDGET 2: PYQ PRACTICE (JEE MAINS) */}
            <div className="group relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-amber-500/50 dark:hover:border-amber-500/50 transition-all flex flex-col justify-between overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none group-hover:scale-150 transition-transform" />

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                    2024 & 2023 Shifts
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    PYQ Practice (JEE Mains)
                  </h3>
                  <p className="text-xs font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                    Official NTA Past Year Questions
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Solve real questions from recent JEE Main test shifts (January & April sessions). Filter by specific year or chapter and practice with exact NTA marking scheme (+4.0 for correct, -1.0 for wrong).
                </p>

                {/* Feature Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                    Jan 27 Shift 1
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                    Jan 31 Shift 2
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                    Apr 5 Shift 1
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800/80 mt-6 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  {cloudPyqs.length} PYQs in Cloud DB
                </span>

                <button
                  onClick={() => launchPracticeMode('pyq')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-md shadow-amber-600/20 group-hover:translate-x-0.5 transition-all"
                >
                  <span>Launch PYQ Practice</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* WIDGET 3: CBT EXAM SIMULATION */}
            <div className="group relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-purple-500/50 dark:hover:border-purple-500/50 transition-all flex flex-col justify-between overflow-hidden">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-500/20 group-hover:scale-110 transition-transform">
                    <Timer className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60">
                    Exam Simulation
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                    CBT Exam Simulation
                  </h3>
                  <p className="text-xs font-mono text-purple-600 dark:text-purple-400 mt-0.5">
                    Timed CBT Testing Environment
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Experience authentic computer-based test conditions with strict per-question timing, unvisited/answered question palette tracking, and complete final scorecard evaluation.
                </p>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800/80 mt-6 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  Full Set Simulation
                </span>

                <button
                  onClick={() => launchPracticeMode('simulation')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 shadow-md shadow-purple-600/20 group-hover:translate-x-0.5 transition-all"
                >
                  <span>Start Timed Simulation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* WIDGET 4: REVISION & BOOKMARKS QUEUE */}
            <div className="group relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-sky-500/50 dark:hover:border-sky-500/50 transition-all flex flex-col justify-between overflow-hidden">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-sky-500/20 group-hover:scale-110 transition-transform">
                    <BookmarkCheck className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60">
                    {bookmarkedCount} Bookmarked
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    Revision & Saved Queue
                  </h3>
                  <p className="text-xs font-mono text-sky-600 dark:text-sky-400 mt-0.5">
                    Targeted Weak-Area Revision
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Instantly review and retry challenging problems you've bookmarked or flagged during practice to iron out conceptual pitfalls and prevent negative marking.
                </p>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800/80 mt-6 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  {bookmarkedCount} Saved Questions
                </span>

                <button
                  onClick={() => launchPracticeMode('bookmarks')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 shadow-md shadow-sky-600/20 group-hover:translate-x-0.5 transition-all"
                >
                  <span>Review Saved Items</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CHAPTER EXPLORER GRID (Quick Chapter Launch Directly from Menu)
           ========================================================================= */}
        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/60 dark:border-slate-800/80">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-indigo-500" />
                Browse JEE Mains Chapters Directly
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any chapter to launch instant focused drilling
              </p>
            </div>

            {/* Subject Selector Tabs */}
            <div className="flex items-center gap-1.5">
              {(['Physics', 'Chemistry', 'Mathematics'] as const).map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    selectedSubject === sub
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          {/* Chapter Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {currentSubjectChapters.map((ch) => {
              const chQuestions = allAvailableQuestions.filter((q) => (q as JeePyqItem).chapterId === ch.id);
              const chCount = chQuestions.length;

              return (
                <div
                  key={ch.id}
                  onClick={() => launchPracticeMode('chapterwise', ch.subject, ch.id)}
                  className="cursor-pointer group p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950/60 hover:border-indigo-500/40 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/20 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {ch.classLevel}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                        ch.weightage === 'High' 
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20' 
                          : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                      }`}>
                        {ch.weightage} Weightage
                      </span>
                    </div>

                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {ch.name}
                    </h4>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {ch.description}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">{chCount} Questions</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      Solve <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE QUESTION SOLVING SCREEN
  // =========================================================================
  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Top Banner: Breadcrumb, Return to Menu, and Control Bar */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Breadcrumb & Navigation Back to Menu */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <button
                onClick={() => {
                  setActiveView('menu');
                  if (settings.soundEnabled) soundManager.playClick();
                }}
                className="flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Practice Menu
              </button>
              <span>/</span>
              <span className="capitalize font-semibold text-slate-800 dark:text-slate-200">
                {activeCatalogMode === 'chapterwise' 
                  ? 'Chapterwise Practice' 
                  : activeCatalogMode === 'pyq' 
                  ? 'JEE Mains PYQs' 
                  : activeCatalogMode === 'simulation' 
                  ? 'CBT Simulation' 
                  : 'Revision Queue'}
              </span>
              <span>•</span>
              <span className="text-slate-400">
                {selectedSubject}
              </span>
            </div>

            {/* Quick Track Switcher Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                onClick={() => {
                  setActiveCatalogMode('chapterwise');
                  setCurrentIndex(0);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                  activeCatalogMode === 'chapterwise'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Chapterwise Practice
              </button>

              <button
                onClick={() => {
                  setActiveCatalogMode('pyq');
                  setCurrentIndex(0);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                  activeCatalogMode === 'pyq'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                PYQs (JEE Mains)
              </button>

              <button
                onClick={() => {
                  setActiveCatalogMode('bookmarks');
                  setCurrentIndex(0);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                  activeCatalogMode === 'bookmarks'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Saved Queue ({bookmarkedCount})
              </button>
            </div>
          </div>

          {/* Right Header Controls: Mode Toggle, Timer, Tools */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Live Question & Overall Timer */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 font-mono text-xs">
              <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Timer className="w-3.5 h-3.5 text-indigo-500" />
                <span>Q:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {formatTime(questionSeconds)}
                </span>
              </div>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <span>Total:</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {formatTime(totalSeconds)}
                </span>
              </div>
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ml-1 transition"
                title={isTimerRunning ? 'Pause Timer' : 'Resume Timer'}
              >
                {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 text-emerald-500" />}
              </button>
            </div>

            {/* Quick Tools: Figure (Only if current question has diagram!) */}
            {hasQuestionDiagram(currentQuestion?.diagramType) && (
              <button
                onClick={() => setIsFigureModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-semibold transition shadow-xs animate-fadeIn"
                title="Figure"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Figure</span>
              </button>
            )}

            {/* Quick Tools: Scratchpad */}
            <button
              onClick={() => setIsScratchpadOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:bg-sky-500/10 hover:border-sky-500/30 hover:text-sky-600 dark:hover:text-sky-400 text-xs font-medium text-slate-700 dark:text-slate-300 transition"
              title="Open Scratchpad"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Rough Sheet</span>
            </button>

            {/* Formula Cheatsheet */}
            <button
              onClick={() => setIsFormulaSheetOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:bg-purple-500/10 hover:border-purple-500/30 hover:text-purple-600 dark:hover:text-purple-400 text-xs font-medium text-slate-700 dark:text-slate-300 transition"
              title="Formulas & Constants"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Formulas</span>
            </button>

            {/* Finish Test / View Scorecard */}
            <button
              onClick={() => setIsScorecardOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-sm shadow-indigo-500/20 transition transform hover:-translate-y-0.5"
            >
              <Award className="w-3.5 h-3.5" />
              Finish & Review
            </button>
          </div>
        </div>

        {/* Secondary Filter Bar */}
        <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Subject Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Physics', 'Chemistry', 'Mathematics'] as const).map((sub) => (
              <button
                key={sub}
                onClick={() => {
                  setSelectedSubject(sub);
                  setSelectedChapterId('All');
                  setCurrentIndex(0);
                  if (settings.soundEnabled) soundManager.playClick();
                }}
                className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                  selectedSubject === sub
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {sub}
              </button>
            ))}

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />

            {/* Difficulty Filter */}
            <div className="flex items-center gap-1">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => {
                    setSelectedDifficulty(diff);
                    setCurrentIndex(0);
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition ${
                    selectedDifficulty === diff
                      ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Chapter Selector Dropdown (When in chapterwise mode) */}
          {activeCatalogMode === 'chapterwise' && (
            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-mono text-[11px] hidden sm:inline">Chapter:</span>
              <select
                value={selectedChapterId}
                onChange={(e) => {
                  setSelectedChapterId(e.target.value);
                  setCurrentIndex(0);
                  if (settings.soundEnabled) soundManager.playClick();
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 max-w-[220px] sm:max-w-[280px] truncate focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Chapters ({currentSubjectChapters.length})</option>
                {currentSubjectChapters.map((ch) => {
                  const chCount = allAvailableQuestions.filter((p) => (p as JeePyqItem).chapterId === ch.id).length;
                  return (
                    <option key={ch.id} value={ch.id}>
                      {ch.name} ({chCount} Qs)
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Year Selector Dropdown (When in PYQ mode) */}
          {activeCatalogMode === 'pyq' && (
            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-mono text-[11px] hidden sm:inline">Exam Year:</span>
              <div className="flex items-center gap-1">
                {(['All', 2024, 2023] as const).map((yr) => (
                  <button
                    key={yr}
                    onClick={() => {
                      setSelectedYear(yr);
                      setCurrentIndex(0);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition ${
                      selectedYear === yr
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Two-Column Solving Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT / CENTER: Question Statement & Interactive Options */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          {currentQuestion ? (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm overflow-hidden transition-all">
              {/* Question Header Card */}
              <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Question Number Badge */}
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-mono font-bold text-xs">
                    Q {currentIndex + 1} of {totalCount}
                  </span>

                  {/* Subject Tag */}
                  <span className="px-2.5 py-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs">
                    {currentQuestion.subject}
                  </span>

                  {/* Chapter Pill */}
                  {(currentQuestion as JeePyqItem).chapter && (
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60">
                      {(currentQuestion as JeePyqItem).chapter}
                    </span>
                  )}

                  {/* Subtopic */}
                  {currentQuestion.subtopic && (
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden md:inline">
                      {currentQuestion.subtopic}
                    </span>
                  )}

                  {/* Difficulty Tag */}
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-semibold ${
                      currentQuestion.difficulty === 'Easy'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : currentQuestion.difficulty === 'Medium'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {currentQuestion.difficulty}
                  </span>

                  {/* Exam Tag */}
                  {currentQuestion.examTag && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 font-semibold">
                      {currentQuestion.examTag}
                    </span>
                  )}
                </div>

                {/* Question Score & Bookmark & Figure */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="text-xs font-mono">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">+{currentQuestion.marks}.0</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-rose-500 font-bold">-{currentQuestion.negativeMarks}.0</span>
                  </div>

                  {/* Figure Trigger Button - Shown ONLY when diagram is present! */}
                  {hasQuestionDiagram(currentQuestion.diagramType) && (
                    <button
                      onClick={() => setIsFigureModalOpen(true)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-indigo-500/40 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 font-mono text-xs font-bold transition shadow-xs"
                      title="Figure"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Figure</span>
                    </button>
                  )}

                  {/* Bookmark Toggle */}
                  <button
                    onClick={handleToggleBookmark}
                    className={`p-1.5 rounded-lg border transition ${
                      currentState.isBookmarked
                        ? 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-amber-500 border-transparent'
                    }`}
                    title={currentState.isBookmarked ? 'Bookmarked' : 'Bookmark Question'}
                  >
                    {currentState.isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4 fill-amber-500 text-amber-500" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Question Statement Body */}
              <div className="p-5 sm:p-7 space-y-4">
                <div className="text-sm sm:text-base leading-relaxed font-medium text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-500/20">
                  {currentQuestion.prompt}
                </div>

                {/* Figure / Diagram section - Strictly rendered ONLY if diagram is present in question! */}
                {hasQuestionDiagram(currentQuestion.diagramType) && (
                  <QuestionDiagram
                    type={currentQuestion.diagramType}
                    onToggleExpand={() => setIsFigureModalOpen(true)}
                  />
                )}

                {/* Multiple Choice Options List */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
                    <span>SELECT ONE OPTION</span>
                    <span className="hidden sm:inline">Use keys [A], [B], [C], [D] or [1-4]</span>
                  </div>

                  {currentQuestion.options.map((option) => {
                    const isSelected = currentState.selectedOptionId === option.id;
                    const isChecked = currentState.isAnswerChecked;
                    const isCorrect = currentQuestion.correctOptionId === option.id;

                    let optionClasses = 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200';
                    let badgeClasses = 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300';

                    if (isChecked) {
                      if (isCorrect) {
                        optionClasses = 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200 shadow-sm shadow-emerald-500/10';
                        badgeClasses = 'bg-emerald-600 text-white font-bold';
                      } else if (isSelected && !isCorrect) {
                        optionClasses = 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/30 text-rose-950 dark:text-rose-200';
                        badgeClasses = 'bg-rose-600 text-white font-bold';
                      }
                    } else if (isSelected) {
                      optionClasses = 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/40 text-slate-900 dark:text-slate-100 shadow-sm shadow-indigo-600/10 ring-1 ring-indigo-500/30';
                      badgeClasses = 'bg-indigo-600 text-white font-bold';
                    }

                    return (
                      <div
                        key={option.id}
                        onClick={() => handleSelectOption(option.id)}
                        className={`group cursor-pointer rounded-xl border p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-all transform active:scale-[0.99] ${optionClasses}`}
                      >
                        <div className="flex items-center gap-3.5 flex-1 min-w-0">
                          {/* Option Badge */}
                          <div
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-mono font-bold text-xs sm:text-sm shrink-0 transition-colors ${badgeClasses}`}
                          >
                            {option.id}
                          </div>

                          {/* Option Text & Formula */}
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 flex-1 min-w-0">
                            <span className="text-xs sm:text-sm font-medium leading-snug">
                              {option.text}
                            </span>
                            {option.mathExpression && option.mathExpression !== option.text && (
                              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 bg-white/70 dark:bg-slate-800/80 px-2 py-0.5 rounded border border-slate-200/60 dark:border-slate-700/60 self-start sm:self-auto">
                                {option.mathExpression}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right Selection Indicator */}
                        <div className="shrink-0 flex items-center">
                          {isChecked && isCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          )}
                          {isChecked && isSelected && !isCorrect && (
                            <XCircle className="w-5 h-5 text-rose-500" />
                          )}
                          {!isChecked && (
                            <div
                              className={`w-5 h-5 rounded-full border flex items-center justify-center transition ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-600 text-white'
                                  : 'border-slate-300 dark:border-slate-700 group-hover:border-slate-400'
                              }`}
                            >
                              {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Card */}
                {(currentState.isAnswerChecked || showExplanationAlways) && (
                  <div className="mt-6 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-slate-950/80 p-5 space-y-3.5 animate-fadeIn">
                    <div className="flex items-center justify-between pb-3 border-b border-indigo-200/60 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          <HelpCircle className="w-4 h-4" />
                        </div>
                        <h4 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                          Step-by-Step Mathematical Solution
                        </h4>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          Correct Choice:
                        </span>
                        <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-emerald-500 text-white">
                          ({currentQuestion.correctOptionId})
                        </span>
                      </div>
                    </div>

                    {/* Concept */}
                    <div>
                      <span className="text-[11px] uppercase font-mono tracking-wider font-semibold text-indigo-600 dark:text-indigo-400 block mb-0.5">
                        Core Examination Concept
                      </span>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        {currentQuestion.explanation.concept}
                      </p>
                    </div>

                    {/* Formula Used */}
                    {currentQuestion.explanation.formulaUsed && (
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-800 font-mono text-xs text-indigo-700 dark:text-indigo-300">
                        {currentQuestion.explanation.formulaUsed}
                      </div>
                    )}

                    {/* Step-by-Step Derivation */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] uppercase font-mono tracking-wider font-semibold text-slate-500 dark:text-slate-400 block">
                        Detailed Mathematical Steps
                      </span>
                      <div className="space-y-1.5">
                        {currentQuestion.explanation.steps.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            <span className="font-mono text-indigo-500 font-semibold shrink-0 mt-0.5">
                              {idx + 1}.
                            </span>
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Key Exam Takeaway */}
                    {currentQuestion.explanation.keyTakeaway && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-semibold">Examiner Tip & Pitfall: </strong>
                          {currentQuestion.explanation.keyTakeaway}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Action Bar */}
              <div className="px-3.5 sm:px-5 py-3 sm:py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                {/* Left Action Buttons */}
                <div className="flex items-center justify-between sm:justify-start gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 scrollbar-none">
                  <button
                    onClick={handlePrevQuestion}
                    disabled={currentIndex === 0}
                    className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-700 transition min-h-[40px] shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>

                  <button
                    onClick={handleClearResponse}
                    disabled={!currentState.selectedOptionId}
                    className="flex items-center justify-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:text-rose-500 hover:border-rose-300 dark:hover:border-rose-800 transition min-h-[40px] shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>

                  {/* Mobile Question Palette Drawer Trigger */}
                  <button
                    onClick={() => setPaletteMobileOpen(!paletteMobileOpen)}
                    className="lg:hidden flex items-center justify-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 min-h-[40px] shrink-0"
                  >
                    <BarChart2 className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Grid ({currentIndex + 1}/{totalCount})</span>
                  </button>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center justify-end gap-1.5 sm:gap-2">
                  <button
                    onClick={handleToggleMarkForReview}
                    className={`flex items-center justify-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold border transition min-h-[40px] shrink-0 ${
                      currentState.isMarkedForReview
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30 hover:bg-purple-500/20'
                    }`}
                  >
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{currentState.isMarkedForReview ? 'Marked' : 'Review Later'}</span>
                    <span className="sm:hidden">{currentState.isMarkedForReview ? 'Marked' : 'Review'}</span>
                  </button>

                  {/* Check Answer Button */}
                  {!currentState.isAnswerChecked ? (
                    <button
                      onClick={handleCheckAnswer}
                      disabled={!currentState.selectedOptionId}
                      className="flex items-center justify-center gap-1 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 dark:hover:bg-white transition min-h-[40px] shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Check</span>
                    </button>
                  ) : null}

                  {/* Save & Next */}
                  <button
                    onClick={handleNextQuestion}
                    disabled={currentIndex === totalCount - 1}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20 transition min-h-[40px]"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-1" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No questions found matching the selected track filters.
              </p>
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => {
                    setSelectedSubject('All');
                    setSelectedChapterId('All');
                    setSelectedClassLevel('All');
                    setSelectedYear('All');
                    setSelectedDifficulty('All');
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition"
                >
                  Reset All Filters
                </button>
                <button
                  onClick={() => setActiveView('menu')}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  Return to Menu
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Question Status Matrix & Palette Panel */}
        <div
          className={`lg:col-span-4 xl:col-span-3 space-y-4 ${
            paletteMobileOpen ? 'block fixed inset-0 z-40 p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto' : 'hidden lg:block'
          }`}
        >
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 space-y-4 relative">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-xs uppercase font-mono tracking-wider text-slate-700 dark:text-slate-200">
                  Question Palette
                </h3>
                <p className="text-[11px] text-slate-400">
                  Click any number to jump instantly
                </p>
              </div>

              {paletteMobileOpen && (
                <button
                  onClick={() => setPaletteMobileOpen(false)}
                  className="lg:hidden p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400"
                >
                  Close
                </button>
              )}
            </div>

            {/* Matrix Legend */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400 pb-2 border-b border-slate-200/60 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold">✓</span>
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-rose-500/20 border border-rose-500/50" />
                <span>Not Answered ({notAnsweredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-purple-500/30 border border-purple-500" />
                <span>Marked ({markedCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
                <span>Not Visited ({notVisitedCount})</span>
              </div>
            </div>

            {/* Question Number Matrix Grid */}
            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 max-h-[300px] overflow-y-auto p-1">
              {filteredQuestions.map((q, idx) => {
                const s = userStates[q.id]?.status || 'not_visited';
                const isCurrent = idx === currentIndex;
                const badgeStyle = getStatusBadge(s);

                return (
                  <button
                    key={q.id}
                    onClick={() => handleJumpToQuestion(idx)}
                    className={`h-9 rounded-xl font-mono text-xs font-bold border transition-all flex items-center justify-center relative transform hover:scale-105 ${badgeStyle} ${
                      isCurrent ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900 scale-105' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Quick Stats Summary Card */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 text-xs space-y-2">
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-500">Attempt Rate:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {Math.round((answeredCount / Math.max(totalCount, 1)) * 100)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(answeredCount / Math.max(totalCount, 1)) * 100}%` }}
                />
              </div>
            </div>

            {/* Return to Menu Button */}
            <div className="pt-2 space-y-2">
              <button
                onClick={() => {
                  setActiveView('menu');
                  if (settings.soundEnabled) soundManager.playClick();
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                Change Track / Menu
              </button>

              <button
                onClick={handleResetPractice}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset & Restart Set
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Auxiliary Modals */}
      <ScratchpadModal
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
      />

      <FormulaSheetModal
        isOpen={isFormulaSheetOpen}
        onClose={() => setIsFormulaSheetOpen(false)}
        defaultSubject={currentQuestion?.subject}
      />

      <ScorecardModal
        isOpen={isScorecardOpen}
        onClose={() => setIsScorecardOpen(false)}
        questions={filteredQuestions}
        userStates={userStates}
        totalSecondsElapsed={totalSeconds}
        onRestartPractice={handleResetPractice}
      />

      <FigureModal
        isOpen={isFigureModalOpen}
        onClose={() => setIsFigureModalOpen(false)}
        type={currentQuestion?.diagramType}
      />
    </div>
  );
};
