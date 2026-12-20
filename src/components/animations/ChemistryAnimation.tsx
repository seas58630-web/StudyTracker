import React, { useEffect, useRef } from 'react';

export type ChemistryVariant = 'atom' | 'crystal' | 'benzene';

interface ChemistryAnimationProps {
  isActive: boolean;
  variant?: ChemistryVariant;
  onVariantChange?: (variant: ChemistryVariant) => void;
}

export const ChemistryAnimation: React.FC<ChemistryAnimationProps> = ({
  isActive,
  variant = 'atom',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let angle = 0;

    // Orbits configuration for atom
    const orbits = [
      { rx: 55, ry: 20, rotation: 0, speed: 0.04, color: '#10b981', electronCount: 2 },
      { rx: 55, ry: 20, rotation: Math.PI / 3, speed: 0.032, color: '#34d399', electronCount: 2 },
      { rx: 55, ry: 20, rotation: (2 * Math.PI) / 3, speed: 0.045, color: '#6ee7b7', electronCount: 2 },
    ];

    // 3D Crystal Lattice Nodes (Face-Centered Cubic / Diamondoid unit cell)
    const baseLatticeNodes = [
      // 8 Cube Corners
      { x: -1, y: -1, z: -1, type: 'C' },
      { x: 1, y: -1, z: -1, type: 'C' },
      { x: 1, y: 1, z: -1, type: 'C' },
      { x: -1, y: 1, z: -1, type: 'C' },
      { x: -1, y: -1, z: 1, type: 'C' },
      { x: 1, y: -1, z: 1, type: 'C' },
      { x: 1, y: 1, z: 1, type: 'C' },
      { x: -1, y: 1, z: 1, type: 'C' },
      // 6 Face Centers
      { x: 0, y: 0, z: -1, type: 'FCC' },
      { x: 0, y: 0, z: 1, type: 'FCC' },
      { x: 0, y: -1, z: 0, type: 'FCC' },
      { x: 0, y: 1, z: 0, type: 'FCC' },
      { x: -1, y: 0, z: 0, type: 'FCC' },
      { x: 1, y: 0, z: 0, type: 'FCC' },
      // Center interstitial atom
      { x: 0, y: 0, z: 0, type: 'Core' },
    ];

    // Covalent bonds between vertices
    const latticeBonds = [
      // Cube frame edges
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
      // Face center cross connections
      [8, 0], [8, 1], [8, 2], [8, 3],
      [9, 4], [9, 5], [9, 6], [9, 7],
      [14, 8], [14, 9], [14, 10], [14, 11], [14, 12], [14, 13],
    ];

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const width = canvas.width;
      const height = canvas.height;

      if (isActive) {
        angle += 0.035;
      }

      const activeVariant = variant === ('flask' as any) ? 'crystal' : variant;

      if (activeVariant === 'atom') {
        // --- 1. ATOMIC ORBITALS & NUCLEUS ---
        const nucleusRadius = 14;
        const nucleusGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, nucleusRadius + 6);
        nucleusGrad.addColorStop(0, '#fef08a');
        nucleusGrad.addColorStop(0.4, '#10b981');
        nucleusGrad.addColorStop(0.8, '#047857');
        nucleusGrad.addColorStop(1, 'rgba(6, 78, 59, 0)');

        ctx.beginPath();
        ctx.arc(cx, cy, nucleusRadius + 6, 0, Math.PI * 2);
        ctx.fillStyle = nucleusGrad;
        ctx.fill();

        const subParticles = [
          { ox: -3, oy: -3, c: '#34d399' },
          { ox: 3, oy: -3, c: '#10b981' },
          { ox: -2, oy: 4, c: '#059669' },
          { ox: 4, oy: 3, c: '#6ee7b7' },
        ];

        subParticles.forEach((p) => {
          ctx.beginPath();
          const pulse = isActive ? Math.sin(angle * 2 + p.ox) * 1.5 : 0;
          ctx.arc(cx + p.ox + pulse * 0.3, cy + p.oy + pulse * 0.3, 4, 0, Math.PI * 2);
          ctx.fillStyle = p.c;
          ctx.fill();
        });

        orbits.forEach((orbit, orbitIdx) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(orbit.rotation);

          ctx.beginPath();
          ctx.ellipse(0, 0, orbit.rx, orbit.ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = isActive ? 'rgba(52, 211, 153, 0.4)' : 'rgba(71, 85, 105, 0.3)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash(isActive ? [4, 2] : [2, 4]);
          ctx.stroke();
          ctx.setLineDash([]);

          for (let e = 0; e < orbit.electronCount; e++) {
            const electronAngle = angle * (orbit.speed / 0.04) * (orbitIdx % 2 === 0 ? 1 : -1) + (e * Math.PI);
            const ex = Math.cos(electronAngle) * orbit.rx;
            const ey = Math.sin(electronAngle) * orbit.ry;

            const eGrad = ctx.createRadialGradient(ex, ey, 1, ex, ey, 8);
            eGrad.addColorStop(0, '#ffffff');
            eGrad.addColorStop(0.3, orbit.color);
            eGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');

            ctx.beginPath();
            ctx.arc(ex, ey, 7, 0, Math.PI * 2);
            ctx.fillStyle = eGrad;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(ex, ey, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
          }
          ctx.restore();
        });
      } else if (activeVariant === 'crystal') {
        // --- 2. 3D ROTATING MOLECULAR CRYSTAL LATTICE & COVALENT NETWORK ---
        const rotY = angle * 0.9;
        const rotX = Math.sin(angle * 0.4) * 0.4 + 0.35;
        const scale = 36;

        // Transform 3D coordinates
        interface TransformedNode {
          id: number;
          px: number;
          py: number;
          pz: number;
          scaleFactor: number;
          type: string;
        }

        const transformed: TransformedNode[] = baseLatticeNodes.map((n, idx) => {
          // Lattice phonon thermal vibration oscillation
          const vibX = isActive ? Math.sin(angle * 3.5 + idx) * 0.06 : 0;
          const vibY = isActive ? Math.cos(angle * 3.2 + idx * 2) * 0.06 : 0;
          const vibZ = isActive ? Math.sin(angle * 3.8 + idx * 3) * 0.06 : 0;

          const x0 = n.x + vibX;
          const y0 = n.y + vibY;
          const z0 = n.z + vibZ;

          // Yaw rotation around Y axis
          const x1 = x0 * Math.cos(rotY) + z0 * Math.sin(rotY);
          const z1 = -x0 * Math.sin(rotY) + z0 * Math.cos(rotY);

          // Pitch rotation around X axis
          const y2 = y0 * Math.cos(rotX) - z1 * Math.sin(rotX);
          const z2 = y0 * Math.sin(rotX) + z1 * Math.cos(rotX);

          // Perspective depth projection
          const fov = 3.2;
          const perspective = fov / (fov + z2);
          const px = cx + x1 * scale * perspective;
          const py = cy + y2 * scale * perspective;

          return {
            id: idx,
            px,
            py,
            pz: z2,
            scaleFactor: perspective,
            type: n.type,
          };
        });

        // Draw Covalent Bonds with depth sorting
        latticeBonds.forEach(([i1, i2]) => {
          const p1 = transformed[i1];
          const p2 = transformed[i2];
          if (!p1 || !p2) return;

          const avgZ = (p1.pz + p2.pz) / 2;
          const bondAlpha = Math.max(0.15, Math.min(0.9, (avgZ + 2) / 3.5));

          ctx.beginPath();
          ctx.moveTo(p1.px, p1.py);
          ctx.lineTo(p2.px, p2.py);
          ctx.strokeStyle = `rgba(52, 211, 153, ${bondAlpha * (isActive ? 0.75 : 0.35)})`;
          ctx.lineWidth = Math.max(0.8, 2.2 * ((p1.scaleFactor + p2.scaleFactor) / 2));
          ctx.stroke();

          // Traveling electron density packet across bond
          if (isActive && (i1 + i2) % 3 === 0) {
            const t = (angle * 1.5 + (i1 * 0.4)) % 1;
            const bx = p1.px + (p2.px - p1.px) * t;
            const by = p1.py + (p2.py - p1.py) * t;
            ctx.beginPath();
            ctx.arc(bx, by, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#34d399';
            ctx.shadowBlur = 4;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        });

        // Depth Sort and Render Atomic Nodes (Back to Front)
        const sortedNodes = [...transformed].sort((a, b) => a.pz - b.pz);

        sortedNodes.forEach((node) => {
          const depthAlpha = Math.max(0.3, Math.min(1, (node.pz + 2) / 3.5));
          const baseRadius = node.type === 'Core' ? 6.5 : node.type === 'FCC' ? 5.5 : 4.5;
          const atomRadius = Math.max(2, baseRadius * node.scaleFactor);

          const grad = ctx.createRadialGradient(
            node.px - atomRadius * 0.35,
            node.py - atomRadius * 0.35,
            atomRadius * 0.1,
            node.px,
            node.py,
            atomRadius
          );

          if (node.type === 'Core') {
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.35, '#f59e0b');
            grad.addColorStop(0.8, '#b45309');
            grad.addColorStop(1, '#451a03');
          } else if (node.type === 'FCC') {
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.3, '#34d399');
            grad.addColorStop(0.7, '#059669');
            grad.addColorStop(1, '#064e3b');
          } else {
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.35, '#10b981');
            grad.addColorStop(0.75, '#047857');
            grad.addColorStop(1, '#022c22');
          }

          ctx.save();
          ctx.globalAlpha = depthAlpha;

          ctx.beginPath();
          ctx.arc(node.px, node.py, atomRadius, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.strokeStyle = '#a7f3d0';
          ctx.lineWidth = 0.8;
          ctx.stroke();

          ctx.restore();
        });
      } else if (activeVariant === 'benzene') {
        // --- 3. BENZENE RING & AROMATIC PI-ELECTRON RESONANCE ---
        const hexRadius = 38;
        const vertices: { x: number; y: number }[] = [];

        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          vertices.push({
            x: cx + Math.cos(a) * hexRadius,
            y: cy + Math.sin(a) * hexRadius,
          });
        }

        // Outer Hexagonal Sigma Bond Skeleton
        ctx.beginPath();
        vertices.forEach((v, i) => {
          if (i === 0) ctx.moveTo(v.x, v.y);
          else ctx.lineTo(v.x, v.y);
        });
        ctx.closePath();
        ctx.strokeStyle = isActive ? '#34d399' : '#64748b';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Carbon Atoms (Vertices)
        vertices.forEach((v, idx) => {
          ctx.beginPath();
          ctx.arc(v.x, v.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#10b981';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Hydrogen bonds outward
          const hAngle = (idx * Math.PI) / 3 - Math.PI / 6;
          const hx = v.x + Math.cos(hAngle) * 14;
          const hy = v.y + Math.sin(hAngle) * 14;
          ctx.beginPath();
          ctx.moveTo(v.x, v.y);
          ctx.lineTo(hx, hy);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(hx, hy, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#94a3b8';
          ctx.fill();
        });

        // Delocalized Pi-Electron Cloud Inner Ring with Rotation
        const innerRingRadius = 22;
        ctx.beginPath();
        ctx.arc(cx, cy, innerRingRadius, 0, Math.PI * 2);
        ctx.strokeStyle = isActive ? 'rgba(52, 211, 153, 0.8)' : 'rgba(71, 85, 105, 0.4)';
        ctx.lineWidth = 2;
        ctx.setLineDash(isActive ? [6, 4] : [3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Orbiting resonant electron wave packets inside ring
        if (isActive) {
          for (let p = 0; p < 6; p++) {
            const pAngle = angle * 1.5 + (p * Math.PI) / 3;
            const px = cx + Math.cos(pAngle) * innerRingRadius;
            const py = cy + Math.sin(pAngle) * innerRingRadius;

            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#34d399';
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isActive, variant]);

  const titles: Record<ChemistryVariant, string> = {
    atom: 'Atomic Orbitals & Quantum Shells',
    crystal: '3D Molecular Crystal Lattice & Covalent Network',
    benzene: 'Aromatic Benzene Resonance Ring',
  };

  const currentTitle = titles[variant as ChemistryVariant] || titles.crystal;

  return (
    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900/40 border border-emerald-500/20 backdrop-blur-xs w-full max-w-[280px]">
      <div className="text-[11px] font-mono font-medium text-emerald-400 mb-1 flex items-center gap-1.5 truncate max-w-full">
        <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
        <span className="truncate">{currentTitle}</span>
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
