import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  CalendarDays, 
  BarChart3, 
  Settings as SettingsIcon, 
  User as UserIcon, 
  Flame, 
  ShieldCheck,
  Palette, 
  Sun, 
  Moon,
  Zap, 
  Menu, 
  X, 
  RefreshCw,
  LogOut,
  Sparkles,
  ChevronDown,
  Volume2,
  VolumeX,
  Compass,
  BookOpenCheck,
  Award,
  PictureInPicture2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTimer } from '../context/TimerContext';
import { ThemeType } from '../types';
import { soundManager } from '../utils/soundManager';

export type PageTab = 'dashboard' | 'questions' | 'history' | 'analytics' | 'profile' | 'settings' | 'auth' | 'admin';

export const Navbar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    user, 
    firebaseUser,
    isAdmin,
    setShowAuthModal, 
    setAuthMode, 
    logout, 
    settings, 
    updateSettings, 
    currentQuote, 
    refreshQuote, 
    streak,
    triggerCelebration
  } = useApp();

  const {
    mode: timerMode,
    secondsLeft,
    stopwatchSeconds,
    initialCountdownSeconds,
    isRunning: isTimerRunning,
    isPipMode,
    togglePipMode,
    isNativePiPActive,
    selectedSubject: timerSubject
  } = useTimer();

  const isTimerActive = isTimerRunning || stopwatchSeconds > 0 || secondsLeft < initialCountdownSeconds;

  const formatTimerShort = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [quoteExpandedMobile, setQuoteExpandedMobile] = useState(false);

  const isAuthenticated = Boolean(firebaseUser || (!user.isGuest && user.email));

  const navItems: { id: PageTab; label: string; shortLabel: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'questions', label: 'Question Solving', shortLabel: 'Solve', icon: BookOpenCheck },
    { id: 'history', label: 'History & Logs', shortLabel: 'History', icon: CalendarDays },
    { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: BarChart3 },
    ...(isAdmin ? [{ id: 'admin' as PageTab, label: 'Admin Panel', shortLabel: 'Admin', icon: ShieldCheck }] : []),
    { id: 'settings', label: 'Theme & Settings', shortLabel: 'Themes', icon: Palette },
    { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: UserIcon },
  ];

  // Mobile bottom bar items
  const mobileBottomItems: { id: PageTab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'questions', label: 'Solve', icon: BookOpenCheck },
    { id: 'history', label: 'History', icon: CalendarDays },
    { id: 'analytics', label: 'Stats', icon: BarChart3 },
    { id: 'settings', label: 'Themes', icon: Palette },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  const handleNavClick = (tabId: PageTab) => {
    setActiveTab(tabId);
    setMobileDrawerOpen(false);
    setProfileDropdownOpen(false);
    if (settings.soundEnabled) {
      soundManager.playClick();
    }
  };

  const themeCycleList: ThemeType[] = [
    'matrix', 
    'avengers',
    'midnight', 
    'sunset', 
    'forest', 
    'synthwave', 
    'arctic',
    'gothic',
    'nebula',
    'espresso',
    'sakura'
  ];

  const toggleTheme = () => {
    const currentIndex = themeCycleList.indexOf(settings.theme);
    const nextIndex = (currentIndex + 1) % themeCycleList.length;
    const nextTheme = themeCycleList[nextIndex];
    updateSettings({ theme: nextTheme });
    if (settings.soundEnabled) {
      if (nextTheme === 'avengers') {
        soundManager.playAvengersAlert();
      } else {
        soundManager.playClick();
      }
    }
  };

  const isDarkMode = settings.colorMode === 'dark' || (
    settings.colorMode === 'system' && 
    typeof window !== 'undefined' && 
    window.matchMedia && 
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  const toggleColorMode = () => {
    const nextMode = isDarkMode ? 'light' : 'dark';
    updateSettings({ colorMode: nextMode });
    if (settings.soundEnabled) {
      soundManager.playClick();
    }
  };

  const toggleSound = () => {
    updateSettings({ soundEnabled: !settings.soundEnabled });
  };

  const isAvengers = settings.theme === 'avengers';

  // Active theme highlight color helper for mobile bottom bar
  const getThemeAccentGlow = () => {
    switch (settings.theme) {
      case 'avengers':
        return 'text-cyan-400 bg-red-950/60 border border-cyan-500/40';
      case 'synthwave':
        return 'text-pink-400 bg-pink-950/40 border border-pink-500/40';
      case 'arctic':
      case 'aurora':
        return 'text-sky-400 bg-sky-950/40 border border-sky-500/40';
      case 'gothic':
      case 'crimson':
        return 'text-purple-400 bg-purple-950/40 border border-purple-500/40';
      case 'nebula':
        return 'text-fuchsia-400 bg-fuchsia-950/40 border border-fuchsia-500/40';
      case 'espresso':
      case 'solarpunk':
        return 'text-amber-400 bg-amber-950/40 border border-amber-500/40';
      case 'sakura':
        return 'text-rose-400 bg-rose-950/40 border border-rose-500/40';
      case 'sunset':
        return 'text-orange-400 bg-orange-950/40 border border-orange-500/40';
      case 'forest':
        return 'text-emerald-400 bg-emerald-950/40 border border-emerald-500/40';
      case 'midnight':
        return 'text-indigo-400 bg-indigo-950/40 border border-indigo-500/40';
      case 'matrix':
      default:
        return 'text-purple-600 dark:text-purple-400 bg-purple-500/15 border border-purple-500/30';
    }
  };

  return (
    <>
      {/* STICKY TOP HEADER */}
      <header className="sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors duration-300 border-slate-200/80 bg-white/90 dark:border-slate-800/80 dark:bg-slate-950/90">
        
        {/* Top Slim Banner for Motivational Fuel */}
        <div className="w-full bg-slate-100/95 dark:bg-slate-900/95 border-b border-slate-200/70 dark:border-slate-800/70 px-3 sm:px-4 py-1.5 sm:py-2 transition-colors">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5 text-xs">
            <div 
              className="flex items-center gap-2 overflow-hidden flex-1 cursor-pointer sm:cursor-default select-none"
              onClick={() => setQuoteExpandedMobile(!quoteExpandedMobile)}
              title="Click to toggle full quote view on mobile"
            >
              <span className="flex items-center gap-1 font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 dark:bg-purple-950/50 border border-purple-500/20 whitespace-nowrap shrink-0 shadow-2xs">
                <Sparkles className="w-3 h-3 text-purple-500 animate-pulse" />
                <span>Daily Fuel</span>
              </span>
              
              <div className="flex items-baseline gap-1.5 truncate overflow-hidden">
                <p 
                  id="motivational-quote-banner" 
                  className={`font-quote-italic text-xs sm:text-sm md:text-base text-slate-900 dark:text-slate-100 tracking-tight font-normal ${quoteExpandedMobile ? 'whitespace-normal' : 'truncate'}`}
                  title={`${currentQuote.text} — ${currentQuote.author}`}
                >
                  &ldquo;{currentQuote.text}&rdquo;
                </p>
                {currentQuote.author && (
                  <span className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 hidden md:inline">
                    — {currentQuote.author}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                id="btn-cycle-quote"
                onClick={(e) => {
                  e.stopPropagation();
                  refreshQuote();
                }}
                title="Next motivational statement"
                className="flex items-center gap-1 text-[11px] font-mono text-slate-600 hover:text-purple-600 dark:text-slate-400 dark:hover:text-purple-300 transition-colors p-1 sm:px-2 sm:py-1 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-transparent hover:border-slate-300 dark:hover:border-slate-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-medium">New</span>
              </button>

              <div 
                onClick={triggerCelebration}
                className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-amber-500/20 cursor-pointer active:scale-95 transition-transform"
                title={`${streak.currentStreak} day study streak. Click for celebration!`}
              >
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-pulse" />
                <span>{streak.currentStreak}d</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Navbar Row */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            
            {/* Logo & Brand */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button 
                id="logo-studytracker-btn"
                onClick={() => handleNavClick('dashboard')} 
                className="flex items-center gap-2 group text-left focus:outline-none min-h-[44px]"
              >
                <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all duration-300 shadow-md ${
                  isAvengers 
                    ? 'bg-gradient-to-tr from-red-600 via-amber-500 to-cyan-400 text-white shadow-red-500/20' 
                    : 'bg-gradient-to-tr from-purple-500 via-emerald-500 to-sky-500 text-white shadow-emerald-500/20'
                }`}>
                  {isAvengers ? (
                    <span className="font-black text-base sm:text-lg tracking-tighter">A</span>
                  ) : (
                    <Zap className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    <span className="font-extrabold text-base sm:text-xl tracking-tight text-slate-900 dark:text-white">
                      Study<span className={isAvengers ? 'text-cyan-400' : 'text-purple-400'}>Tracker</span>
                    </span>
                    {isAdmin && (
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/40 font-bold">
                        ADMIN
                      </span>
                    )}
                    {isAvengers && (
                      <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-red-600 text-white font-bold tracking-wider">
                        AVENGERS
                      </span>
                    )}
                  </div>
                  <p className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block font-mono leading-none">
                    Master Daily Consistency
                  </p>
                </div>
              </button>
            </div>

            {/* Desktop Navigation Links (Visible on md+ screens) */}
            <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-${item.id}-btn`}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? isAvengers
                          ? 'bg-gradient-to-r from-red-950/80 to-slate-900 text-cyan-300 border border-cyan-500/40 shadow-xs'
                          : 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-900/60'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? (isAvengers ? 'text-cyan-400' : 'text-purple-500 dark:text-purple-400') : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Action Icons & Controls */}
            <div className="flex items-center gap-1 sm:gap-2">
              
              {/* Live Picture-in-Picture Timer Indicator & Toggle */}
              {isTimerActive && (
                <button
                  id="navbar-pip-indicator-btn"
                  onClick={togglePipMode}
                  title={
                    isNativePiPActive
                      ? "Floating on OS Desktop (Active above all windows) • Click to toggle in-app PiP"
                      : isPipMode 
                        ? "Picture-in-Picture active • Freely draggable • Click to toggle float" 
                        : "Click to float timer in Picture-in-Picture"
                  }
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all active:scale-95 ${
                    isNativePiPActive
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/40 shadow-xs'
                      : isTimerRunning
                        ? 'bg-purple-500/15 border-purple-500/40 text-purple-600 dark:text-purple-300 shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <PictureInPicture2 className={`w-3.5 h-3.5 ${isTimerRunning ? 'animate-pulse' : ''}`} />
                  <span>{formatTimerShort(timerMode === 'countdown' ? secondsLeft : stopwatchSeconds)}</span>
                  <span className="hidden md:inline text-[10px] text-slate-400">
                    {isNativePiPActive ? '(OS PiP)' : `(${timerSubject})`}
                  </span>
                </button>
              )}

              {/* Quick Light / Dark Mode Toggle Button */}
              <button
                id="color-mode-toggle-btn"
                onClick={toggleColorMode}
                title={`Currently in ${isDarkMode ? 'Dark Mode' : 'Light Mode'}. Click to switch.`}
                className="p-2 sm:p-2.5 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200/80 dark:border-slate-800 transition-all flex items-center justify-center min-w-[40px] min-h-[40px]"
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4 text-amber-400 animate-in spin-in-180 duration-300" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-500 animate-in spin-in-180 duration-300" />
                )}
                <span className="text-[11px] font-mono font-medium hidden xl:inline ml-1.5">
                  {isDarkMode ? 'Light' : 'Dark'}
                </span>
              </button>

              {/* Quick Theme Cycle Button */}
              <button
                id="theme-toggle-btn"
                onClick={toggleTheme}
                title={`Active Theme: ${settings.theme.toUpperCase()}. Click to cycle palette.`}
                className="p-2 sm:p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-900 transition-colors border border-transparent hover:border-slate-300 dark:hover:border-slate-800 flex items-center justify-center min-w-[40px] min-h-[40px]"
              >
                <Palette className="w-4 h-4 text-purple-500 dark:text-purple-400" />
                <span className="text-[11px] font-mono capitalize hidden lg:inline ml-1.5">
                  {settings.theme}
                </span>
              </button>

              {/* Profile Menu or Auth Buttons */}
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    id="profile-menu-toggle-btn"
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-1.5 p-1 pl-1.5 pr-1.5 sm:pr-2 rounded-full border border-slate-200 dark:border-slate-800 hover:border-purple-500/50 dark:hover:border-purple-500/50 bg-slate-50 dark:bg-slate-900 transition-all min-h-[40px]"
                    title="User account menu"
                  >
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 hidden lg:inline max-w-[85px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Profile Dropdown */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                        <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-mono text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-lg border border-purple-500/20">
                          <span>🎯 Target: {user.targetDailyHours}h / day</span>
                        </div>
                      </div>

                      {isAdmin && (
                        <button
                          id="dropdown-admin-btn"
                          onClick={() => handleNavClick('admin')}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 text-left transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-purple-500" />
                          <span>Admin Overview</span>
                        </button>
                      )}

                      <button
                        id="dropdown-badges-btn"
                        onClick={() => handleNavClick('profile')}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 text-left transition-colors"
                      >
                        <Award className="w-4 h-4 text-amber-500" />
                        <span>Badges & Honors</span>
                      </button>

                      <button
                        id="dropdown-profile-btn"
                        onClick={() => handleNavClick('profile')}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        <span>Edit Profile</span>
                      </button>

                      <button
                        id="dropdown-settings-btn"
                        onClick={() => handleNavClick('settings')}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                      >
                        <SettingsIcon className="w-4 h-4 text-slate-400" />
                        <span>Theme Studio & Settings</span>
                      </button>

                      <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

                      <button
                        id="dropdown-logout-btn"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 text-left transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    id="auth-login-nav-btn"
                    onClick={() => {
                      setAuthMode('login');
                      setShowAuthModal(true);
                    }}
                    className="px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors min-h-[38px]"
                  >
                    Log In
                  </button>
                  <button
                    id="auth-signup-nav-btn"
                    onClick={() => {
                      setAuthMode('signup');
                      setShowAuthModal(true);
                    }}
                    className="px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white shadow-xs transition-all min-h-[38px]"
                  >
                    Sign Up
                  </button>
                </div>
              )}

              {/* Mobile Quick Action Drawer Toggle */}
              <button
                id="mobile-drawer-toggle-btn"
                onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
                className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-900 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center border border-slate-200/60 dark:border-slate-800/60"
                aria-label="Toggle mobile menu drawer"
              >
                {mobileDrawerOpen ? <X className="w-5 h-5 text-purple-500" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Slide-Down Quick Actions Drawer */}
        {mobileDrawerOpen && (
          <div 
            id="mobile-drawer-panel"
            className="md:hidden border-t border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl px-4 py-4 space-y-3.5 shadow-2xl animate-in slide-in-from-top-2 duration-200"
          >
            {/* Quick Navigation Grid */}
            <div>
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block mb-2">
                Navigation
              </span>
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`mobile-drawer-nav-${item.id}`}
                      onClick={() => handleNavClick(item.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                          : 'bg-slate-100/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800/60'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Atmosphere Theme Selector Carousel */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400">
                  Atmosphere Theme ({settings.theme})
                </span>
                <button
                  onClick={toggleTheme}
                  className="text-[10px] font-mono text-purple-600 dark:text-purple-400 font-bold"
                >
                  Next Theme →
                </button>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {themeCycleList.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      updateSettings({ theme: t });
                      if (settings.soundEnabled) soundManager.playClick();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono capitalize shrink-0 transition-all ${
                      settings.theme === t
                        ? 'bg-purple-600 text-white font-bold shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Controls Bar: Mode & Audio */}
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/70 grid grid-cols-2 gap-2">
              <button
                onClick={toggleColorMode}
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 border border-slate-200/60 dark:border-slate-800/60"
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-500" />}
                <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
              </button>

              <button
                onClick={toggleSound}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-mono font-semibold border transition-all ${
                  settings.soundEnabled
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800'
                }`}
              >
                {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-500" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
                <span>{settings.soundEnabled ? 'Audio On' : 'Audio Muted'}</span>
              </button>
            </div>

            {/* User Account Controls */}
            {isAuthenticated && user && (
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                  />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                    {user.name}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* DEDICATED THUMB-FRIENDLY BOTTOM NAVIGATION BAR FOR MOBILES */}
      <nav 
        id="mobile-bottom-navigation-bar"
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl border-t border-slate-200/90 dark:border-slate-800/90 px-1 py-1 shadow-[0_-8px_25px_rgba(0,0,0,0.1)] transition-colors pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-6 items-center justify-between w-full max-w-lg mx-auto gap-0.5">
          {mobileBottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-bottom-nav-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`relative flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition-all duration-150 min-h-[44px] active:scale-95 touch-manipulation ${
                  isActive
                    ? 'font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {/* Active Indicator Backdrop Pill */}
                <div 
                  className={`flex items-center justify-center p-1 sm:p-1.5 rounded-xl transition-all duration-150 ${
                    isActive 
                      ? getThemeAccentGlow()
                      : 'bg-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-150 ${isActive ? 'scale-110' : 'scale-100'}`} />
                </div>

                {/* Tab Label */}
                <span className={`text-[9px] sm:text-[10px] font-medium tracking-tight mt-0.5 leading-none truncate max-w-full ${
                  isActive 
                    ? isAvengers 
                      ? 'text-cyan-400 font-bold' 
                      : 'text-purple-600 dark:text-purple-400 font-bold' 
                    : 'text-slate-500 dark:text-slate-400'
                }`}>
                  {item.label}
                </span>

                {/* Active Underline Dot */}
                {isActive && (
                  <span 
                    className={`absolute bottom-0 w-1 h-1 rounded-full ${
                      isAvengers ? 'bg-cyan-400' : 'bg-purple-600 dark:bg-purple-400'
                    }`} 
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

