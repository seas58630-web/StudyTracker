import React, { useState } from 'react';
import { X, Search, BookOpen, Copy, Check } from 'lucide-react';
import { SubjectType } from '../../types';

interface FormulaSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubject?: SubjectType;
}

interface FormulaEntry {
  subject: SubjectType;
  topic: string;
  name: string;
  formula: string;
  notes: string;
}

const FORMULA_DATABASE: FormulaEntry[] = [
  // Physics
  { subject: 'Physics', topic: 'Kinematics', name: 'Equations of Motion', formula: 'v = u + at,  s = ut + ½at²,  v² = u² + 2as', notes: 'Valid for uniform constant acceleration.' },
  { subject: 'Physics', topic: 'Work & Energy', name: 'Kinetic & Potential Energy', formula: 'K = ½mv² = p²/(2m),  U = mgh,  W = ∫ F · dr', notes: 'Work-Energy Theorem: W_net = ΔK.' },
  { subject: 'Physics', topic: 'Current Electricity', name: 'Ohm’s & Kirchhoff’s Laws', formula: 'V = IR,  R = ρL/A,  ΣI_in = ΣI_out,  ΣΔV = 0', notes: 'Internal resistance EMF: V = E - Ir.' },
  { subject: 'Physics', topic: 'Ray Optics', name: 'Lens Maker & Mirror Formula', formula: '1/f = (μ_l/μ_m - 1)(1/R₁ - 1/R₂),  1/v + 1/u = 1/f', notes: 'Magnification m = -v/u for mirror, +v/u for lens.' },
  { subject: 'Physics', topic: 'Rotational Dynamics', name: 'Moment of Inertia & Rolling', formula: 'I = Σmr²,  τ = Iα,  a = (g sin θ) / (1 + I/MR²)', notes: 'Parallel axis theorem: I = I_cm + Md².' },
  { subject: 'Physics', topic: 'Electrostatics', name: 'Coulomb & Gauss Law', formula: 'F = k·q₁q₂/r²,  E = -dV/dr,  Φ = ∮ E · dA = q_enc / ε₀', notes: 'Capacitance C = ε₀A/d, Energy U = ½CV².' },

  // Chemistry
  { subject: 'Chemistry', topic: 'Thermodynamics', name: 'Gibbs Free Energy', formula: 'ΔG = ΔH - TΔS,  ΔG° = -RT ln K_eq = -nFE°_cell', notes: 'Spontaneous reaction requires ΔG < 0.' },
  { subject: 'Chemistry', topic: 'Equilibrium', name: 'Henderson-Hasselbalch', formula: 'pH = pK_a + log([Salt] / [Acid])', notes: 'For basic buffer: pOH = pK_b + log([Salt]/[Base]).' },
  { subject: 'Chemistry', topic: 'Electrochemistry', name: 'Nernst Equation', formula: 'E_cell = E°_cell - (0.059 / n) log₁₀ Q  (at 298 K)', notes: 'Standard cell potential: E°_cell = E°_cathode - E°_anode.' },
  { subject: 'Chemistry', topic: 'Kinetics', name: 'First Order Integrated Rate Law', formula: 'k = (2.303 / t) log₁₀([A]₀ / [A]_t),  t_½ = 0.693 / k', notes: 'Rate constant independent of initial reactant concentration.' },
  { subject: 'Chemistry', topic: 'Solutions', name: 'Colligative Properties', formula: 'ΔT_b = i·K_b·m,  ΔT_f = i·K_f·m,  π = i·C·R·T', notes: 'Van ’t Hoff factor i accounts for dissociation/association.' },

  // Biology
  { subject: 'Biology', topic: 'Genetics', name: 'Hardy-Weinberg Principle', formula: 'p + q = 1,  p² + 2pq + q² = 1', notes: 'Allele and genotype frequencies remain constant under equilibrium.' },
  { subject: 'Biology', topic: 'Genetics', name: 'Mendelian Cross Ratios', formula: 'Monohybrid F₂ = 3:1 (1:2:1), Dihybrid F₂ = 9:3:3:1', notes: 'Test cross always yields 1:1 or 1:1:1:1.' },
  { subject: 'Biology', topic: 'Physiology', name: 'Cardiac Output & Filtration', formula: 'CO = Stroke Volume × Heart Rate (≈ 70 mL × 72 = 5 L/min)', notes: 'GFR = 125 mL/min = 180 Liters/day in healthy adults.' },
  { subject: 'Biology', topic: 'Bioenergetics', name: 'Cellular Respiration ATP Yield', formula: '1 Glucose = 36 to 38 ATP via Glycolysis + Krebs + ETC', notes: '1 NADH generates ~2.5 to 3 ATP; 1 FADH₂ yields ~1.5 to 2 ATP.' },

  // Mathematics
  { subject: 'Mathematics', topic: 'Calculus', name: 'King’s Property of Integration', formula: '∫_a^b f(x) dx = ∫_a^b f(a + b - x) dx', notes: 'Powerful for symmetric trigonometric integrals.' },
  { subject: 'Mathematics', topic: 'Conic Sections', name: 'Tangents to Parabola & Circle', formula: 'y = mx + a/m (for y² = 4ax),  y = mx ± r√(1 + m²)', notes: 'Point form of tangent: yy₁ = 2a(x + x₁).' },
  { subject: 'Mathematics', topic: 'Differential Eq', name: 'Linear First Order ODE', formula: 'dy/dx + P(x)y = Q(x) => I.F. = e^(∫P dx),  y·(I.F.) = ∫Q·(I.F.)dx + C', notes: 'Always verify non-zero integrating factor condition.' },
  { subject: 'Mathematics', topic: 'Vectors & 3D', name: 'Dot & Cross Product', formula: 'a · b = |a||b| cos θ,  |a × b| = |a||b| sin θ', notes: 'Shortest distance between skew lines d = |(a₂-a₁) · (b₁×b₂)| / |b₁×b₂|.' },
  { subject: 'Mathematics', topic: 'Trigonometry', name: 'Compound Angle & Euler', formula: 'sin(A±B) = sinA cosB ± cosA sinB,  e^(iθ) = cosθ + i sinθ', notes: 'cos 2θ = cos²θ - sin²θ = 2cos²θ - 1 = 1 - 2sin²θ.' },
];

