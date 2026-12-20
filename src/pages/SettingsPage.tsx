import React, { useState, useRef } from 'react';
import { 
  Settings, 
  Palette, 
  Type, 
  Bell, 
  Database, 
  ShieldAlert, 
  Sun, 
  Moon, 
  Monitor,
  Download, 
  Upload, 
  RotateCcw, 
  Check, 
  Sparkles,
  TreePine,
  Flame,
  Layers,
  Zap,
  Snowflake,
  Eye,
  Coffee,
  Flower2,
  Clock,
  Play,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThemeType, ColorModeType, FontFamilyType, FontSizeScale } from '../types';
import { soundManager } from '../utils/audio';
import { triggerStreakXpParticleBlast } from '../utils/streakXp';

type ThemeCategory = 'all' | 'special' | 'cyber' | 'cosmic' | 'nature' | 'warm';

interface ThemePreviewData {
  id: ThemeType;
  name: string;
  badge: string;
  category: ThemeCategory;
  categoryLabel: string;
  desc: string;
  icon: React.ElementType;
  swatches: string[];
  mock: {
    bgClass: string;
    borderClass: string;
    dotColor: string;
    glowBlob: string;
    badgeBg: string;
    badgeText: string;
    barGradient: string;
    selectedBtnBg: string;
    primaryHex: string;
    secondaryHex: string;
    accentHex: string;
  };
}

