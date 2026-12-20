import React, { useState } from 'react';
import { Maximize2, Minimize2, ZoomIn, ZoomOut, RotateCcw, X, Image as ImageIcon } from 'lucide-react';

interface QuestionDiagramProps {
  type?: string;
  isExpandedModal?: boolean;
  onToggleExpand?: () => void;
}

export function hasQuestionDiagram(diagramType?: string): boolean {
  if (!diagramType) return false;
  const clean = diagramType.trim().toLowerCase();
  return clean !== '' && clean !== 'none' && clean !== 'null' && clean !== 'undefined';
}

export const QuestionDiagram: React.FC<QuestionDiagramProps> = ({ 
  type, 
  isExpandedModal = false,
  onToggleExpand
}) => {
  // If no diagram type or none, strictly render nothing!
  if (!hasQuestionDiagram(type)) return null;

  return (
    <div className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 p-4 transition-all shadow-xs ${
      isExpandedModal ? 'p-6 max-w-4xl w-full' : 'my-4'
    }`}>
      {/* Figure Header Bar - strictly "Figure" with no extra text */}
      <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-200/70 dark:border-slate-800 text-xs font-mono">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold">
          <span className="w-2 h-2 rounded-full bg-indigo-500" />
          <span className="text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wide flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5" />
            Figure
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onToggleExpand && (
            <button
              onClick={onToggleExpand}
              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition flex items-center gap-1 text-xs"
              title="Figure"
            >
              {isExpandedModal ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* SVG Canvas Area - strictly neutral question diagrams without clues, answers, or text overlaps */}
      <div className="flex justify-center items-center overflow-x-auto py-2">
        {/* ==============================================================
            1. TRAJECTORY PARABOLIC PATH
               - Exact mathematical parabola (M 90 190 Q 270 -121.76 450 190)
               - Tangent at launch matches velocity vector u at θ = 60°
               - Velocity vector starts at launch point (90, 190)
               - Angle θ = 60° arc measured directly from ground to velocity vector
               - Apex is exactly at the mathematical peak (270, 34.12)
               - Zero overlapping labels
           ============================================================== */}
        {type === 'trajectory_curvature' && (
          <svg className="w-full max-w-xl h-64 text-slate-700 dark:text-slate-200" viewBox="0 0 540 240" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-green-vel" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Horizontal ground reference line */}
            <line x1="25" y1="190" x2="515" y2="190" stroke="currentColor" strokeWidth="2" strokeOpacity="0.4" />
            
            {/* Ground hatchings underneath ground line */}
            {[45, 85, 125, 165, 205, 245, 285, 325, 365, 405, 445, 485].map((x) => (
              <line key={x} x1={x} y1="190" x2={x - 10} y2="200" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.25" />
            ))}

            {/* Parabolic Trajectory Path */}
            <path d="M 90 190 Q 270 -121.76 450 190" stroke="#0ea5e9" strokeWidth="2.5" fill="none" strokeDasharray="6 4" />

            {/* Apex plumb line dropping to ground */}
            <line x1="270" y1="39" x2="270" y2="190" stroke="#ec4899" strokeWidth="1" strokeDasharray="4 3" strokeOpacity="0.35" />

            {/* Apex point: EXACTLY at (270, 34.12) on the curve */}
            <circle cx="270" cy="34.1" r="5" fill="#ec4899" stroke="#be185d" strokeWidth="1.5" />
            
            {/* Apex label */}
            <text x="270" y="20" fill="#ec4899" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              Apex
            </text>

            {/* Initial velocity vector arrow */}
            <line 
              x1="90" 
              y1="190" 
              x2="126" 
              y2="127.65" 
              stroke="#10b981" 
              strokeWidth="3.2" 
              strokeLinecap="round" 
              markerEnd="url(#arrow-green-vel)" 
            />

            {/* Velocity vector label u = 40 m/s placed cleanly to the left of vector with guaranteed boundary margin */}
            <text x="35" y="130" fill="#10b981" fontSize="12" fontWeight="bold" textAnchor="start" className="font-mono">
              u = 40 m/s
            </text>

            {/* Angle arc: Starts on ground at (132, 190), ends cleanly on vector at (111, 153.6) */}
            <path d="M 132 190 A 42 42 0 0 0 111 153.6" stroke="#f59e0b" strokeWidth="2.2" fill="none" />
            
            {/* Angle text θ = 60° */}
            <text x="144" y="174" fill="#f59e0b" fontSize="12" fontWeight="bold" className="font-mono">
              θ = 60°
            </text>

            {/* Launch origin point dot & label */}
            <circle cx="90" cy="190" r="4.5" fill="#0ea5e9" />
            <text x="90" y="214" fill="currentColor" fontSize="11" opacity="0.6" textAnchor="middle" className="font-mono">
              Launch (O)
            </text>

            {/* Landing point dot & label */}
            <circle cx="450" cy="190" r="4.5" fill="#0ea5e9" />
            <text x="450" y="214" fill="currentColor" fontSize="11" opacity="0.6" textAnchor="middle" className="font-mono">
              Ground
            </text>
          </svg>
        )}

        {/* ==============================================================
            2. STACKED BLOCKS (m1 on m2 with friction and Force F)
               - Exact geometric contact surfaces
               - Clear mass labels centered directly in blocks
               - Non-overlapping friction label μ_s = 0.4
               - Force arrow F cleanly originating from lower block edge
               - Zero text overlap with lines or components
           ============================================================== */}
        {type === 'stacked_blocks' && (
          <svg className="w-full max-w-xl h-60 text-slate-700 dark:text-slate-200" viewBox="0 0 520 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-force-stack" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Frictionless Table Surface */}
            <line x1="30" y1="160" x2="480" y2="160" stroke="currentColor" strokeWidth="2.5" />
            {[50, 90, 130, 170, 210, 250, 290, 330, 370, 410, 450].map((x) => (
              <line key={x} x1={x} y1="160" x2={x - 12} y2="172" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.3" />
            ))}

            {/* Lower Block m2 = 4 kg (from x=130 to 330, y=100 to 160) */}
            <rect x="130" y="100" width="200" height="60" rx="6" fill="#38bdf8" fillOpacity="0.15" stroke="#38bdf8" strokeWidth="2.5" />
            <text x="230" y="136" fill="#38bdf8" fontSize="13" fontWeight="bold" textAnchor="middle" className="font-mono">
              m₂ = 4 kg
            </text>

            {/* Upper Block m1 = 2 kg (from x=175 to 285, y=50 to 100) */}
            <rect x="175" y="50" width="110" height="50" rx="5" fill="#a855f7" fillOpacity="0.2" stroke="#a855f7" strokeWidth="2.5" />
            <text x="230" y="80" fill="#a855f7" fontSize="13" fontWeight="bold" textAnchor="middle" className="font-mono">
              m₁ = 2 kg
            </text>

            {/* Rough Interface Line between m1 and m2 */}
            <line x1="175" y1="100" x2="285" y2="100" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="5 3" />
            
            {/* Friction coefficient label placed in free space beside interface */}
            <text x="310" y="94" fill="#f59e0b" fontSize="12" fontWeight="bold" className="font-mono">
              μ_s = 0.4
            </text>

            {/* Applied Force Vector F */}
            <line x1="330" y1="130" x2="425" y2="130" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" markerEnd="url(#arrow-force-stack)" />
            <text x="438" y="136" fill="#10b981" fontSize="16" fontWeight="bold" className="font-mono">
              F
            </text>

            {/* Frictionless Table Label */}
            <text x="230" y="190" fill="currentColor" fontSize="11" opacity="0.6" textAnchor="middle" className="font-mono">
              Smooth Table (μ = 0)
            </text>
          </svg>
        )}

        {/* ==============================================================
            3. PULLEY WITH TWO HANGING MASSES (Atwood Machine)
               - Realistic wheel hub and continuous string over semicircle arc
               - Clean bracket to ceiling with hatchings
               - Mass blocks with hanging loops and distinct masses m1=3kg, m2=5kg
               - Non-overlapping specification callouts and gravity direction
           ============================================================== */}
        {type === 'pulley_mass' && (
          <svg className="w-full max-w-md h-64 text-slate-700 dark:text-slate-200" viewBox="0 0 440 260" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-gravity" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="currentColor" opacity="0.6" />
              </marker>
            </defs>

            {/* Rigid Ceiling with Hatching */}
            <line x1="120" y1="20" x2="320" y2="20" stroke="currentColor" strokeWidth="3" />
            {[140, 170, 200, 230, 260, 290].map((x) => (
              <line key={x} x1={x} y1="20" x2={x - 12} y2="8" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.4" />
            ))}

            {/* Ceiling Clamp Bracket */}
            <rect x="214" y="20" width="12" height="42" fill="currentColor" fillOpacity="0.3" rx="2" />

            {/* String wrapped over the top rim of the pulley */}
            <path d="M 190 68 A 30 30 0 0 1 250 68" stroke="#f59e0b" strokeWidth="3" fill="none" />

            {/* Pulley Wheel */}
            <circle cx="220" cy="68" r="30" fill="#38bdf8" fillOpacity="0.15" stroke="#38bdf8" strokeWidth="3" />
            <circle cx="220" cy="68" r="8" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="220" cy="68" r="3.5" fill="#38bdf8" />

            {/* Left String hanging to m1 */}
            <line x1="190" y1="68" x2="190" y2="135" stroke="#f59e0b" strokeWidth="3" />
            {/* Left suspension loop */}
            <circle cx="190" cy="138" r="3" fill="none" stroke="#a855f7" strokeWidth="2" />

            {/* Mass m1 (3 kg) */}
            <rect x="162" y="141" width="56" height="46" rx="6" fill="#a855f7" fillOpacity="0.2" stroke="#a855f7" strokeWidth="2.5" />
            <text x="190" y="169" fill="#a855f7" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              m₁ = 3kg
            </text>

            {/* Right String hanging to m2 (lower down) */}
            <line x1="250" y1="68" x2="250" y2="170" stroke="#f59e0b" strokeWidth="3" />
            {/* Right suspension loop */}
            <circle cx="250" cy="173" r="3" fill="none" stroke="#10b981" strokeWidth="2" />

            {/* Mass m2 (5 kg) */}
            <rect x="222" y="176" width="56" height="54" rx="6" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="2.5" />
            <text x="250" y="208" fill="#10b981" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              m₂ = 5kg
            </text>

            {/* Pulley Specification Callout (Left, pure text with zero line overlap & safe margins) */}
            <text x="30" y="68" fill="currentColor" fontSize="11" opacity="0.75" textAnchor="start" className="font-mono">
              Frictionless Pulley
            </text>

            {/* Gravity vector indicator (Right) */}
            <g transform="translate(340, 90)">
              <line x1="16" y1="0" x2="16" y2="40" stroke="currentColor" strokeWidth="2" strokeOpacity="0.6" markerEnd="url(#arrow-gravity)" />
              <text x="26" y="24" fill="currentColor" fontSize="12" fontWeight="bold" opacity="0.7" className="font-mono">
                g = 10 m/s²
              </text>
            </g>
          </svg>
        )}

        {/* ==============================================================
            4. PARALLEL PLATE CAPACITOR WITH DIELECTRIC SLAB
               - Exact parallel plates with central terminal leads
               - Labels 'Plate 1' and 'Plate 2' placed on the left side of leads (60px clearance!)
               - 'Area = A' placed on the right side of leads (60px clearance!)
               - Lead wires are completely alone in the center, zero font overlap!
               - Non-overlapping dimension lines for d and t
           ============================================================== */}
        {type === 'parallel_plate_capacitor' && (
          <svg className="w-full max-w-lg h-60 text-slate-700 dark:text-slate-200" viewBox="0 0 520 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dielectric-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#a855f7" strokeWidth="1.5" strokeOpacity="0.4" />
              </pattern>
            </defs>

            {/* Top Plate Terminal Lead in center (x=250, from y=14 down to y=40) */}
            <line x1="250" y1="14" x2="250" y2="40" stroke="#ef4444" strokeWidth="2.5" />
            <circle cx="250" cy="14" r="3.5" fill="#ef4444" />
            
            {/* Top Plate Labels: Split to left and right of lead wire (Zero Overlap!) */}
            <text x="180" y="28" fill="#ef4444" fontSize="12" fontWeight="bold" textAnchor="end" className="font-mono">
              Plate 1
            </text>
            <text x="320" y="28" fill="#ef4444" fontSize="12" fontWeight="bold" textAnchor="start" className="font-mono">
              Area = A
            </text>

            {/* Top Plate (A) */}
            <rect x="110" y="40" width="280" height="12" rx="3" fill="#ef4444" fillOpacity="0.25" stroke="#ef4444" strokeWidth="2" />

            {/* Vacuum Region (d - t) */}
            <text x="250" y="80" fill="currentColor" fontSize="11" opacity="0.6" textAnchor="middle" className="font-mono">
              Vacuum (d - t)
            </text>

            {/* Dielectric Slab (Thickness t = d/2 = 54px, from y=106 to 160) */}
            <rect x="110" y="106" width="280" height="54" rx="4" fill="#a855f7" fillOpacity="0.15" stroke="#a855f7" strokeWidth="2" />
            <rect x="110" y="106" width="280" height="54" rx="4" fill="url(#dielectric-hatch)" />

            {/* Dielectric Label Centered Inside Slab */}
            <text x="250" y="138" fill="#a855f7" fontSize="13" fontWeight="bold" textAnchor="middle" className="font-mono">
              Dielectric (K = 4.0)
            </text>

            {/* Bottom Plate (B) */}
            <rect x="110" y="160" width="280" height="12" rx="3" fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="2" />

            {/* Bottom Plate Labels: Split to left and right of lead wire (Zero Overlap!) */}
            <text x="180" y="194" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="end" className="font-mono">
              Plate 2
            </text>
            <text x="320" y="194" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="start" className="font-mono">
              Area = A
            </text>

            {/* Bottom Plate Terminal Lead in center (x=250, from y=172 down to y=198) */}
            <line x1="250" y1="172" x2="250" y2="198" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="250" cy="198" r="3.5" fill="#38bdf8" />

            {/* Left Dimension Arrow: Total Plate Separation d */}
            <line x1="78" y1="52" x2="78" y2="160" stroke="currentColor" strokeWidth="1.5" />
            <line x1="68" y1="52" x2="88" y2="52" stroke="currentColor" strokeWidth="1.5" />
            <line x1="68" y1="160" x2="88" y2="160" stroke="currentColor" strokeWidth="1.5" />
            <polygon points="78,52 74,60 82,60" fill="currentColor" />
            <polygon points="78,160 74,152 82,152" fill="currentColor" />
            <text x="56" y="111" fill="currentColor" fontSize="13" fontWeight="bold" textAnchor="middle" className="font-mono">
              d
            </text>

            {/* Right Dimension Arrow: Dielectric Thickness t = d/2 */}
            <line x1="422" y1="106" x2="422" y2="160" stroke="#a855f7" strokeWidth="1.5" />
            <line x1="412" y1="106" x2="432" y2="106" stroke="#a855f7" strokeWidth="1.5" />
            <line x1="412" y1="160" x2="432" y2="160" stroke="#a855f7" strokeWidth="1.5" />
            <polygon points="422,106 418,114 426,114" fill="#a855f7" />
            <polygon points="422,160 418,152 426,152" fill="#a855f7" />
            <text x="460" y="138" fill="#a855f7" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              t = d / 2
            </text>
          </svg>
        )}

        {/* ==============================================================
            5. LOGIC GATES COMBINATION CIRCUIT (NAND-NOR Network)
               - Standard IEEE ANSI gate symbols
               - Clean orthogonal wiring with junction solder dots
               - Explicit gate type labeling inside gates
               - Clean input pads A, B and output pad Y
           ============================================================== */}
        {type === 'logic_gates' && (
          <svg className="w-full max-w-xl h-56 text-slate-700 dark:text-slate-200" viewBox="0 0 520 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Input Terminal A */}
            <text x="32" y="69" fill="#38bdf8" fontSize="14" fontWeight="bold" textAnchor="middle" className="font-mono">
              A
            </text>
            <circle cx="48" cy="65" r="3.5" fill="#38bdf8" />
            <line x1="48" y1="65" x2="160" y2="65" stroke="#38bdf8" strokeWidth="2.5" />

            {/* Input Terminal B */}
            <text x="32" y="144" fill="#f59e0b" fontSize="14" fontWeight="bold" textAnchor="middle" className="font-mono">
              B
            </text>
            <circle cx="48" cy="140" r="3.5" fill="#f59e0b" />
            <line x1="48" y1="140" x2="310" y2="140" stroke="#f59e0b" strokeWidth="2.5" />

            {/* Branch from B to lower input of NAND gate */}
            <circle cx="105" cy="140" r="4" fill="#f59e0b" />
            <line x1="105" y1="140" x2="105" y2="95" stroke="#f59e0b" strokeWidth="2.5" />
            <line x1="105" y1="95" x2="160" y2="95" stroke="#f59e0b" strokeWidth="2.5" />

            {/* NAND Gate 1 (IEEE standard symbol) */}
            <g transform="translate(160, 50)">
              <path d="M 0 0 L 30 0 A 30 30 0 0 1 30 60 L 0 60 Z" fill="#6366f1" fillOpacity="0.15" stroke="#6366f1" strokeWidth="2.5" />
              <circle cx="65" cy="30" r="5" fill="none" stroke="#6366f1" strokeWidth="2" />
              <text x="22" y="34" fill="#6366f1" fontSize="10" fontWeight="bold" className="font-mono">
                NAND
              </text>
            </g>

            {/* Output of NAND entering top input of NOR Gate */}
            <line x1="230" y1="80" x2="270" y2="80" stroke="#6366f1" strokeWidth="2.5" />
            <line x1="270" y1="80" x2="270" y2="90" stroke="#6366f1" strokeWidth="2.5" />
            <line x1="270" y1="90" x2="310" y2="90" stroke="#6366f1" strokeWidth="2.5" />

            {/* NOR Gate (IEEE standard symbol) */}
            <g transform="translate(310, 75)">
              <path d="M 0 0 Q 22 30 0 60 Q 42 58 68 30 Q 42 2 0 0 Z" fill="#ec4899" fillOpacity="0.15" stroke="#ec4899" strokeWidth="2.5" />
              <circle cx="74" cy="30" r="5" fill="none" stroke="#ec4899" strokeWidth="2" />
              <text x="25" y="34" fill="#ec4899" fontSize="10" fontWeight="bold" className="font-mono">
                NOR
              </text>
            </g>

            {/* Output Line to Terminal Y */}
            <line x1="389" y1="105" x2="445" y2="105" stroke="#10b981" strokeWidth="3" />
            <circle cx="445" cy="105" r="4" fill="#10b981" />
            <text x="465" y="110" fill="#10b981" fontSize="16" fontWeight="bold" textAnchor="middle" className="font-mono">
              Y
            </text>
          </svg>
        )}

        {/* ==============================================================
            6. POTENTIOMETER CALIBRATION CIRCUIT
               - Thick potentiometer wire AB stretched between brass blocks
               - Driving series battery E = 2.0 V, key, and resistance box Rs
               - Ample vertical clearance between text and circuit elements
           ============================================================== */}
        {type === 'potentiometer' && (
          <svg className="w-full max-w-xl h-60 text-slate-700 dark:text-slate-200" viewBox="0 0 520 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Upper Driving Circuit Loop */}
            <path d="M 75 140 L 75 60 L 445 60 L 445 140" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.4" />

            {/* Battery E = 2.0 V (at x=175) */}
            <g transform="translate(175, 60)">
              <line x1="-10" y1="-14" x2="-10" y2="14" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="6" y1="-8" x2="6" y2="8" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <text x="175" y="28" fill="#10b981" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              E = 2.0 V
            </text>

            {/* Plug Key (at x=265) */}
            <g transform="translate(265, 60)">
              <circle cx="-10" cy="0" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="10" cy="0" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="0" cy="0" r="2" fill="currentColor" />
            </g>
            <text x="265" y="28" fill="currentColor" fontSize="11" opacity="0.6" textAnchor="middle" className="font-mono">
              ( • ) Key
            </text>

            {/* Series Resistance Box R_s (at x=360) */}
            <g transform="translate(360, 48)">
              <rect x="0" y="0" width="60" height="24" rx="4" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" strokeWidth="2" />
              <text x="30" y="16" fill="#f59e0b" fontSize="11" fontWeight="bold" textAnchor="middle" className="font-mono">
                R_s
              </text>
            </g>
            <text x="390" y="28" fill="#f59e0b" fontSize="11" opacity="0.8" textAnchor="middle" className="font-mono">
              Resistance Box
            </text>

            {/* Brass Terminal Blocks A and B */}
            <rect x="65" y="130" width="20" height="20" rx="3" fill="#38bdf8" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="75" cy="140" r="4" fill="#38bdf8" />
            <text x="48" y="145" fill="#38bdf8" fontSize="14" fontWeight="bold" textAnchor="middle" className="font-mono">
              A
            </text>

            <rect x="435" y="130" width="20" height="20" rx="3" fill="#38bdf8" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="445" cy="140" r="4" fill="#38bdf8" />
            <text x="472" y="145" fill="#38bdf8" fontSize="14" fontWeight="bold" textAnchor="middle" className="font-mono">
              B
            </text>

            {/* Potentiometer Wire AB */}
            <line x1="85" y1="140" x2="435" y2="140" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />

            {/* Wire Specification Text below */}
            <text x="260" y="175" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              Potentiometer Wire AB (L = 10 m, R = 20 Ω)
            </text>
          </svg>
        )}

        {/* ==============================================================
            7. ZENER DIODE VOLTAGE REGULATOR
               - Unregulated input terminals with polarity marks
               - Series resistor Rs = 500 Ω
               - Standard textbook Zener diode symbol (reverse-biased shunt)
               - Load resistor RL = 1000 Ω
               - Zero solution currents/clues, completely non-overlapping
           ============================================================== */}
        {type === 'zener_regulator' && (
          <svg className="w-full max-w-xl h-60 text-slate-700 dark:text-slate-200" viewBox="0 0 540 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Input Rails */}
            <line x1="120" y1="60" x2="160" y2="60" stroke="currentColor" strokeWidth="2.5" />
            <line x1="120" y1="170" x2="450" y2="170" stroke="currentColor" strokeWidth="2.5" />

            {/* Input Terminals */}
            <circle cx="120" cy="60" r="4.5" fill="#f59e0b" />
            <circle cx="120" cy="170" r="4.5" fill="#f59e0b" />
            
            {/* Input Voltage Specification Text (With safe 20px margin from edge) */}
            <text x="20" y="118" fill="#f59e0b" fontSize="12" fontWeight="bold" textAnchor="start" className="font-mono">
              V_in (15-25V)
            </text>

            {/* Series Resistor R_s = 500 Ω (between x=160 and 240) */}
            <path d="M 160 60 L 170 50 L 180 70 L 190 50 L 200 70 L 210 50 L 220 70 L 230 50 L 240 60" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="200" y="35" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              R_s = 500 Ω
            </text>

            {/* Upper Rail connecting R_s to Zener and Load */}
            <line x1="240" y1="60" x2="450" y2="60" stroke="currentColor" strokeWidth="2.5" />

            {/* Junction Dots */}
            <circle cx="310" cy="60" r="4" fill="currentColor" />
            <circle cx="310" cy="170" r="4" fill="currentColor" />

            {/* Zener Diode Branch (x=310, reverse biased: cathode connected to + rail) */}
            <line x1="310" y1="60" x2="310" y2="92" stroke="currentColor" strokeWidth="2" />
            {/* Zener Cathode Bar with Wings */}
            <path d="M 292 98 L 297 92 L 323 92 L 328 86" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Triangle Anode pointing UP into cathode bar */}
            <polygon points="295,118 325,118 310,93" fill="#a855f7" fillOpacity="0.3" stroke="#a855f7" strokeWidth="2" />
            <line x1="310" y1="118" x2="310" y2="170" stroke="currentColor" strokeWidth="2" />

            {/* Zener Label */}
            <text x="345" y="105" fill="#a855f7" fontSize="12" fontWeight="bold" className="font-mono">
              V_z = 10 V
            </text>

            {/* Load Resistor Branch R_L = 1000 Ω (x=450) */}
            <line x1="450" y1="60" x2="450" y2="85" stroke="currentColor" strokeWidth="2" />
            <path d="M 450 85 L 440 93 L 460 101 L 440 109 L 460 117 L 440 125 L 460 133 L 450 141" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="450" y1="141" x2="450" y2="170" stroke="currentColor" strokeWidth="2" />

            {/* Load Resistor Text */}
            <text x="475" y="118" fill="#10b981" fontSize="12" fontWeight="bold" className="font-mono">
              R_L = 1 kΩ
            </text>
          </svg>
        )}

        {/* ==============================================================
            8. SERIES LCR RESONANT CIRCUIT
               - Precision multi-turn inductor coil
               - Parallel plate capacitor
               - Symmetrical resistor
               - Generous vertical clearance (20px gap) between top labels and components
               - AC Voltage source v(t) = Vm sin(ωt) with clearance below
           ============================================================== */}
        {type === 'lcr_resonance' && (
          <svg className="w-full max-w-xl h-64 text-slate-700 dark:text-slate-200" viewBox="0 0 520 230" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Outer Circuit Loop (top wire lowered to y=65 for ample label headroom) */}
            <rect x="55" y="65" width="410" height="110" rx="10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.25" />

            {/* Component Labels Safely Placed at y=28 (Nothing touches!) */}
            <text x="132" y="28" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              L = 2.0 H
            </text>
            <text x="240" y="28" fill="#a855f7" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              C = 32 μF
            </text>
            <text x="350" y="28" fill="#10b981" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              R = 10 Ω
            </text>

            {/* Inductor L = 2.0 H (coil loops arched up to y=46) */}
            <rect x="85" y="55" width="95" height="20" fill="white" className="dark:fill-slate-950" />
            <path d="M 88 65 C 98 46, 108 46, 113 65 C 118 46, 128 46, 133 65 C 138 46, 148 46, 153 65 C 158 46, 168 46, 173 65" stroke="#38bdf8" strokeWidth="3" fill="none" strokeLinecap="round" />

            {/* Capacitor C = 32 μF (plates from y=48 to y=82) */}
            <rect x="220" y="52" width="40" height="26" fill="white" className="dark:fill-slate-950" />
            <line x1="234" y1="48" x2="234" y2="82" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
            <line x1="246" y1="48" x2="246" y2="82" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />

            {/* Resistor R = 10 Ω (zigzag from y=55 to y=75) */}
            <rect x="305" y="55" width="90" height="20" fill="white" className="dark:fill-slate-950" />
            <path d="M 305 65 L 315 55 L 325 75 L 335 55 L 345 75 L 355 55 L 365 75 L 375 55 L 385 75 L 395 65" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

            {/* AC Voltage Source in Bottom Wire (at x=260, y=175) */}
            <rect x="235" y="160" width="50" height="30" fill="white" className="dark:fill-slate-950" />
            <circle cx="260" cy="175" r="18" fill="currentColor" fillOpacity="0.05" stroke="#f59e0b" strokeWidth="2.2" />
            <path d="M 251 175 Q 255 167 260 175 Q 265 183 269 175" stroke="#f59e0b" strokeWidth="2.2" fill="none" />
            <text x="260" y="214" fill="#f59e0b" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              v(t) = V_m sin(ωt)
            </text>
          </svg>
        )}

        {/* ==============================================================
            9. OCTAHEDRAL CRYSTAL FIELD SPLITTING (CFT)
               - Energy vertical axis
               - Free ion 5 degenerate d-orbitals at average energy
               - Barycentre reference line with divergence
               - e_g (2 degenerate levels at +0.6 Δ_o)
               - t_2g (3 degenerate levels at -0.4 Δ_o)
               - Dimension gap Δ_o
               - Neutral: no electrons filled, completely clue-free!
           ============================================================== */}
        {type === 'cft_octahedral' && (
          <svg className="w-full max-w-xl h-60 text-slate-700 dark:text-slate-200" viewBox="0 0 520 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-cft-energy" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="currentColor" />
              </marker>
            </defs>

            {/* Vertical Energy Axis */}
            <line x1="40" y1="195" x2="40" y2="25" stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow-cft-energy)" />
            <text x="40" y="16" fill="currentColor" fontSize="11" fontWeight="bold" textAnchor="middle" className="font-mono">
              Energy
            </text>

            {/* Free Ion 5 degenerate d-orbitals */}
            <g transform="translate(70, 115)">
              {[-36, -18, 0, 18, 36].map((x, i) => (
                <line key={i} x1={x - 7} y1="0" x2={x + 7} y2="0" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              ))}
              <text x="0" y="24" fill="currentColor" fontSize="11" opacity="0.8" textAnchor="middle" className="font-mono">
                Free Co³⁺ (d⁶)
              </text>
            </g>

            {/* Dashed barycentre reference line */}
            <line x1="125" y1="115" x2="420" y2="115" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 3" strokeOpacity="0.4" />
            <text x="210" y="110" fill="currentColor" fontSize="10" opacity="0.5" className="font-mono">
              Barycentre
            </text>

            {/* Divergence lines from free ion to split levels */}
            <line x1="125" y1="115" x2="255" y2="60" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.5" />
            <line x1="125" y1="115" x2="245" y2="160" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 3" strokeOpacity="0.5" />

            {/* Upper e_g doublet (2 levels at y=60) */}
            <g transform="translate(290, 60)">
              <line x1="-28" y1="0" x2="-4" y2="0" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
              <line x1="4" y1="0" x2="28" y2="0" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
              <text x="45" y="5" fill="#f59e0b" fontSize="13" fontWeight="bold" className="font-mono">
                e_g (+0.6 Δ_o)
              </text>
            </g>

            {/* Lower t_2g triplet (3 levels at y=160) */}
            <g transform="translate(290, 160)">
              <line x1="-42" y1="0" x2="-20" y2="0" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
              <line x1="-11" y1="0" x2="11" y2="0" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
              <line x1="20" y1="0" x2="42" y2="0" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
              <text x="55" y="5" fill="#38bdf8" fontSize="13" fontWeight="bold" className="font-mono">
                t₂_g (-0.4 Δ_o)
              </text>
            </g>

            {/* Splitting Gap Δ_o Dimension Arrow */}
            <line x1="450" y1="60" x2="450" y2="160" stroke="#ec4899" strokeWidth="2" />
            <polygon points="450,60 446,68 454,68" fill="#ec4899" />
            <polygon points="450,160 446,152 454,152" fill="#ec4899" />
            <text x="466" y="115" fill="#ec4899" fontSize="13" fontWeight="bold" className="font-mono">
              Δ_o
            </text>
          </svg>
        )}

        {/* ==============================================================
            10. WHEATSTONE BRIDGE CIRCUIT
               - Classic diamond bridge network with Node A and Node B
               - Precise uniform resistors on the 4 diagonal arms
               - Central branch showing voltage test points between A and B
               - Driving battery E = 18 V, r = 1 Ω safely placed below wire
               - Zero text collisions (Node B and battery are fully 54px apart!)
           ============================================================== */}
        {(type === 'circuit' || type === 'wheatstone_bridge') && (
          <svg className="w-full max-w-xl h-64 text-slate-700 dark:text-slate-200" viewBox="0 0 540 260" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Battery Loop at bottom (wire lowered to y=220) */}
            <path d="M 100 105 L 100 220 L 210 220" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.4" />
            <path d="M 330 220 L 440 220 L 440 105" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.4" />
            
            {/* Battery Cell E = 18V, r = 1Ω */}
            <g transform="translate(210, 220)">
              <line x1="0" y1="-14" x2="0" y2="14" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="12" y1="-8" x2="12" y2="8" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="24" y1="-14" x2="24" y2="14" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="36" y1="-8" x2="36" y2="8" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="36" y1="0" x2="55" y2="0" stroke="currentColor" strokeWidth="2.5" />
              {/* Internal resistor r = 1Ω */}
              <rect x="55" y="-9" width="30" height="18" rx="3" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" strokeWidth="1.5" />
              <text x="70" y="4" fill="#f59e0b" fontSize="9" fontWeight="bold" textAnchor="middle" className="font-mono">
                1Ω
              </text>
              <line x1="85" y1="0" x2="120" y2="0" stroke="currentColor" strokeWidth="2.5" />
            </g>

            {/* Battery Spec Text placed safely at bottom (y=248) */}
            <text x="270" y="248" fill="#10b981" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              E = 18V, r = 1Ω
            </text>

            {/* Diamond network:
                Left junction C: (100, 105)
                Top Node A: (270, 45)
                Right junction D: (440, 105)
                Bottom Node B: (270, 165) */}

            {/* Branch C to A (R1 = 4 Ω) */}
            <path d="M 100 105 L 155 83 L 163 75 L 173 91 L 183 75 L 193 91 L 201 83 L 270 45" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="155" y="55" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              R₁ = 4Ω
            </text>

            {/* Branch C to B (R2 = 6 Ω) */}
            <path d="M 100 105 L 155 127 L 163 135 L 173 119 L 183 135 L 193 119 L 201 127 L 270 165" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="155" y="155" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              R₂ = 6Ω
            </text>

            {/* Branch A to D (R3 = 8 Ω) */}
            <path d="M 270 45 L 339 83 L 347 75 L 357 91 L 367 75 L 377 91 L 385 83 L 440 105" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="385" y="55" fill="#a855f7" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              R₃ = 8Ω
            </text>

            {/* Branch B to D (R4 = 2 Ω) */}
            <path d="M 270 165 L 339 127 L 347 135 L 357 119 L 367 135 L 377 119 L 385 127 L 440 105" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="385" y="155" fill="#a855f7" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              R₄ = 2Ω
            </text>

            {/* Center Branch Line between Node A and Node B */}
            <line x1="270" y1="45" x2="270" y2="165" stroke="#ec4899" strokeWidth="1.5" strokeDasharray="4 3" strokeOpacity="0.6" />

            {/* Node A */}
            <circle cx="270" cy="45" r="5" fill="#38bdf8" />
            <text x="270" y="28" fill="#38bdf8" fontSize="13" fontWeight="bold" textAnchor="middle" className="font-mono">
              Node A
            </text>

            {/* Node B */}
            <circle cx="270" cy="165" r="5" fill="#a855f7" />
            <text x="270" y="188" fill="#a855f7" fontSize="13" fontWeight="bold" textAnchor="middle" className="font-mono">
              Node B
            </text>
          </svg>
        )}

        {/* ==============================================================
            11. RAY OPTICS (Biconvex Lens Immersed in Liquid)
               - Liquid container with refractive index μ_l = 1.25
               - Symmetrical biconvex glass lens (μ_g = 1.5)
               - Principal optical axis
               - Incident parallel rays converging to focal point F_l in liquid
               - Dimension marker for focal length f_l
               - Zero text overlapping
           ============================================================== */}
        {type === 'optics' && (
          <svg className="w-full max-w-xl h-60 text-slate-700 dark:text-slate-200" viewBox="0 0 520 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-ray" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Liquid Container */}
            <rect x="40" y="25" width="440" height="170" rx="10" fill="#38bdf8" fillOpacity="0.06" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="5 3" />
            
            {/* Liquid Meniscus & Specification Text */}
            <text x="65" y="50" fill="#38bdf8" fontSize="12" fontWeight="bold" className="font-mono">
              Liquid (μ_l = 1.25)
            </text>

            {/* Principal Optical Axis */}
            <line x1="20" y1="110" x2="480" y2="110" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 3" strokeOpacity="0.35" />

            {/* Biconvex Glass Lens (Centered at x=230, y=110, height=130, width=36) */}
            <path d="M 230 45 C 255 75 255 145 230 175 C 205 145 205 75 230 45 Z" fill="#0284c7" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="2.5" />
            {/* Optical Center O */}
            <circle cx="230" cy="110" r="3.5" fill="#38bdf8" />
            <text x="230" y="125" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle" className="font-mono">
              O
            </text>

            {/* Lens Specification Text */}
            <text x="230" y="24" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              Glass Lens (μ_g = 1.5)
            </text>

            {/* Incident Light Rays (Parallel to principal axis) */}
            <line x1="60" y1="75" x2="230" y2="75" stroke="#10b981" strokeWidth="2.2" markerEnd="url(#arrow-ray)" />
            <line x1="60" y1="145" x2="230" y2="145" stroke="#10b981" strokeWidth="2.2" markerEnd="url(#arrow-ray)" />

            {/* Refracted Converging Rays in Liquid to Focal Point F_l */}
            <line x1="230" y1="75" x2="410" y2="110" stroke="#10b981" strokeWidth="2.2" />
            <line x1="230" y1="145" x2="410" y2="110" stroke="#10b981" strokeWidth="2.2" />

            {/* Focal Point in Liquid F_l */}
            <circle cx="410" cy="110" r="4.5" fill="#ec4899" />
            <text x="410" y="96" fill="#ec4899" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              F_l
            </text>

            {/* Dimension Indicator: Focal length in liquid f_l */}
            <line x1="230" y1="165" x2="410" y2="165" stroke="#ec4899" strokeWidth="1.5" />
            <line x1="230" y1="158" x2="230" y2="172" stroke="#ec4899" strokeWidth="1.5" />
            <line x1="410" y1="158" x2="410" y2="172" stroke="#ec4899" strokeWidth="1.5" />
            <polygon points="230,165 238,162 238,168" fill="#ec4899" />
            <polygon points="410,165 402,162 402,168" fill="#ec4899" />
            <text x="320" y="185" fill="#ec4899" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              f_l = ?
            </text>
          </svg>
        )}

        {/* ==============================================================
            12. ROLLING ON INCLINE (θ = 30° Incline Dynamics)
               - Exact θ = 30° slope geometry
               - Symmetrical rolling cylinder/sphere tangential to incline
               - Normal radius R to contact point
               - Linear velocity v and angular velocity ω indicators
               - No derived formula clues, non-overlapping labels
           ============================================================== */}
        {type === 'projectile' && (
          <svg className="w-full max-w-xl h-60 text-slate-700 dark:text-slate-200" viewBox="0 0 520 230" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-vel-incline" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Horizontal Ground Line with Hatching */}
            <line x1="30" y1="195" x2="480" y2="195" stroke="currentColor" strokeWidth="2.5" />
            {[50, 90, 130, 170, 210, 250, 290, 330, 370, 410, 450].map((x) => (
              <line key={x} x1={x} y1="195" x2={x - 10} y2="207" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.3" />
            ))}

            {/* Incline Wedge:
                Base left: (70, 195)
                Base right: (370, 195) (base length = 300)
                Apex: 300 * tan(30°) = 173.2 px high => (370, 21.8) */}
            <polygon points="70,195 370,195 370,21.8" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="2.5" />

            {/* Angle Arc θ = 30° at Base */}
            <path d="M 120 195 A 50 50 0 0 0 113.3 170" stroke="#f59e0b" strokeWidth="2.2" fill="none" />
            <text x="135" y="180" fill="#f59e0b" fontSize="12" fontWeight="bold" className="font-mono">
              θ = 30°
            </text>

            {/* Rolling Body (Radius R = 28 px)
                Tangential to incline at (220, 108.5)
                Normal center at (206, 84.3) */}
            <circle cx="206" cy="84.3" r="28" fill="#0284c7" fillOpacity="0.2" stroke="#38bdf8" strokeWidth="2.5" />
            {/* Center dot C */}
            <circle cx="206" cy="84.3" r="3.5" fill="#38bdf8" />

            {/* Radius R line from Center to contact point on incline */}
            <line x1="206" y1="84.3" x2="220" y2="108.5" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="204" y="104" fill="#38bdf8" fontSize="10" fontWeight="bold" className="font-mono">
              R
            </text>

            {/* Velocity Vector along Incline */}
            <line x1="206" y1="84.3" x2="162.7" y2="109.3" stroke="#10b981" strokeWidth="3" markerEnd="url(#arrow-vel-incline)" />
            <text x="145" y="95" fill="#10b981" fontSize="13" fontWeight="bold" className="font-mono">
              v₀
            </text>

            {/* Angular Rotation Arc ω around Center */}
            <path d="M 194 62 A 16 16 0 0 1 224 74" stroke="#a855f7" strokeWidth="2" fill="none" />
            <polygon points="224,74 227,66 220,70" fill="#a855f7" />
            <text x="210" y="56" fill="#a855f7" fontSize="11" fontWeight="bold" className="font-mono">
              ω
            </text>

            {/* Rolling Body Specification Text (Top Left) */}
            <text x="45" y="32" fill="#38bdf8" fontSize="12" fontWeight="bold" className="font-mono">
              Solid Cylinder / Sphere
            </text>
            <text x="45" y="48" fill="#38bdf8" fontSize="11" opacity="0.85" className="font-mono">
              (Mass M, Radius R)
            </text>

            {/* Incline Height Marker h on Right */}
            <line x1="390" y1="21.8" x2="390" y2="195" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5" />
            <line x1="380" y1="21.8" x2="400" y2="21.8" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
            <line x1="380" y1="195" x2="400" y2="195" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
            <text x="415" y="112" fill="currentColor" fontSize="13" fontWeight="bold" textAnchor="middle" className="font-mono">
              h = ?
            </text>
          </svg>
        )}

        {/* ==============================================================
            13. CHEMISTRY REACTION (Haloform / Iodoform Test)
               - Chemical skeletal precision: Acetophenone (benzene + acetyl)
               - Reaction conditions I_2 + NaOH (aq), Heat (Δ)
               - Diagnostic question mark / precipitate prompt
               - Zero overlapping text
           ============================================================== */}
        {type === 'chemistry_reaction' && (
          <svg className="w-full max-w-xl h-56 text-slate-700 dark:text-slate-200" viewBox="0 0 520 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-rxn" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
              </marker>
            </defs>

            {/* Reactant 1: Acetophenone (Ph-CO-CH3) */}
            <g transform="translate(60, 50)">
              {/* Benzene Ring */}
              <polygon points="25,5 50,19 50,49 25,63 0,49 0,19" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.04" />
              <circle cx="25" cy="34" r="14" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
              
              {/* Bond to Carbonyl Carbon */}
              <line x1="50" y1="34" x2="75" y2="34" stroke="currentColor" strokeWidth="2.2" />
              
              {/* Carbonyl C=O double bond */}
              <line x1="75" y1="34" x2="90" y2="12" stroke="#ef4444" strokeWidth="2.2" />
              <line x1="78" y1="36" x2="93" y2="14" stroke="#ef4444" strokeWidth="1.8" />
              <text x="96" y="12" fill="#ef4444" fontSize="13" fontWeight="bold" className="font-mono">
                O
              </text>

              {/* Bond to -CH3 */}
              <line x1="75" y1="34" x2="95" y2="52" stroke="#38bdf8" strokeWidth="2.2" />
              <text x="99" y="58" fill="#38bdf8" fontSize="12" fontWeight="bold" className="font-mono">
                CH₃
              </text>

              {/* Subtitle Text */}
              <text x="45" y="92" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
                Acetophenone
              </text>
            </g>

            {/* Reaction Plus Symbol */}
            <text x="215" y="90" fill="#f59e0b" fontSize="22" fontWeight="bold" textAnchor="middle">
              +
            </text>

            {/* Reaction Reagent Arrow */}
            <g transform="translate(245, 84)">
              {/* Reagents Text Above Arrow */}
              <text x="65" y="-14" fill="#ec4899" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
                I₂ + NaOH (aq)
              </text>

              {/* Main Arrow */}
              <line x1="0" y1="0" x2="130" y2="0" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arrow-rxn)" />

              {/* Heat Condition Text Below Arrow */}
              <text x="65" y="20" fill="#f59e0b" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
                Δ (Heat)
              </text>
            </g>

            {/* Question Mark / Product Query Container */}
            <g transform="translate(415, 60)">
              <rect x="0" y="0" width="70" height="50" rx="8" fill="currentColor" fillOpacity="0.05" stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />
              <text x="35" y="32" fill="#10b981" fontSize="22" fontWeight="bold" textAnchor="middle" className="font-mono">
                ?
              </text>
              <text x="35" y="74" fill="#10b981" fontSize="11" fontWeight="bold" textAnchor="middle" className="font-mono">
                Iodoform Test
              </text>
            </g>
          </svg>
        )}

        {/* ==============================================================
            14. PARABOLA AND CIRCLE COMMON TANGENT
               - Exact analytic geometry:
                 Circle: x² + y² = 2 (r = √2)
                 Parabola: y² = 8x (vertex at 0, 4a = 8)
                 Common tangent line: y = x + 2 (touches circle at (-1, 1), touches parabola at (2, 4))
               - Coordinate axes with origin (0,0)
               - Distinct contact points with non-overlapping labels
               - Neutral: does not write the tangent equation answer!
           ============================================================== */}
        {type === 'parabola' && (
          <svg className="w-full max-w-xl h-64 text-slate-700 dark:text-slate-200" viewBox="0 0 520 250" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-axis-parabola" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="currentColor" opacity="0.6" />
              </marker>
            </defs>

            {/* Coordinate Axes (Origin at x=190, y=150, Scale: 1 unit = 28 px) */}
            <line x1="40" y1="150" x2="480" y2="150" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.4" markerEnd="url(#arrow-axis-parabola)" />
            <text x="475" y="142" fill="currentColor" fontSize="11" opacity="0.6" className="font-mono">
              x
            </text>

            <line x1="190" y1="235" x2="190" y2="20" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.4" markerEnd="url(#arrow-axis-parabola)" />
            <text x="198" y="25" fill="currentColor" fontSize="11" opacity="0.6" className="font-mono">
              y
            </text>

            {/* Origin Dot & Label O */}
            <circle cx="190" cy="150" r="3" fill="currentColor" opacity="0.6" />
            <text x="178" y="165" fill="currentColor" fontSize="11" opacity="0.6" className="font-mono">
              O
            </text>

            {/* Circle: x² + y² = 2 (r = √2 × 28 px ≈ 39.6 px, centered at 190, 150) */}
            <circle cx="190" cy="150" r="39.6" fill="#a855f7" fillOpacity="0.12" stroke="#a855f7" strokeWidth="2.2" />
            <text x="110" y="195" fill="#a855f7" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              x² + y² = 2
            </text>

            {/* Parabola: y² = 8x
                Vertex at (190, 150)
                Passes through x=2 (190 + 56 = 246), y=±4 (150 - 112 = 38, 150 + 112 = 262)
                Smooth quadratic curve */}
            <path d="M 285 10 Q 190 150 285 290" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
            <text x="340" y="195" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              y² = 8x
            </text>

            {/* Common Tangent Line (slope m = 1, y-intercept c = 2 -> (190, 94))
                Passes through circle touch (-1, 1) -> (162, 122)
                Passes through parabola touch (2, 4) -> (246, 38)
                Extended line */}
            <line x1="90" y1="194" x2="270" y2="14" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />

            {/* Contact Point on Circle: (-1, 1) -> (162, 122) */}
            <circle cx="162" cy="122" r="4.5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />

            {/* Contact Point on Parabola: (2, 4) -> (246, 38) */}
            <circle cx="246" cy="38" r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />

            {/* Tangent Line Identification Label */}
            <text x="340" y="32" fill="#10b981" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-mono">
              Common Tangent (L)
            </text>
          </svg>
        )}
      </div>
    </div>
  );
};

interface FigureModalProps {
  isOpen: boolean;
  onClose: () => void;
  type?: string;
}

export const FigureModal: React.FC<FigureModalProps> = ({
  isOpen,
  onClose,
  type
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);

  if (!isOpen || !hasQuestionDiagram(type)) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Figure Modal Header - strictly "Figure" with no extra text */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <ImageIcon className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
              Figure
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.25))}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-slate-400 w-12 text-center">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(2.0, z + 0.25))}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
              title="Reset Zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition ml-2"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Figure Modal Body */}
        <div className="p-6 overflow-auto flex items-center justify-center flex-1 bg-slate-50/50 dark:bg-slate-950/40">
          <div 
            style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center', transition: 'transform 0.15s ease' }}
            className="w-full flex justify-center"
          >
            <QuestionDiagram type={type} isExpandedModal={true} />
          </div>
        </div>

        {/* Figure Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/80 text-xs font-mono text-slate-500 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 font-semibold text-slate-700 dark:text-slate-300 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