export const FormulaSheetModal: React.FC<FormulaSheetModalProps> = ({ isOpen, onClose, defaultSubject }) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectType | 'All'>(defaultSubject || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const filteredFormulas = FORMULA_DATABASE.filter((f) => {
    const matchesSubject = selectedSubject === 'All' || f.subject === selectedSubject;
    const matchesSearch = 
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.formula.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.notes.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const handleCopy = (formula: string, idx: number) => {
    navigator.clipboard.writeText(formula);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-800 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-slate-900 dark:text-slate-100">Exam Formula & Concept Cheatsheet</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">High-yield formulas for Physics, Chemistry, Biology & Mathematics</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters & Search */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          {/* Subject Pills */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['All', 'Physics', 'Chemistry', 'Biology', 'Mathematics'] as const).map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  selectedSubject === sub
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic, formula name, or variable (e.g. Nernst, rolling, King, lens)..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Formula List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredFormulas.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No matching formulas found for "{searchQuery}".
            </div>
          ) : (
            filteredFormulas.map((item, idx) => (
              <div
                key={idx}
                className="group p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950/60 hover:border-indigo-500/40 transition"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {item.subject} · {item.topic}
                    </span>
                    <h4 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                      {item.name}
                    </h4>
                  </div>

                  <button
                    onClick={() => handleCopy(item.formula, idx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Copy formula"
                  >
                    {copiedIndex === idx ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="p-2.5 my-2 rounded-lg bg-slate-100/80 dark:bg-slate-900/90 font-mono text-xs sm:text-sm text-indigo-700 dark:text-indigo-300 overflow-x-auto select-all">
                  {item.formula}
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {item.notes}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