export const SettingsPage: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    resetAllData, 
    loadSampleData,
    exportDataJSON, 
    importDataJSON 
  } = useApp();

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [importStatus, setImportStatus] = useState<string>('');
  const [themeFilter, setThemeFilter] = useState<ThemeCategory>('all');
  const importFileRef = useRef<HTMLInputElement | null>(null);

  const handleColorModeChange = (mode: ColorModeType) => {
    updateSettings({ colorMode: mode });
    if (settings.soundEnabled) soundManager.playClick();
  };

  const handleThemeChange = (newTheme: ThemeType) => {
    updateSettings({ theme: newTheme });
    if (settings.soundEnabled) {
      if (newTheme === 'avengers') {
        soundManager.playAvengersAlert();
      } else {
        soundManager.playClick();
      }
    }
  };

  const handleTestParticles = () => {
    triggerStreakXpParticleBlast(settings.theme, settings.soundEnabled);
  };

  const handleFontChange = (font: FontFamilyType) => {
    updateSettings({ fontFamily: font });
    if (settings.soundEnabled) soundManager.playClick();
  };

  const handleFontSizeChange = (size: FontSizeScale) => {
    updateSettings({ fontSize: size });
    if (settings.soundEnabled) soundManager.playClick();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDataJSON(content);
        if (success) {
          setImportStatus('Data backup successfully restored!');
          setTimeout(() => setImportStatus(''), 3500);
        } else {
          setImportStatus('Failed to parse backup file. Please check format.');
        }
      }
    };
    reader.readAsText(file);
  };

  const themeOptions: ThemePreviewData[] = [
    {
      id: 'matrix',
      name: 'Matrix Cyber',
      badge: 'CYBER GRID',
      category: 'cyber',
      categoryLabel: 'Cyber & Sci-Fi',
      desc: 'Cyberpunk command center with high-contrast emerald & purple neon on deep terminal canvas',
      icon: Moon,
      swatches: ['#a855f7', '#10b981', '#0d9488', '#090d16'],
      mock: {
        bgClass: 'bg-[#0b0e17]',
        borderClass: 'border-purple-500/40',
        dotColor: 'bg-purple-400',
        glowBlob: 'bg-purple-600/30',
        badgeBg: 'bg-purple-950/80 border border-purple-500/40 text-purple-300',
        badgeText: 'text-purple-300',
        barGradient: 'from-purple-500 via-teal-400 to-emerald-400',
        selectedBtnBg: 'bg-purple-600 hover:bg-purple-500',
        primaryHex: '#a855f7',
        secondaryHex: '#10b981',
        accentHex: '#0d9488',
      },
    },
    {
      id: 'avengers',
      name: 'Avengers Stark',
      badge: 'HEROIC',
      category: 'special',
      categoryLabel: 'Special Edition',
      desc: 'Heroic Stark Arc Reactor cyan, Captain America crimson shield & Titanium Gold accents',
      icon: ShieldAlert,
      swatches: ['#06b6d4', '#ef4444', '#f59e0b', '#130a0e'],
      mock: {
        bgClass: 'bg-[#0d0e1a]',
        borderClass: 'border-cyan-500/40',
        dotColor: 'bg-cyan-400',
        glowBlob: 'bg-cyan-600/30',
        badgeBg: 'bg-cyan-950/80 border border-cyan-500/40 text-cyan-300',
        badgeText: 'text-cyan-300',
        barGradient: 'from-cyan-400 via-red-500 to-amber-400',
        selectedBtnBg: 'bg-cyan-600 hover:bg-cyan-500',
        primaryHex: '#06b6d4',
        secondaryHex: '#ef4444',
        accentHex: '#f59e0b',
      },
    },
    {
      id: 'midnight',
      name: 'Midnight Ocean',
      badge: 'INDIGO NIGHT',
      category: 'cosmic',
      categoryLabel: 'Cosmic & Deep',
      desc: 'Deep cosmic slate with electric indigo gradients, deep navy depth & icy sky blue glows',
      icon: Layers,
      swatches: ['#6366f1', '#3b82f6', '#38bdf8', '#0b0f19'],
      mock: {
        bgClass: 'bg-[#090e1d]',
        borderClass: 'border-indigo-500/40',
        dotColor: 'bg-indigo-400',
        glowBlob: 'bg-indigo-600/30',
        badgeBg: 'bg-indigo-950/80 border border-indigo-500/40 text-indigo-300',
        badgeText: 'text-indigo-300',
        barGradient: 'from-indigo-500 via-blue-500 to-sky-400',
        selectedBtnBg: 'bg-indigo-600 hover:bg-indigo-500',
        primaryHex: '#6366f1',
        secondaryHex: '#3b82f6',
        accentHex: '#38bdf8',
      },
    },
    {
      id: 'sunset',
      name: 'Sunset Horizon',
      badge: 'WARM EMBER',
      category: 'warm',
      categoryLabel: 'Warm & Cozy',
      desc: 'Golden hour radiance with warm amber embers, coral sunset gradients & twilight warmth',
      icon: Flame,
      swatches: ['#f97316', '#e11d48', '#fbbf24', '#180e0c'],
      mock: {
        bgClass: 'bg-[#180e0c]',
        borderClass: 'border-orange-500/40',
        dotColor: 'bg-orange-400',
        glowBlob: 'bg-orange-600/30',
        badgeBg: 'bg-orange-950/80 border border-orange-500/40 text-orange-300',
        badgeText: 'text-orange-300',
        barGradient: 'from-orange-500 via-rose-500 to-amber-400',
        selectedBtnBg: 'bg-orange-600 hover:bg-orange-500',
        primaryHex: '#f97316',
        secondaryHex: '#e11d48',
        accentHex: '#fbbf24',
      },
    },
    {
      id: 'forest',
      name: 'Emerald Forest',
      badge: 'BOTANICAL',
      category: 'nature',
      categoryLabel: 'Nature & Zen',
      desc: 'Calming botanical dark canvas with deep moss, fresh pine needles & organic tranquility',
      icon: TreePine,
      swatches: ['#10b981', '#22c55e', '#34d399', '#081510'],
      mock: {
        bgClass: 'bg-[#081510]',
        borderClass: 'border-emerald-500/40',
        dotColor: 'bg-emerald-400',
        glowBlob: 'bg-emerald-600/30',
        badgeBg: 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300',
        badgeText: 'text-emerald-300',
        barGradient: 'from-emerald-500 via-green-500 to-teal-400',
        selectedBtnBg: 'bg-emerald-600 hover:bg-emerald-500',
        primaryHex: '#10b981',
        secondaryHex: '#22c55e',
        accentHex: '#34d399',
      },
    },
    {
      id: 'synthwave',
      name: 'Neon Cyberpunk',
      badge: 'SYNTHWAVE',
      category: 'cyber',
      categoryLabel: 'Cyber & Sci-Fi',
      desc: 'High-voltage synthwave aesthetic with neon magenta, cyber yellow & electric cyan highlights',
      icon: Zap,
      swatches: ['#ec4899', '#eab308', '#06b6d4', '#15091b'],
      mock: {
        bgClass: 'bg-[#15091b]',
        borderClass: 'border-pink-500/40',
        dotColor: 'bg-pink-400',
        glowBlob: 'bg-pink-600/30',
        badgeBg: 'bg-pink-950/80 border border-pink-500/40 text-pink-300',
        badgeText: 'text-pink-300',
        barGradient: 'from-pink-500 via-yellow-400 to-cyan-400',
        selectedBtnBg: 'bg-pink-600 hover:bg-pink-500',
        primaryHex: '#ec4899',
        secondaryHex: '#eab308',
        accentHex: '#06b6d4',
      },
    },
    {
      id: 'arctic',
      name: 'Arctic Glacier',
      badge: 'FROST ICE',
      category: 'cosmic',
      categoryLabel: 'Cosmic & Deep',
      desc: 'Crisp polar ice blues, cool silver frost & crystalline sky clarity for focused thinking',
      icon: Snowflake,
      swatches: ['#38bdf8', '#7dd3fc', '#e0f2fe', '#07151e'],
      mock: {
        bgClass: 'bg-[#07151e]',
        borderClass: 'border-sky-500/40',
        dotColor: 'bg-sky-400',
        glowBlob: 'bg-sky-600/30',
        badgeBg: 'bg-sky-950/80 border border-sky-500/40 text-sky-300',
        badgeText: 'text-sky-300',
        barGradient: 'from-sky-400 via-cyan-300 to-blue-500',
        selectedBtnBg: 'bg-sky-600 hover:bg-sky-500',
        primaryHex: '#38bdf8',
        secondaryHex: '#7dd3fc',
        accentHex: '#e0f2fe',
      },
    },
    {
      id: 'gothic',
      name: 'Gothic Dracula',
      badge: 'GOTHIC',
      category: 'cyber',
      categoryLabel: 'Cyber & Sci-Fi',
      desc: 'Velvet night purple, vampire crimson blood rose & spectral lilac for late night studying',
      icon: Sparkles,
      swatches: ['#9333ea', '#e11d48', '#c084fc', '#140814'],
      mock: {
        bgClass: 'bg-[#140814]',
        borderClass: 'border-purple-600/40',
        dotColor: 'bg-purple-400',
        glowBlob: 'bg-purple-700/30',
        badgeBg: 'bg-purple-950/80 border border-purple-600/40 text-purple-300',
        badgeText: 'text-purple-300',
        barGradient: 'from-purple-600 via-rose-600 to-fuchsia-400',
        selectedBtnBg: 'bg-purple-700 hover:bg-purple-600',
        primaryHex: '#9333ea',
        secondaryHex: '#e11d48',
        accentHex: '#c084fc',
      },
    },
    {
      id: 'nebula',
      name: 'Cosmic Nebula',
      badge: 'GALAXY',
      category: 'cosmic',
      categoryLabel: 'Cosmic & Deep',
      desc: 'Deep interstellar void with swirling galaxy fuchsia, starlight violet & cosmic dust sparkle',
      icon: Eye,
      swatches: ['#d946ef', '#8b5cf6', '#a78bfa', '#0d0918'],
      mock: {
        bgClass: 'bg-[#0d0918]',
        borderClass: 'border-fuchsia-500/40',
        dotColor: 'bg-fuchsia-400',
        glowBlob: 'bg-fuchsia-600/30',
        badgeBg: 'bg-fuchsia-950/80 border border-fuchsia-500/40 text-fuchsia-300',
        badgeText: 'text-fuchsia-300',
        barGradient: 'from-fuchsia-500 via-purple-600 to-violet-400',
        selectedBtnBg: 'bg-fuchsia-600 hover:bg-fuchsia-500',
        primaryHex: '#d946ef',
        secondaryHex: '#8b5cf6',
        accentHex: '#a78bfa',
      },
    },
    {
      id: 'espresso',
      name: 'Espresso Roast',
      badge: 'COZY CAFE',
      category: 'warm',
      categoryLabel: 'Warm & Cozy',
      desc: 'Cozy study cafe vibe with rich dark mocha, warm caramel cream & roasted hazelnut accents',
      icon: Coffee,
      swatches: ['#ea580c', '#d97706', '#fde047', '#190e08'],
      mock: {
        bgClass: 'bg-[#190e08]',
        borderClass: 'border-amber-600/40',
        dotColor: 'bg-orange-400',
        glowBlob: 'bg-amber-600/30',
        badgeBg: 'bg-amber-950/80 border border-amber-600/40 text-amber-300',
        badgeText: 'text-amber-300',
        barGradient: 'from-amber-600 via-orange-600 to-yellow-400',
        selectedBtnBg: 'bg-amber-600 hover:bg-amber-500',
        primaryHex: '#ea580c',
        secondaryHex: '#d97706',
        accentHex: '#fde047',
      },
    },
    {
      id: 'sakura',
      name: 'Kyoto Sakura',
      badge: 'SPRING PETAL',
      category: 'nature',
      categoryLabel: 'Nature & Zen',
      desc: 'Delicate Japanese cherry blossom petals, gentle blush aura & peaceful springtime atmosphere',
      icon: Flower2,
      swatches: ['#f43f5e', '#fb7185', '#fbcfe8', '#180910'],
      mock: {
        bgClass: 'bg-[#180910]',
        borderClass: 'border-rose-500/40',
        dotColor: 'bg-rose-400',
        glowBlob: 'bg-rose-600/30',
        badgeBg: 'bg-rose-950/80 border border-rose-500/40 text-rose-300',
        badgeText: 'text-rose-300',
        barGradient: 'from-rose-500 via-pink-400 to-rose-300',
        selectedBtnBg: 'bg-rose-600 hover:bg-rose-500',
        primaryHex: '#f43f5e',
        secondaryHex: '#fb7185',
        accentHex: '#fbcfe8',
      },
    },
  ];

  const filteredThemes = themeOptions.filter((t) => {
    if (themeFilter === 'all') return true;
    return t.category === themeFilter;
  });

  const activeThemeObj = themeOptions.find((t) => t.id === settings.theme) || themeOptions[0];

  return (
    <div id="settings-page" className="max-w-6xl mx-auto space-y-7 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-purple-500/10 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-500/20 shadow-xs">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Preferences & Themes
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Customize atmosphere themes, interactive preview grid, typography, sound notifications, and backups.
            </p>
          </div>
        </div>
      </div>

      {importStatus && (
        <div className="p-3.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{importStatus}</span>
        </div>
      )}

      {/* 1. THEMES & ATMOSPHERE SECTION WITH VISUAL PREVIEW GRID */}
      <div 
        id="section-theme-appearance"
        className="bento-card rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 shadow-xs backdrop-blur-md space-y-6"
      >
        {/* Section Top Header & Active Theme Pill */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Palette className="w-5 h-5 text-purple-400" />
              <span>Theme Aesthetics & Visual Preview Grid</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Explore 11 custom crafted color themes with real-time UI miniature mockups and instant previewing.
            </p>
          </div>

          {/* Active Theme Badge on Header Right */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30">
              Active: {activeThemeObj.name}
            </span>
          </div>
        </div>

        {/* Big Spotlight Banner: Left info & Right Live Interactive Mockup */}
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950/40 border border-purple-500/20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-lg">
          
          {/* Left: Active Theme Details & Palette */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider bg-purple-600 text-white">
                {activeThemeObj.badge}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {activeThemeObj.categoryLabel}
              </span>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-mono font-semibold border border-emerald-500/30">
                <Check className="w-3 h-3 stroke-[3]" />
                Live Active
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {activeThemeObj.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
                {activeThemeObj.desc}
              </p>
            </div>

            {/* Palette Row */}
            <div className="flex items-center gap-2.5 pt-1 flex-wrap">
              <span className="text-xs font-mono font-bold text-slate-400">
                Palette:
              </span>
              <div className="flex items-center gap-2 bg-slate-950/80 px-2.5 py-1.5 rounded-xl border border-white/10">
                <div 
                  className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs" 
                  style={{ backgroundColor: activeThemeObj.mock.primaryHex }}
                />
                <span className="text-xs text-slate-300 font-mono">Primary</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-950/80 px-2.5 py-1.5 rounded-xl border border-white/10">
                <div 
                  className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs" 
                  style={{ backgroundColor: activeThemeObj.mock.secondaryHex }}
                />
                <span className="text-xs text-slate-300 font-mono">Secondary</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-950/80 px-2.5 py-1.5 rounded-xl border border-white/10">
                <div 
                  className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs" 
                  style={{ backgroundColor: activeThemeObj.mock.accentHex }}
                />
                <span className="text-xs text-slate-300 font-mono">Accent</span>
              </div>
            </div>
          </div>

          {/* Right: StudyTracker Live Miniature UI Simulation Box */}
          <div className="lg:col-span-5 bg-slate-950/90 rounded-2xl border border-white/10 p-4 space-y-3 shadow-2xl relative overflow-hidden">
            {/* Window Top Controls */}
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-rose-500" />
                <div className="w-2 h-2 rounded-full bg-amber-400" />
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                StudyTracker Live
              </span>
            </div>

            {/* Simulated Live Focus Card */}
            <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-purple-400" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white">Focus Session</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">25:00 • Physics</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-purple-600 text-white">
                ACTIVE
              </span>
            </div>

            {/* Simulated Live Task Card */}
            <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                <span className="text-xs text-slate-200 truncate max-w-[180px]">
                  Solve Quantum Mechanics Set
                </span>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-purple-950 text-purple-300 border border-purple-700/50">
                HIGH
              </span>
            </div>
          </div>
        </div>

        {/* Theme Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'all', label: 'All Themes (11)' },
            { id: 'special', label: 'Special Edition' },
            { id: 'cyber', label: 'Cyber & Sci-Fi' },
            { id: 'cosmic', label: 'Cosmic & Deep' },
            { id: 'nature', label: 'Nature & Zen' },
            { id: 'warm', label: 'Warm & Cozy' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setThemeFilter(tab.id as ThemeCategory)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                themeFilter === tab.id
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20 font-bold'
                  : 'bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 11-Theme Visual Preview Grid with Live Miniature UI Mockups */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredThemes.map((opt) => {
            const Icon = opt.icon;
            const isSelected = settings.theme === opt.id;
            return (
              <div
                key={opt.id}
                id={`theme-card-${opt.id}`}
                onClick={() => handleThemeChange(opt.id)}
                className={`group rounded-2xl border text-left flex flex-col justify-between transition-all relative overflow-hidden p-4 sm:p-5 cursor-pointer ${
                  isSelected
                    ? 'border-purple-500 ring-2 ring-purple-500/50 bg-[#0c101c] shadow-xl shadow-purple-500/10'
                    : 'border-slate-200 dark:border-slate-800/90 hover:border-slate-600 bg-white dark:bg-[#0d121f] hover:shadow-lg'
                }`}
              >
                {/* MINIATURE UI PREVIEW WINDOW (Visual Layout Simulation) */}
                <div 
                  className={`relative w-full rounded-xl p-3.5 mb-4 border overflow-hidden transition-all duration-300 shadow-inner ${opt.mock.bgClass} ${opt.mock.borderClass}`}
                >
                  {/* Mini Window Top Bar */}
                  <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-white/10">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-rose-500" />
                      <div className="w-2 h-2 rounded-full bg-amber-400" />
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase ${opt.mock.badgeBg}`}>
                      {opt.badge}
                    </span>
                  </div>

                  {/* Title Inside Mock */}
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded-full ${opt.mock.dotColor}`} />
                      <span className="text-xs font-bold text-white tracking-tight">
                        {opt.name}
                      </span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-white/10 text-[9px] font-mono text-slate-300 font-bold">
                      4.8h
                    </span>
                  </div>

                  {/* 2 Mini Statistic Split Cards */}
                  <div className="grid grid-cols-2 gap-2 mb-2.5">
                    <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                      <span className="text-[9px] font-mono text-slate-400 block">Streak</span>
                      <span className="text-[11px] font-bold text-white flex items-center gap-1 mt-0.5">
                        <span>🔥</span> 12 Days
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                      <span className="text-[9px] font-mono text-slate-400 block">Tasks</span>
                      <span className="text-[11px] font-bold text-white flex items-center gap-1 mt-0.5">
                        <span className="text-emerald-400 font-bold">✓</span> 8/10 Done
                      </span>
                    </div>
                  </div>

                  {/* Glowing XP Progress Bar */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden p-0.5 shadow-inner">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${opt.mock.barGradient}`}
                      style={{ width: '75%' }}
                    />
                  </div>
                </div>

                {/* Theme Title, Category & Selection Status */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-900 border border-white/10 text-white shadow-xs group-hover:scale-105 transition-transform">
                      <Icon className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                        {opt.name}
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        {opt.categoryLabel}
                      </span>
                    </div>
                  </div>

                  {isSelected ? (
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold border border-emerald-500/30">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>Active</span>
                    </div>
                  ) : (
                    <span className="text-[11px] font-mono text-slate-400 group-hover:text-slate-200 transition-colors">
                      Click to apply
                    </span>
                  )}
                </div>

                {/* Theme Description */}
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {opt.desc}
                </p>

                {/* Bottom Row: Color Swatches & Apply Button */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 mt-auto">
                  <div className="flex items-center gap-1.5">
                    {opt.swatches.map((hex, idx) => (
                      <div
                        key={idx}
                        className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleThemeChange(opt.id);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? `${opt.mock.selectedBtnBg} text-white shadow-md`
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {isSelected ? 'Selected' : 'Apply'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Font Settings */}
      <div className="bento-card rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 shadow-xs backdrop-blur-md">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
          <Type className="w-5 h-5 text-sky-500" />
          <span>Font Settings & Typography Scale</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Choose a typeface for visual readability during long study sessions.
        </p>

        {/* Font Family Selection */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { id: 'sans', label: 'Plus Jakarta Modern', desc: 'Sans-Serif' },
            { id: 'mono', label: 'JetBrains Mono', desc: 'Monospace code' },
            { id: 'serif', label: 'Bodoni / Playfair', desc: 'Sharp modern serif' },
            { id: 'dyslexic', label: 'High Legibility', desc: 'Dyslexic-friendly' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => handleFontChange(f.id as FontFamilyType)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                settings.fontFamily === f.id
                  ? 'border-purple-500 bg-purple-500/10 ring-2 ring-purple-500/30 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 hover:border-slate-400'
              }`}
            >
              <p className="text-xs font-bold text-slate-900 dark:text-white">{f.label}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{f.desc}</p>
            </button>
          ))}
        </div>

        {/* Font Size Scale Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            Typography Sizing Scale
          </label>
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl max-w-sm">
            {(['compact', 'normal', 'large'] as const).map((sz) => (
              <button
                key={sz}
                onClick={() => handleFontSizeChange(sz)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  settings.fontSize === sz
                    ? 'bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Audio & Notifications */}
      <div className="bento-card rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 shadow-xs backdrop-blur-md">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-500" />
          <span>Audio & Study Notification Preferences</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Manage chime alerts, session sounds, and streak milestones.
        </p>

        <div className="space-y-4">
          {[
            {
              key: 'soundEnabled',
              label: 'Interactive UI Sound Effects',
              desc: 'Subtle clicks and button interactions',
            },
            {
              key: 'timerChime',
              label: 'Timer & Stopwatch Completion Chime',
              desc: 'Gentle synth tones when study intervals end',
            },
            {
              key: 'studyBreakReminders',
              label: 'Break & Hydration Prompt',
              desc: 'Periodic reminder cards during 2+ hour marathons',
            },
            {
              key: 'streakReminders',
              label: 'Daily Streak Preservation Alert',
              desc: 'Visual warning if you have not studied before midnight IST',
            },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
              </div>
              <button
                onClick={() => updateSettings({ [item.key]: !settings[item.key as keyof typeof settings] })}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  settings[item.key as keyof typeof settings] ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    settings[item.key as keyof typeof settings] ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Data Backup & Restore */}
      <div className="bento-card rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 shadow-xs backdrop-blur-md">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
          <Database className="w-5 h-5 text-emerald-500" />
          <span>Local Device Storage & JSON Backup</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          All your study data is stored securely right on your device without any external database. Export to JSON or restore anytime.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportDataJSON}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all border border-slate-200 dark:border-slate-700"
          >
            <Download className="w-4 h-4 text-emerald-500" />
            <span>Export Backup (JSON)</span>
          </button>

          <button
            onClick={() => importFileRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all border border-slate-200 dark:border-slate-700"
          >
            <Upload className="w-4 h-4 text-sky-500" />
            <span>Restore Backup</span>
          </button>
          <input 
            type="file" 
            ref={importFileRef} 
            onChange={handleImportFile} 
            accept=".json" 
            className="hidden" 
          />

          <button
            onClick={loadSampleData}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-semibold transition-all border border-purple-500/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>Load Sample Data</span>
          </button>
        </div>
      </div>

      {/* 5. Danger Zone */}
      <div className="bento-card rounded-2xl sm:rounded-3xl bg-red-500/5 dark:bg-red-950/20 border border-red-500/20 p-5 sm:p-7 shadow-xs backdrop-blur-md">
        <h3 className="text-base sm:text-lg font-bold text-red-600 dark:text-red-400 mb-1 flex items-center gap-2">
          <RotateCcw className="w-5 h-5" />
          <span>Danger Zone: Reset All Data</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Permanently delete all study sessions, tasks, streaks, and reset preferences to initial factory defaults.
        </p>

        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="px-4 py-2.5 rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-600 dark:text-red-400 text-xs font-semibold transition-all border border-red-500/20"
          >
            Reset All Application Data
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                resetAllData();
                setShowResetConfirm(false);
              }}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-all shadow-md shadow-red-600/20"
            >
              Confirm Permanent Reset
            </button>
            <button
              onClick={() => setShowResetConfirm(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

