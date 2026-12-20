import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TimerProvider } from './context/TimerContext';
import { TimerPictureInPicture } from './components/widgets/TimerPictureInPicture';
import { StandalonePipWindow } from './components/widgets/StandalonePipWindow';
import { IntroScreen } from './components/IntroScreen';
import { Navbar } from './components/Navbar';
import { BackgroundMatrix } from './components/BackgroundMatrix';
import { AuthModal } from './components/AuthModal';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryCalendarPage } from './pages/HistoryCalendarPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { QuestionSolvingPage } from './pages/QuestionSolvingPage';

function AppContent() {
  const { activeTab, settings } = useApp();
  const [showIntro, setShowIntro] = useState(true);

  // If opened as dedicated Standalone OS Mini Window
  const isStandalonePip = typeof window !== 'undefined' && window.location.search.includes('pip_window=true');
  if (isStandalonePip) {
    return <StandalonePipWindow />;
  }

  // Render the currently active page sub-page
  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'questions':
        return <QuestionSolvingPage />;
      case 'history':
        return <HistoryCalendarPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col font-sans transition-colors duration-300">
      {/* 1.75s Welcome Morph Transition Intro */}
      {showIntro && <IntroScreen onComplete={() => setShowIntro(false)} durationMs={1750} />}

      {/* Matrix Grid Canvas / CSS Background Pattern */}
      <BackgroundMatrix />

      {/* Modern Sticky Navbar with App Logo, Daily Motivational Quotes, and Profile Menu */}
      <Navbar />

      {/* Minimized Picture-in-Picture Floating Timer */}
      <TimerPictureInPicture />

      {/* Main Page Canvas Container */}
      <main className="flex-1 relative z-10 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 md:pb-8">
        {renderActivePage()}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200/60 dark:border-slate-800/80 py-6 mb-16 md:mb-0 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono">
            StudyTracker OS • Daily Focus & Scientific Simulation
          </p>
          <p className="text-[11px] text-slate-400">
            {settings.theme === 'avengers' ? '⚡ Arc Core v2.4 • Stark Focus System' : 'Built for rigorous academic mastery'}
          </p>
        </div>
      </footer>

      {/* Authentication Modal (Sign In / Sign Up / Demo Guest) */}
      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <TimerProvider>
        <AppContent />
      </TimerProvider>
    </AppProvider>
  );
}

