import React, { useEffect, useRef } from 'react';

export type PhysicsVariant = 'cradle' | 'waves' | 'orbit';

interface PhysicsAnimationProps {
  isActive: boolean;
  variant?: PhysicsVariant;
  onVariantChange?: (variant: PhysicsVariant) => void;
}

export const PhysicsAnimation: React.FC<PhysicsAnimationProps> = ({
  isActive,
  variant = 'cradle',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Orbit trail particles
    const orbitTrail: { x: number; y: number; alpha: number }[] = [];

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;

      if (isActive) {
        time += 0.05;
      }

      if (variant === 'cradle') {
        // --- 1. NEWTON'S CRADLE ---
        const topBarY = 22;
        const cradleWidth = 160;
        const startX = (width - cradleWidth) / 2;
        const numBalls = 5;
        const radius = 10;
        const stringLength = 65;
        const spacing = radius * 2 + 1;

        // Top bar
        ctx.beginPath();
        ctx.moveTo(startX - 15, topBarY);
        ctx.lineTo(startX + cradleWidth + 15, topBarY);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#475569';
        ctx.lineCap = 'round';
        ctx.stroke();

        // Supports
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(startX - 10, topBarY);
        ctx.lineTo(startX - 22, height - 10);
        ctx.moveTo(startX + cradleWidth + 10, topBarY);
        ctx.lineTo(startX + cradleWidth + 22, height - 10);
        ctx.strokeStyle = '#334155';
        ctx.stroke();

        let leftAngle = 0;
        let rightAngle = 0;

        if (isActive) {
          const maxAngle = Math.PI / 4.2;
          const cycle = Math.sin(time * 1.4);
          if (cycle > 0) {
            leftAngle = -Math.sin(cycle * Math.PI / 2) * maxAngle;
            rightAngle = 0;
          } else {
            leftAngle = 0;
            rightAngle = Math.sin(Math.abs(cycle) * Math.PI / 2) * maxAngle;
          }
        }

        for (let i = 0; i < numBalls; i++) {
          const anchorX = startX + 30 + i * spacing;
          let angle = 0;
          if (i === 0) angle = leftAngle;
          else if (i === numBalls - 1) angle = rightAngle;

          const ballX = anchorX + Math.sin(angle) * stringLength;
          const ballY = topBarY + Math.cos(angle) * stringLength;

          // Strings
          ctx.beginPath();
          ctx.moveTo(anchorX - 3, topBarY);
          ctx.lineTo(ballX, ballY);
          ctx.moveTo(anchorX + 3, topBarY);
          ctx.lineTo(ballX, ballY);
          ctx.lineWidth = 1;
          ctx.strokeStyle = isActive ? '#94a3b8' : '#64748b';
          ctx.stroke();

          // Ground shadow
          ctx.beginPath();
          const shadowScale = Math.max(0.3, 1 - (ballY - (topBarY + stringLength)) / 40);
          ctx.ellipse(ballX, height - 12, radius * shadowScale, 3 * shadowScale, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
          ctx.fill();

          // Chrome ball
          const grad = ctx.createRadialGradient(
            ballX - radius * 0.35,
            ballY - radius * 0.35,
            radius * 0.1,
            ballX,
            ballY,
            radius
          );

          if (isActive) {
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.3, '#7dd3fc');
            grad.addColorStop(0.7, '#0284c7');
            grad.addColorStop(1, '#0c4a6e');
          } else {
            grad.addColorStop(0, '#f8fafc');
            grad.addColorStop(0.4, '#94a3b8');
            grad.addColorStop(0.8, '#475569');
            grad.addColorStop(1, '#1e293b');
          }

          ctx.beginPath();
          ctx.arc(ballX, ballY, radius, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = isActive ? '#38bdf8' : '#64748b';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else if (variant === 'waves') {
        // --- 2. WAVE OPTICS & DOUBLE SLIT INTERFERENCE ---
        const cy = height / 2;
        const slitX = 65;
        const screenX = width - 25;
        const slitSpacing = 28;

        // Barrier with double slit
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(slitX, 10);
        ctx.lineTo(slitX, cy - slitSpacing / 2 - 5);
        ctx.moveTo(slitX, cy - slitSpacing / 2 + 5);
        ctx.lineTo(slitX, cy + slitSpacing / 2 - 5);
        ctx.moveTo(slitX, cy + slitSpacing / 2 + 5);
        ctx.lineTo(slitX, height - 10);
        ctx.stroke();

        // Incident planar waves on left
        const waveSpeed = time * 2;
        for (let x = 15; x < slitX; x += 12) {
          const wavePhase = (x - waveSpeed) % 12;
          ctx.beginPath();
          ctx.moveTo(x, 15);
          ctx.lineTo(x, height - 15);
          ctx.strokeStyle = `rgba(56, 189, 248, ${isActive ? Math.max(0.15, (1 - Math.abs(wavePhase) / 12) * 0.7) : 0.2})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Circular interfering wave fronts emerging from slits
        const slit1Y = cy - slitSpacing / 2;
        const slit2Y = cy + slitSpacing / 2;

        for (let r = 8; r < width - slitX; r += 14) {
          const animR = (r + waveSpeed * 3) % (width - slitX);
          ctx.beginPath();
          ctx.arc(slitX, slit1Y, animR, -Math.PI / 2.2, Math.PI / 2.2);
          ctx.strokeStyle = `rgba(56, 189, 248, ${isActive ? Math.max(0.05, 0.4 - animR / 200) : 0.1})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(slitX, slit2Y, animR, -Math.PI / 2.2, Math.PI / 2.2);
          ctx.strokeStyle = `rgba(14, 165, 233, ${isActive ? Math.max(0.05, 0.4 - animR / 200) : 0.1})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Detection screen on right with interference intensity curve
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(screenX, 10);
        ctx.lineTo(screenX, height - 10);
        ctx.stroke();

        // Intensity fringes on screen
        ctx.beginPath();
        for (let y = 10; y <= height - 10; y += 2) {
          const dy = y - cy;
          // Sinc / Cos double slit intensity formula: I = I_0 * cos^2(beta) * sinc^2(alpha)
          const beta = dy * 0.14;
          const alpha = dy * 0.04;
          const sinc = alpha === 0 ? 1 : Math.sin(alpha) / alpha;
          const intensity = Math.pow(Math.cos(beta) * sinc, 2);

          const fringeWidth = intensity * 20;
          if (y === 10) ctx.moveTo(screenX - fringeWidth, y);
          else ctx.lineTo(screenX - fringeWidth, y);

          if (isActive && intensity > 0.3) {
            ctx.fillStyle = `rgba(56, 189, 248, ${intensity * 0.8})`;
            ctx.fillRect(screenX - fringeWidth, y - 1, fringeWidth, 2);
          }
        }
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (variant === 'orbit') {
        // --- 3. PLANETARY GRAVITATIONAL ORBIT & KEPLER'S LAWS ---
        const cx = width / 2;
        const cy = height / 2;
        const semiMajor = 80;
        const semiMinor = 40;
        const focusOffset = 25; // Sun at focus

        // Star (Sun) at one focus
        const sunX = cx - focusOffset;
        const sunY = cy;

        // Solar corona / glow
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, 22);
        sunGrad.addColorStop(0, '#ffffff');
        sunGrad.addColorStop(0.3, '#fbbf24');
        sunGrad.addColorStop(0.7, '#f97316');
        sunGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');

        ctx.beginPath();
        ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
        ctx.fillStyle = sunGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(sunX, sunY, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#fef08a';
        ctx.fill();

        // Elliptical Orbit Track
        ctx.beginPath();
        ctx.ellipse(cx, cy, semiMajor, semiMinor, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isActive ? 'rgba(56, 189, 248, 0.4)' : 'rgba(71, 85, 105, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Keplerian Planet Motion (faster at perihelion)
        const orbitAngle = time * 0.8;
        const planetX = cx + Math.cos(orbitAngle) * semiMajor;
        const planetY = cy + Math.sin(orbitAngle) * semiMinor;

        // Record trail
        if (isActive) {
          orbitTrail.unshift({ x: planetX, y: planetY, alpha: 0.8 });
          if (orbitTrail.length > 25) orbitTrail.pop();
        }

        // Draw glowing orbital trail
        orbitTrail.forEach((pt, idx) => {
          pt.alpha *= 0.94;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(1, 4 - idx * 0.15), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(56, 189, 248, ${pt.alpha * 0.5})`;
          ctx.fill();
        });

        // Gravitational vector line to Star
        ctx.beginPath();
        ctx.moveTo(planetX, planetY);
        ctx.lineTo(sunX, sunY);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Planet Body
        const pGrad = ctx.createRadialGradient(planetX - 2, planetY - 2, 1, planetX, planetY, 7);
        pGrad.addColorStop(0, '#ffffff');
        pGrad.addColorStop(0.4, '#38bdf8');
        pGrad.addColorStop(1, '#0369a1');

        ctx.beginPath();
        ctx.arc(planetX, planetY, 6, 0, Math.PI * 2);
        ctx.fillStyle = pGrad;
        ctx.fill();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isActive, variant]);

  const titles: Record<PhysicsVariant, string> = {
    cradle: "Newton's Cradle (Conservation of Momentum)",
    waves: 'Wave Optics & Double Slit Interference',
    orbit: "Kepler's Planetary Gravitational Dynamics",
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900/40 border border-sky-500/20 backdrop-blur-xs w-full max-w-[280px]">
      <div className="text-[11px] font-mono font-medium text-sky-400 mb-1 flex items-center gap-1.5 truncate max-w-full">
        <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-sky-400 animate-ping' : 'bg-slate-500'}`} />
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
