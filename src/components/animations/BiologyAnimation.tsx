import React, { useEffect, useRef } from 'react';

export type BiologyVariant = 'dna' | 'neuron' | 'cardiac';

interface BiologyAnimationProps {
  isActive: boolean;
  variant?: BiologyVariant;
  onVariantChange?: (variant: BiologyVariant) => void;
}

export const BiologyAnimation: React.FC<BiologyAnimationProps> = ({
  isActive,
  variant = 'dna',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let rotation = 0;
    let ecgTime = 0;

    // ECG points buffer
    const ecgBuffer: number[] = [];
    const maxEcgPoints = 120;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;

      if (isActive) {
        rotation += 0.04;
        ecgTime += 0.06;
      }

      if (variant === 'dna') {
        // --- 1. 3D DNA DOUBLE HELIX ---
        const numNodes = 14;
        const helixRadius = 38;
        const verticalSpacing = (height - 24) / (numNodes - 1);
        const startY = 12;

        const basePairs = [
          { name1: 'A', name2: 'T', col1: '#ec4899', col2: '#38bdf8' },
          { name1: 'G', name2: 'C', col1: '#10b981', col2: '#f59e0b' },
          { name1: 'T', name2: 'A', col1: '#38bdf8', col2: '#ec4899' },
          { name1: 'C', name2: 'G', col1: '#f59e0b', col2: '#10b981' },
        ];

        interface DnaNode {
          y: number;
          x1: number;
          z1: number;
          x2: number;
          z2: number;
          pair: typeof basePairs[0];
        }

        const nodes: DnaNode[] = [];

        for (let i = 0; i < numNodes; i++) {
          const theta = rotation + i * 0.48;
          const y = startY + i * verticalSpacing;

          const x1 = cx + Math.cos(theta) * helixRadius;
          const z1 = Math.sin(theta);

          const x2 = cx + Math.cos(theta + Math.PI) * helixRadius;
          const z2 = Math.sin(theta + Math.PI);

          nodes.push({
            y,
            x1,
            z1,
            x2,
            z2,
            pair: basePairs[i % basePairs.length],
          });
        }

        nodes.forEach((node) => {
          const midX = (node.x1 + node.x2) / 2;
          const avgZ = (node.z1 + node.z2) / 2;
          const alpha = Math.max(0.2, (avgZ + 1.2) / 2.2);

          ctx.beginPath();
          ctx.moveTo(node.x1, node.y);
          ctx.lineTo(midX, node.y);
          ctx.strokeStyle = node.pair.col1;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(midX, node.y);
          ctx.lineTo(node.x2, node.y);
          ctx.strokeStyle = node.pair.col2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(midX, node.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        });

        ctx.globalAlpha = 1.0;

        ctx.beginPath();
        nodes.forEach((node, i) => {
          if (i === 0) ctx.moveTo(node.x1, node.y);
          else ctx.lineTo(node.x1, node.y);
        });
        ctx.strokeStyle = isActive ? 'rgba(236, 72, 153, 0.7)' : 'rgba(148, 163, 184, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        nodes.forEach((node, i) => {
          if (i === 0) ctx.moveTo(node.x2, node.y);
          else ctx.lineTo(node.x2, node.y);
        });
        ctx.strokeStyle = isActive ? 'rgba(56, 189, 248, 0.7)' : 'rgba(100, 116, 139, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        nodes.forEach((node) => {
          const r1 = 3.5 + node.z1 * 1.8;
          const grad1 = ctx.createRadialGradient(node.x1 - 1, node.y - 1, 0.5, node.x1, node.y, r1);
          grad1.addColorStop(0, '#ffffff');
          grad1.addColorStop(0.5, node.pair.col1);
          grad1.addColorStop(1, '#831843');

          ctx.beginPath();
          ctx.arc(node.x1, node.y, Math.max(1.5, r1), 0, Math.PI * 2);
          ctx.fillStyle = grad1;
          ctx.fill();

          const r2 = 3.5 + node.z2 * 1.8;
          const grad2 = ctx.createRadialGradient(node.x2 - 1, node.y - 1, 0.5, node.x2, node.y, r2);
          grad2.addColorStop(0, '#ffffff');
          grad2.addColorStop(0.5, node.pair.col2);
          grad2.addColorStop(1, '#0369a1');

          ctx.beginPath();
          ctx.arc(node.x2, node.y, Math.max(1.5, r2), 0, Math.PI * 2);
          ctx.fillStyle = grad2;
          ctx.fill();
        });
      } else if (variant === 'neuron') {
        // --- 2. NEURAL SYNAPTIC TRANSMISSION & ACTION POTENTIAL ---
        const somaX = 45;
        const somaY = cy;
        const axonEnd = width - 45;

        // Soma (Neuron cell body)
        const somaGrad = ctx.createRadialGradient(somaX, somaY, 2, somaX, somaY, 24);
        somaGrad.addColorStop(0, '#f472b6');
        somaGrad.addColorStop(0.5, '#db2777');
        somaGrad.addColorStop(1, '#831843');

        ctx.beginPath();
        ctx.arc(somaX, somaY, 18, 0, Math.PI * 2);
        ctx.fillStyle = somaGrad;
        ctx.fill();
        ctx.strokeStyle = '#fbcfe8';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Dendrites
        for (let d = 0; d < 6; d++) {
          const dAngle = Math.PI * 0.7 + (d * Math.PI) / 4.5;
          const dx = somaX + Math.cos(dAngle) * 32;
          const dy = somaY + Math.sin(dAngle) * 26;
          ctx.beginPath();
          ctx.moveTo(somaX + Math.cos(dAngle) * 14, somaY + Math.sin(dAngle) * 14);
          ctx.lineTo(dx, dy);
          ctx.strokeStyle = '#f472b6';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }

        // Axon Fiber with Myelin Sheaths
        ctx.beginPath();
        ctx.moveTo(somaX + 18, somaY);
        ctx.lineTo(axonEnd, somaY);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Myelin Sheath Nodes (Schwann cells)
        const myelinSegments = 4;
        const segmentWidth = 24;
        for (let m = 0; m < myelinSegments; m++) {
          const mx = somaX + 28 + m * (segmentWidth + 6);
          ctx.beginPath();
          ctx.roundRect(mx, somaY - 6, segmentWidth, 12, 3);
          ctx.fillStyle = '#fce7f3';
          ctx.fill();
          ctx.strokeStyle = '#ec4899';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Action potential electrical pulse propagating along axon
        if (isActive) {
          const pulseProgress = (rotation * 55) % (axonEnd - somaX - 20);
          const pulseX = somaX + 20 + pulseProgress;

          const pulseGrad = ctx.createRadialGradient(pulseX, somaY, 1, pulseX, somaY, 12);
          pulseGrad.addColorStop(0, '#ffffff');
          pulseGrad.addColorStop(0.3, '#38bdf8');
          pulseGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

          ctx.beginPath();
          ctx.arc(pulseX, somaY, 10, 0, Math.PI * 2);
          ctx.fillStyle = pulseGrad;
          ctx.fill();

          // Synaptic terminal neurotransmitter vesicles firing on right
          for (let v = 0; v < 8; v++) {
            const vAngle = -Math.PI / 3 + (v * Math.PI) / 10;
            const vx = axonEnd + 10 + Math.cos(vAngle) * (8 + (rotation * 15 + v * 3) % 18);
            const vy = somaY + Math.sin(vAngle) * (8 + (rotation * 15 + v * 3) % 18);
            ctx.beginPath();
            ctx.arc(vx, vy, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#38bdf8';
            ctx.fill();
          }
        }
      } else if (variant === 'cardiac') {
        // --- 3. CARDIAC CYCLE & REAL-TIME ECG WAVEFORM ---
        // Left side: Rhythmically pulsing heart chamber
        const heartX = 55;
        const heartY = cy;
        const pulseCycle = (ecgTime * 2) % (Math.PI * 2);
        // Systole / Diastole contraction
        const heartScale = 1 + (Math.sin(pulseCycle) > 0.7 ? 0.2 : -0.05);

        ctx.save();
        ctx.translate(heartX, heartY);
        ctx.scale(heartScale, heartScale);

        // Heart shape
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.bezierCurveTo(-14, -8, -18, -20, 0, -26);
        ctx.bezierCurveTo(18, -20, 14, -8, 0, 8);
        ctx.fillStyle = '#ec4899';
        ctx.fill();
        ctx.strokeStyle = '#fbcfe8';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Ventricle glow
        if (Math.sin(pulseCycle) > 0.7) {
          ctx.beginPath();
          ctx.arc(0, -10, 12, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.fill();
        }
        ctx.restore();

        // Right side: ECG Oscilloscope Grid and Waveform
        const ecgLeft = 110;
        const ecgRight = width - 15;
        const ecgCenterY = cy;

        // Grid lines
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.15)';
        ctx.lineWidth = 0.8;
        for (let gx = ecgLeft; gx <= ecgRight; gx += 16) {
          ctx.beginPath();
          ctx.moveTo(gx, 15);
          ctx.lineTo(gx, height - 15);
          ctx.stroke();
        }
        for (let gy = 15; gy <= height - 15; gy += 16) {
          ctx.beginPath();
          ctx.moveTo(ecgLeft, gy);
          ctx.lineTo(ecgRight, gy);
          ctx.stroke();
        }

        // Generate synthetic ECG P-Q-R-S-T wave point
        if (isActive) {
          const t = ecgTime % 3;
          let yOffset = 0;
          if (t > 0.4 && t < 0.7) {
            // P Wave (atrial depolarization)
            yOffset = -Math.sin((t - 0.4) * (Math.PI / 0.3)) * 6;
          } else if (t >= 0.8 && t < 0.9) {
            // Q Wave
            yOffset = 4;
          } else if (t >= 0.9 && t < 1.05) {
            // R Wave (ventricular contraction spike)
            yOffset = -35;
          } else if (t >= 1.05 && t < 1.15) {
            // S Wave
            yOffset = 8;
          } else if (t > 1.4 && t < 1.8) {
            // T Wave (ventricular repolarization)
            yOffset = -Math.sin((t - 1.4) * (Math.PI / 0.4)) * 9;
          }
          ecgBuffer.unshift(yOffset);
          if (ecgBuffer.length > maxEcgPoints) ecgBuffer.pop();
        }

        // Draw live ECG Trace line
        ctx.beginPath();
        const stepX = (ecgRight - ecgLeft) / maxEcgPoints;
        ecgBuffer.forEach((val, idx) => {
          const px = ecgRight - idx * stepX;
          const py = ecgCenterY + val;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Oscilloscope leading scanning head
        if (ecgBuffer.length > 0) {
          ctx.beginPath();
          ctx.arc(ecgRight, ecgCenterY + ecgBuffer[0], 3, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isActive, variant]);

  const titles: Record<BiologyVariant, string> = {
    dna: '3D Genomic Double Helix & Base Pairing',
    neuron: 'Action Potential & Synaptic Firing',
    cardiac: 'Cardiac Rhythm & ECG Electrocardiogram',
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900/40 border border-pink-500/20 backdrop-blur-xs w-full max-w-[280px]">
      <div className="text-[11px] font-mono font-medium text-pink-400 mb-1 flex items-center gap-1.5 truncate max-w-full">
        <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-pink-400 animate-ping' : 'bg-slate-500'}`} />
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
