import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export const BackgroundMatrix: React.FC = () => {
  const { settings } = useApp();
  const theme = settings.theme;

  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 500,
    y: typeof window !== 'undefined' ? window.innerHeight / 3 : 300,
  });
  const [isMouseActive, setIsMouseActive] = useState<boolean>(false);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const handlePointerMove = (e: MouseEvent | PointerEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      setIsMouseActive(true);

      // Keep radiance alive while active
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setIsMouseActive(true);
      }, 1000);
    };

    const handlePointerLeave = () => {
      setIsMouseActive(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      clearTimeout(timeoutId);
    };
  }, []);

  // Theme-specific radiance palettes - ultra subtle, gentle and whisper-soft
  const themeRadiance = {
    matrix: {
      primary: 'rgba(168, 85, 247, 0.035)',   // Ultra soft purple
      secondary: 'rgba(13, 148, 136, 0.035)',  // Ultra soft teal
      gridHighlight: 'rgba(192, 132, 252, 0.05)',
      ambient: '#a855f7',
    },
    avengers: {
      primary: 'rgba(6, 182, 212, 0.04)',     // Ultra soft arc cyan
      secondary: 'rgba(239, 68, 68, 0.035)',   // Ultra soft stark crimson
      gridHighlight: 'rgba(34, 211, 238, 0.06)',
      ambient: '#06b6d4',
    },
    midnight: {
      primary: 'rgba(99, 102, 241, 0.035)',   // Ultra soft indigo
      secondary: 'rgba(56, 189, 248, 0.03)',   // Ultra soft sky blue
      gridHighlight: 'rgba(129, 140, 248, 0.05)',
      ambient: '#6366f1',
    },
    sunset: {
      primary: 'rgba(249, 115, 22, 0.035)',   // Ultra soft orange
      secondary: 'rgba(225, 29, 72, 0.03)',    // Ultra soft rose
      gridHighlight: 'rgba(251, 146, 60, 0.05)',
      ambient: '#f97316',
    },
    forest: {
      primary: 'rgba(16, 185, 129, 0.035)',   // Ultra soft emerald
      secondary: 'rgba(34, 197, 94, 0.03)',    // Ultra soft green
      gridHighlight: 'rgba(52, 211, 153, 0.05)',
      ambient: '#10b981',
    },
    synthwave: {
      primary: 'rgba(236, 72, 153, 0.04)',    // Hot pink
      secondary: 'rgba(139, 92, 246, 0.035)',  // Electric violet
      gridHighlight: 'rgba(244, 114, 182, 0.06)',
      ambient: '#ec4899',
    },
    arctic: {
      primary: 'rgba(56, 189, 248, 0.04)',    // Polar ice blue
      secondary: 'rgba(125, 211, 252, 0.035)', // Frost cyan
      gridHighlight: 'rgba(224, 242, 254, 0.06)',
      ambient: '#38bdf8',
    },
    gothic: {
      primary: 'rgba(147, 51, 234, 0.04)',    // Velvet purple
      secondary: 'rgba(225, 29, 72, 0.035)',   // Vampire crimson
      gridHighlight: 'rgba(192, 132, 252, 0.06)',
      ambient: '#9333ea',
    },
    nebula: {
      primary: 'rgba(217, 70, 239, 0.04)',    // Galaxy fuchsia
      secondary: 'rgba(139, 92, 246, 0.035)',  // Starlight violet
      gridHighlight: 'rgba(167, 139, 250, 0.06)',
      ambient: '#d946ef',
    },
    espresso: {
      primary: 'rgba(234, 88, 12, 0.04)',     // Dark mocha
      secondary: 'rgba(217, 119, 6, 0.035)',   // Warm caramel
      gridHighlight: 'rgba(253, 224, 71, 0.06)',
      ambient: '#ea580c',
    },
    sakura: {
      primary: 'rgba(244, 63, 94, 0.04)',     // Blossom rose
      secondary: 'rgba(251, 113, 133, 0.035)', // Blush coral
      gridHighlight: 'rgba(251, 207, 232, 0.06)',
      ambient: '#f43f5e',
    },
    aurora: {
      primary: 'rgba(52, 211, 153, 0.04)',    // Arctic emerald
      secondary: 'rgba(56, 189, 248, 0.035)',  // Boreal cyan
      gridHighlight: 'rgba(45, 212, 191, 0.06)',
      ambient: '#34d399',
    },
    solarpunk: {
      primary: 'rgba(245, 158, 11, 0.04)',    // Solar amber
      secondary: 'rgba(234, 179, 8, 0.035)',   // Radiant gold
      gridHighlight: 'rgba(251, 191, 36, 0.06)',
      ambient: '#f59e0b',
    },
    crimson: {
      primary: 'rgba(225, 29, 72, 0.04)',     // Ruby crimson
      secondary: 'rgba(147, 51, 234, 0.035)',  // Royal amethyst
      gridHighlight: 'rgba(244, 63, 94, 0.06)',
      ambient: '#e11d48',
    },
  }[theme] || {
    primary: 'rgba(168, 85, 247, 0.035)',
    secondary: 'rgba(13, 148, 136, 0.035)',
    gridHighlight: 'rgba(192, 132, 252, 0.05)',
    ambient: '#a855f7',
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* 1. Matrix Cyber */}
      {theme === 'matrix' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0d948818_1px,transparent_1px),linear-gradient(to_bottom,#a855f718_1px,transparent_1px)] bg-[size:32px_32px] opacity-80" />
          <div className="absolute -top-32 -left-32 w-[550px] h-[550px] rounded-full bg-purple-600/10 blur-[140px]" />
          <div className="absolute top-1/2 -right-32 w-[550px] h-[550px] rounded-full bg-teal-500/12 blur-[140px]" />
          <div className="absolute -bottom-32 left-1/3 w-[450px] h-[450px] rounded-full bg-fuchsia-600/8 blur-[120px]" />
        </>
      )}

      {/* 2. Avengers Stark */}
      {theme === 'avengers' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ef444418_1px,transparent_1px),linear-gradient(to_bottom,#f59e0b18_1px,transparent_1px)] bg-[size:32px_32px] opacity-85" />
          <div className="absolute top-0 right-1/4 w-[550px] h-[550px] rounded-full bg-cyan-500/12 blur-[140px]" />
          <div className="absolute -bottom-20 -left-20 w-[500px] h-[500px] rounded-full bg-red-600/15 blur-[130px]" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-amber-500/12 blur-[110px]" />
        </>
      )}

      {/* 3. Midnight Ocean */}
      {theme === 'midnight' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f115_1px,transparent_1px),linear-gradient(to_bottom,#3b82f615_1px,transparent_1px)] bg-[size:32px_32px] opacity-75" />
          <div className="absolute -top-40 right-1/4 w-[600px] h-[600px] rounded-full bg-indigo-600/12 blur-[150px]" />
          <div className="absolute top-1/2 -left-32 w-[550px] h-[550px] rounded-full bg-blue-600/10 blur-[140px]" />
          <div className="absolute -bottom-20 right-10 w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[130px]" />
        </>
      )}

      {/* 4. Sunset Horizon */}
      {theme === 'sunset' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f9731618_1px,transparent_1px),linear-gradient(to_bottom,#e11d4815_1px,transparent_1px)] bg-[size:32px_32px] opacity-80" />
          <div className="absolute -top-32 left-10 w-[550px] h-[550px] rounded-full bg-orange-600/12 blur-[140px]" />
          <div className="absolute top-1/3 -right-32 w-[600px] h-[600px] rounded-full bg-rose-600/12 blur-[150px]" />
          <div className="absolute -bottom-32 left-1/4 w-[500px] h-[500px] rounded-full bg-amber-600/10 blur-[130px]" />
        </>
      )}

      {/* 5. Emerald Forest */}
      {theme === 'forest' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#22c55e15_1px,transparent_1px),linear-gradient(to_bottom,#10b98115_1px,transparent_1px)] bg-[size:32px_32px] opacity-80" />
          <div className="absolute -top-32 right-10 w-[550px] h-[550px] rounded-full bg-emerald-600/12 blur-[140px]" />
          <div className="absolute top-1/2 -left-32 w-[500px] h-[500px] rounded-full bg-green-600/10 blur-[130px]" />
          <div className="absolute -bottom-20 right-1/3 w-[450px] h-[450px] rounded-full bg-teal-600/10 blur-[120px]" />
        </>
      )}

      {/* 6. Neon Cyberpunk */}
      {theme === 'synthwave' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ec489918_1px,transparent_1px),linear-gradient(to_bottom,#8b5cf618_1px,transparent_1px)] bg-[size:32px_32px] opacity-85" />
          <div className="absolute -top-32 left-1/4 w-[550px] h-[550px] rounded-full bg-pink-600/12 blur-[140px]" />
          <div className="absolute top-1/2 -right-32 w-[600px] h-[600px] rounded-full bg-violet-600/14 blur-[150px]" />
          <div className="absolute -bottom-24 left-10 w-[450px] h-[450px] rounded-full bg-cyan-500/10 blur-[120px]" />
        </>
      )}

      {/* 7. Arctic Glacier */}
      {(theme === 'arctic' || theme === 'aurora') && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#38bdf818_1px,transparent_1px),linear-gradient(to_bottom,#7dd3fc18_1px,transparent_1px)] bg-[size:32px_32px] opacity-80" />
          <div className="absolute -top-32 right-1/4 w-[600px] h-[600px] rounded-full bg-sky-500/14 blur-[150px]" />
          <div className="absolute top-1/3 -left-32 w-[550px] h-[550px] rounded-full bg-cyan-500/12 blur-[140px]" />
          <div className="absolute -bottom-20 right-10 w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[130px]" />
        </>
      )}

      {/* 8. Gothic Dracula */}
      {theme === 'gothic' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#9333ea18_1px,transparent_1px),linear-gradient(to_bottom,#e11d4818_1px,transparent_1px)] bg-[size:32px_32px] opacity-85" />
          <div className="absolute -top-32 right-10 w-[550px] h-[550px] rounded-full bg-purple-700/14 blur-[140px]" />
          <div className="absolute top-1/2 -left-32 w-[550px] h-[550px] rounded-full bg-rose-600/12 blur-[140px]" />
          <div className="absolute -bottom-20 right-1/3 w-[500px] h-[500px] rounded-full bg-fuchsia-800/12 blur-[130px]" />
        </>
      )}

      {/* 9. Cosmic Nebula */}
      {theme === 'nebula' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#d946ef18_1px,transparent_1px),linear-gradient(to_bottom,#8b5cf618_1px,transparent_1px)] bg-[size:32px_32px] opacity-85" />
          <div className="absolute -top-32 left-1/4 w-[600px] h-[600px] rounded-full bg-fuchsia-600/14 blur-[150px]" />
          <div className="absolute top-1/2 -right-32 w-[550px] h-[550px] rounded-full bg-violet-600/14 blur-[140px]" />
          <div className="absolute -bottom-24 left-10 w-[500px] h-[500px] rounded-full bg-purple-800/12 blur-[130px]" />
        </>
      )}

      {/* 10. Espresso Roast */}
      {theme === 'espresso' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ea580c18_1px,transparent_1px),linear-gradient(to_bottom,#d9770618_1px,transparent_1px)] bg-[size:32px_32px] opacity-80" />
          <div className="absolute -top-32 left-10 w-[550px] h-[550px] rounded-full bg-amber-700/14 blur-[140px]" />
          <div className="absolute top-1/3 -right-32 w-[600px] h-[600px] rounded-full bg-orange-700/12 blur-[150px]" />
          <div className="absolute -bottom-32 left-1/4 w-[500px] h-[500px] rounded-full bg-yellow-600/10 blur-[130px]" />
        </>
      )}

      {/* 11. Kyoto Sakura */}
      {theme === 'sakura' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f43f5e18_1px,transparent_1px),linear-gradient(to_bottom,#fb718518_1px,transparent_1px)] bg-[size:32px_32px] opacity-85" />
          <div className="absolute -top-32 right-1/4 w-[600px] h-[600px] rounded-full bg-rose-500/14 blur-[150px]" />
          <div className="absolute top-1/3 -left-32 w-[550px] h-[550px] rounded-full bg-pink-500/12 blur-[140px]" />
          <div className="absolute -bottom-20 right-10 w-[500px] h-[500px] rounded-full bg-rose-600/10 blur-[130px]" />
        </>
      )}

      {/* Solarpunk & Crimson fallback layers */}
      {theme === 'solarpunk' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f59e0b18_1px,transparent_1px),linear-gradient(to_bottom,#eab30818_1px,transparent_1px)] bg-[size:32px_32px] opacity-80" />
          <div className="absolute -top-32 left-10 w-[550px] h-[550px] rounded-full bg-amber-500/14 blur-[140px]" />
          <div className="absolute top-1/2 -right-20 w-[550px] h-[550px] rounded-full bg-yellow-500/10 blur-[140px]" />
          <div className="absolute -bottom-32 left-1/3 w-[500px] h-[500px] rounded-full bg-orange-600/10 blur-[130px]" />
        </>
      )}
      {theme === 'crimson' && (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e11d4818_1px,transparent_1px),linear-gradient(to_bottom,#9333ea18_1px,transparent_1px)] bg-[size:32px_32px] opacity-85" />
          <div className="absolute -top-32 right-10 w-[550px] h-[550px] rounded-full bg-rose-600/14 blur-[140px]" />
          <div className="absolute top-1/2 -left-32 w-[550px] h-[550px] rounded-full bg-purple-700/12 blur-[140px]" />
          <div className="absolute -bottom-20 right-1/3 w-[500px] h-[500px] rounded-full bg-red-600/12 blur-[130px]" />
        </>
      )}

      {/* DYNAMIC CURSOR-TRACKED RADIANCE SPOTLIGHT (Soft & Subdued) */}
      {/* 1. Wide Diffused Radiance Bloom */}
      <div
        className="absolute w-[500px] h-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-100 ease-out pointer-events-none"
        style={{
          left: `${mousePos.x}px`,
          top: `${mousePos.y}px`,
          background: `radial-gradient(circle, ${themeRadiance.primary} 0%, ${themeRadiance.secondary} 25%, transparent 60%)`,
          filter: 'blur(50px)',
          opacity: isMouseActive ? 0.45 : 0.15,
        }}
      />

      {/* 2. Concentrated Core Radiance Halo with Softer Ambient Transition */}
      <div
        className="absolute w-[200px] h-[200px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 ease-out pointer-events-none"
        style={{
          left: `${mousePos.x}px`,
          top: `${mousePos.y}px`,
          background: `radial-gradient(circle, ${themeRadiance.gridHighlight} 0%, ${themeRadiance.primary} 35%, transparent 65%)`,
          filter: 'blur(30px)',
          opacity: isMouseActive ? 0.35 : 0.1,
        }}
      />

      {/* 3. Subtle Illuminating Center Flare */}
      <div
        className="absolute w-[90px] h-[90px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-100 ease-out pointer-events-none"
        style={{
          left: `${mousePos.x}px`,
          top: `${mousePos.y}px`,
          background: `radial-gradient(circle, rgba(255, 255, 255, 0.04) 0%, ${themeRadiance.gridHighlight} 40%, transparent 70%)`,
          mixBlendMode: 'screen',
          opacity: isMouseActive ? 0.25 : 0.08,
        }}
      />
    </div>
  );
};
