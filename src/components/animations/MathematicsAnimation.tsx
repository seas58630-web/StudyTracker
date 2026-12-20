import React, { useEffect, useRef } from 'react';

export type MathVariant = 'complex' | 'fourier' | 'fractal';

interface MathematicsAnimationProps {
  isActive: boolean;
  variant?: MathVariant;
  onVariantChange?: (variant: MathVariant) => void;
}

export const MathematicsAnimation: React.FC<MathematicsAnimationProps> = ({
  isActive,
  variant = 'complex',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let theta = 0;
    const waveHistory: number[] = [];
    const maxWavePoints = 110;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;

      if (isActive) {
        theta += 0.04;
      }

      if (variant === 'complex') {
        // --- 1. ARGAND PLANE & EULER PHASOR (e^(iθ)) ---
        const planeRadius = 45;

        // Coordinate axes
        ctx.beginPath();
        ctx.moveTo(15, cy);
        ctx.lineTo(width - 15, cy);
        ctx.moveTo(cx, 10);
        ctx.lineTo(cx, height - 10);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Unit circle in Complex Plane
        ctx.beginPath();
        ctx.arc(cx, cy, planeRadius, 0, Math.PI * 2);
        ctx.strokeStyle = isActive ? 'rgba(167, 139, 250, 0.4)' : 'rgba(71, 85, 105, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Rotating Euler phasor vector: z = e^(i*theta) = cos(theta) + i*sin(theta)
        const vectorX = cx + Math.cos(theta) * planeRadius;
        const vectorY = cy - Math.sin(theta) * planeRadius;

        // Real projection (cos θ)
        ctx.beginPath();
        ctx.moveTo(vectorX, cy);
        ctx.lineTo(vectorX, vectorY);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([2, 2]);
        ctx.stroke();

        // Imaginary projection (sin θ)
        ctx.beginPath();
        ctx.moveTo(cx, vectorY);
        ctx.lineTo(vectorX, vectorY);
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.6)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setLineDash([]);

        // Phasor Vector arrow
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(vectorX, vectorY);
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Phasor tip
        ctx.beginPath();
        ctx.arc(vectorX, vectorY, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Labels
        ctx.font = '9px monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('Re (ℝ)', width - 38, cy - 4);
        ctx.fillText('Im (iℝ)', cx + 4, 18);
        ctx.fillStyle = '#c084fc';
        ctx.fillText('z = e^(iθ)', vectorX + 4, vectorY - 4);
      } else if (variant === 'fourier') {
        // --- 2. FOURIER SERIES HARMONIC EPICYCLES ---
        const fourierCenterX = 55;
        const fourierCenterY = cy;
        const waveStartX = 115;

        // Calculate epicycles for square wave decomposition: sum of odd harmonics (1, 3, 5)
        let curX = fourierCenterX;
        let curY = fourierCenterY;

        const harmonics = [1, 3, 5, 7];
        harmonics.forEach((n) => {
          const prevX = curX;
          const prevY = curY;
          const radius = (35 / n) * (4 / Math.PI);
          const angle = n * theta;

          curX += Math.cos(angle) * radius;
          curY += Math.sin(angle) * radius;

          // Harmonic circle
          ctx.beginPath();
          ctx.arc(prevX, prevY, radius, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.25)';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Harmonic vector
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(curX, curY);
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        });

        // Store wave history
        if (isActive) {
          waveHistory.unshift(curY);
          if (waveHistory.length > maxWavePoints) waveHistory.pop();
        }

        // Connecting pointer from epicycle to wave axis
        ctx.beginPath();
        ctx.moveTo(curX, curY);
        ctx.lineTo(waveStartX, curY);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Epicycle tip
        ctx.beginPath();
        ctx.arc(curX, curY, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        // Synthesized Wave Trace
        ctx.beginPath();
        waveHistory.forEach((yVal, i) => {
          const px = waveStartX + i * 1.1;
          if (i === 0) ctx.moveTo(px, yVal);
          else ctx.lineTo(px, yVal);
        });
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Center line
        ctx.beginPath();
        ctx.moveTo(waveStartX, cy);
        ctx.lineTo(width - 10, cy);
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.4)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else if (variant === 'fractal') {
        // --- 3. FRACTAL CHAOS & SIERPINSKI / HARMONIC POLAR ROSE ---
        // Generates dynamic self-similar geometric rose / harmonograph curves
        const k = 4 + Math.sin(theta * 0.5) * 2; // Petal multiplier
        const maxR = 48;

        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 6; a += 0.05) {
          const r = maxR * Math.cos((k * a) / 3) * Math.sin(a + theta);
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;

          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Inner nested harmonic fractal core
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 4; a += 0.08) {
          const r = (maxR * 0.5) * Math.sin((k * 1.5 * a) / 2 - theta);
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;

          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Core pulsating singularity
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isActive, variant]);

  const titles: Record<MathVariant, string> = {
    complex: 'Complex Argand Plane & Euler Phasor',
    fourier: 'Fourier Harmonic Epicycles & Synthesis',
    fractal: 'Fractal Geometry & Polar Harmonograph',
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900/40 border border-violet-500/20 backdrop-blur-xs w-full max-w-[280px]">
      <div className="text-[11px] font-mono font-medium text-violet-400 mb-1 flex items-center gap-1.5 truncate max-w-full">
        <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-violet-400 animate-ping' : 'bg-slate-500'}`} />
        <span className="truncate">{titles[variant]}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={240}
        height={125}
        className="w-full max-w-[240px] h-[125px]"
      />
    </div>
  );
};
