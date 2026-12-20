import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Compass } from 'lucide-react';

interface IntroScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({ onComplete, durationMs = 1750 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 400); // Allow exit morph animation to finish
    }, durationMs);

    return () => clearTimeout(timer);
  }, [onComplete, durationMs]);

  const handleSkip = () => {
    setIsVisible(false);
    setTimeout(onComplete, 150);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          id="intro-screen-overlay"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.08, filter: 'blur(12px)' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070b14] overflow-hidden select-none cursor-pointer"
          onClick={handleSkip}
        >
          {/* Morphing Glowing Orbs Background */}
          <motion.div
            animate={{
              scale: [1, 1.25, 1],
              rotate: [0, 90, 180, 270, 360],
              filter: ['hue-rotate(0deg)', 'hue-rotate(180deg)', 'hue-rotate(360deg)'],
            }}
            transition={{ duration: 1.75, ease: 'linear' }}
            className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-gradient-to-tr from-emerald-500/30 via-cyan-500/30 to-violet-600/30 blur-3xl pointer-events-none"
          />
          <motion.div
            animate={{
              scale: [1.2, 0.9, 1.2],
              rotate: [360, 240, 120, 0],
              filter: ['hue-rotate(360deg)', 'hue-rotate(180deg)', 'hue-rotate(0deg)'],
            }}
            transition={{ duration: 1.75, ease: 'linear' }}
            className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-gradient-to-bl from-rose-500/30 via-amber-500/30 to-sky-600/30 blur-3xl pointer-events-none"
          />

          {/* Matrix Grid Lines in Intro */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

          {/* Main Morphing "WELCOME" Typography */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-4">
            <motion.div
              initial={{ scale: 0.6, opacity: 0, y: 30 }}
              animate={{ scale: [0.6, 1.05, 1], opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-slate-800/70 border border-slate-700/80 text-xs font-mono tracking-widest text-emerald-400"
            >
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>STUDYTRACKER OS</span>
              <Compass className="w-3.5 h-3.5" />
            </motion.div>

            <motion.h1
              initial={{ letterSpacing: '0.3em', filter: 'blur(8px)', opacity: 0 }}
              animate={{ letterSpacing: '0.08em', filter: 'blur(0px)', opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.25, 1, 0.5, 1] }}
              className="text-6xl sm:text-8xl md:text-9xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-cyan-400 via-violet-400 via-pink-500 to-amber-300 animate-gradient-x drop-shadow-[0_0_40px_rgba(56,189,248,0.4)]"
            >
              WELCOME
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mt-4 text-sm sm:text-base text-slate-300 font-medium tracking-wide max-w-md"
            >
              Ignite your focus. Master daily consistency.
            </motion.p>

            {/* Quick Loading Progress Bar Indicator (1.75s) */}
            <div className="mt-8 w-48 sm:w-64 h-1.5 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/50">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: durationMs / 1000, ease: 'easeInOut' }}
                className="h-full bg-gradient-to-r from-emerald-400 via-sky-400 to-pink-500 rounded-full"
              />
            </div>

            <span className="mt-3 text-[11px] font-mono text-slate-500 hover:text-slate-400 transition-colors">
              Click anywhere to enter immediately
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
