import React, { useState } from 'react';
import { 
  Atom, 
  FlaskConical, 
  Dna, 
  Binary, 
  Play, 
  Pause, 
  Zap, 
  Sparkles,
  Info,
  Clock,
  Layers
} from 'lucide-react';
import { SubjectType } from '../../types';
import { SUBJECT_CONFIGS } from '../../data/initialData';
import { SubjectAnimation } from '../animations/SubjectAnimation';
import { useApp } from '../../context/AppContext';

interface SimulationModel {
  id: string;
  name: string;
  concept: string;
  description: string;
  keyFormulas: string[];
}

export const SubjectVisualizerSection: React.FC = () => {
  const { settings, sessions } = useApp();
  const [activeSubject, setActiveSubject] = useState<SubjectType>('Physics');
  const [activeVariant, setActiveVariant] = useState<string>('cradle');
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  const subjects: SubjectType[] = ['Physics', 'Chemistry', 'Biology', 'Mathematics'];

  const subjectSimulations: Record<SubjectType, {
    icon: React.ReactNode;
    models: SimulationModel[];
  }> = {
    Physics: {
      icon: <Zap className="w-4 h-4 text-sky-400" />,
      models: [
        {
          id: 'cradle',
          name: "Newton's Cradle",
          concept: 'Momentum & Kinetic Energy Conservation',
          description: 'Simulates mechanical momentum (p = mv) and elastic collision transfer across suspended metallic spheres in an ideal gravitational harmonic system.',
          keyFormulas: ['p = m·v', 'Δp = F·Δt', 'E_k = ½m·v²'],
        },
        {
          id: 'waves',
          name: 'Wave Optics & Interference',
          concept: 'Young’s Double-Slit Diffraction & Quantum Wavepackets',
          description: 'Depicts coherent planar wavefronts passing through dual micro-apertures, generating constructive and destructive optical interference fringes.',
          keyFormulas: ['d·sin(θ) = m·λ', 'I(θ) = I₀·cos²(β)·sinc²(α)', 'Δy = (L·λ)/d'],
        },
        {
          id: 'orbit',
          name: 'Gravitational Orbit Dynamics',
          concept: "Kepler's Laws & Elliptical Celestial Mechanics",
          description: 'Illustrates inverse-square Newtonian gravitation with planetary velocity vectors accelerating through perihelion according to Kepler’s second law.',
          keyFormulas: ['F_g = G(m₁m₂)/r²', 'T² = (4π²/GM)·a³', 'v = √(GM(2/r - 1/a))'],
        },
      ],
    },
    Chemistry: {
      icon: <FlaskConical className="w-4 h-4 text-emerald-400" />,
      models: [
        {
          id: 'atom',
          name: 'Quantum Atomic Orbitals',
          concept: 'Bohr-Rutherford & Quantized Electron Shells',
          description: 'Visualizes the central nucleon cluster surrounded by relativistic electron orbits at quantized principal energy levels.',
          keyFormulas: ['E_n = -13.6 eV / n²', 'λ = h / p', 'Δx·Δp ≥ ℏ/2'],
        },
        {
          id: 'crystal',
          name: '3D Molecular Crystal Lattice',
          concept: 'FCC Diamondoid Unit Cell & Covalent Bonds',
          description: 'Renders a rotating 3D face-centered cubic molecular crystal lattice with phonon thermal vibrations and delocalized electron wavepackets.',
          keyFormulas: ['nλ = 2d·sin(θ) (Bragg)', 'APF_FCC = 0.74', 'a = 2√2·R'],
        },
        {
          id: 'benzene',
          name: 'Aromatic Benzene Resonance',
          concept: 'Delocalized Pi-Electron Cloud & Covalent Lattice',
          description: 'Models the planar hexagonal hydrocarbon ring featuring sp² hybridization with conjugated, delocalized pi-electrons oscillating in resonance.',
          keyFormulas: ['C₆H₆ (D₆h symmetry)', 'E_resonance ≈ 152 kJ/mol', 'Bond Order = 1.5'],
        },
      ],
    },
    Biology: {
      icon: <Dna className="w-4 h-4 text-pink-400" />,
      models: [
        {
          id: 'dna',
          name: '3D DNA Double Helix',
          concept: 'Watson-Crick Genomic Architecture & Base Pairing',
          description: 'Simulates antiparallel sugar-phosphate helical backbones connected by complementary hydrogen-bonded purine and pyrimidine base pairs.',
          keyFormulas: ['A = T (2 H-bonds)', 'G ≡ C (3 H-bonds)', '10.5 bp / helical turn'],
        },
        {
          id: 'neuron',
          name: 'Neural Synaptic Firing',
          concept: 'Action Potential Depolarization & Neurotransmitters',
          description: 'Visualizes electrical action potentials propagating across myelinated axon nodes of Ranvier triggering chemical exocytosis at synaptic vesicles.',
          keyFormulas: ['V_m = 61.5·log([K⁺]_o/[K⁺]_i)', 'E_Na ≈ +60mV', 'E_K ≈ -90mV'],
        },
        {
          id: 'cardiac',
          name: 'Cardiac Cycle & ECG Waveform',
          concept: 'Myocardial Electrophysiology & P-Q-R-S-T Rhythm',
          description: 'Synchronizes 3D rhythmic myocardial contraction with real-time electrocardiogram oscilloscope waveforms capturing atrial and ventricular polarization.',
          keyFormulas: ['Cardiac Output = HR × SV', 'BP = CO × SVR', 'PR interval: 120-200ms'],
        },
      ],
    },
    Mathematics: {
      icon: <Binary className="w-4 h-4 text-violet-400" />,
      models: [
        {
          id: 'complex',
          name: 'Complex Argand Plane',
          concept: 'Euler’s Identity & Phasor Coordinate Mapping',
          description: 'Depicts continuous rotation of imaginary phasor vectors z = e^(iθ) establishing unity between Euclidean geometry and complex analysis.',
          keyFormulas: ['e^(iπ) + 1 = 0', 'z = r(cos θ + i sin θ)', '|z| = √(x² + y²)'],
        },
        {
          id: 'fourier',
          name: 'Fourier Harmonic Epicycles',
          concept: 'Trigonometric Series & Spectral Wave Synthesis',
          description: 'Visualizes orthogonal rotating harmonic epicycles synthesizing complex square and sawtooth waveforms via linear superposition.',
          keyFormulas: ['f(t) = a₀/2 + ∑(a_n cos nt + b_n sin nt)', 'Square: ∑(1/n)sin(nωt)', 'ω = 2π/T'],
        },
        {
          id: 'fractal',
          name: 'Fractal Harmonograph Chaos',
          concept: 'Non-linear Dynamics & Recursive Self-Similarity',
          description: 'Generates recursive geometric harmonograph curves and parametric petals illustrating deterministic chaos and phase space attractors.',
          keyFormulas: ['z_(n+1) = z_n² + c', 'D = lim(log N / log(1/r))', 'r(θ) = a·cos(kθ)'],
        },
      ],
    },
  };

  const currentSubjectSims = subjectSimulations[activeSubject];
  const cfg = SUBJECT_CONFIGS[activeSubject];
  
  // Ensure valid variant for current subject
  const currentModel = currentSubjectSims.models.find(m => m.id === activeVariant) || currentSubjectSims.models[0];

  // Handle subject change
  const handleSelectSubject = (sub: SubjectType) => {
    setActiveSubject(sub);
    setActiveVariant(subjectSimulations[sub].models[0].id);
  };

  // Calculate live total hours logged in this subject from sessions state
  const subjectHours = (sessions
    .filter(s => s.subject === activeSubject)
    .reduce((acc, s) => acc + s.durationSeconds, 0) / 3600).toFixed(1);

  // Live total sessions count for this subject
  const subjectSessionCount = sessions.filter(s => s.subject === activeSubject).length;

  return (
    <div 
      id="interactive-subject-visualizers-card"
      className="bento-card floating-widget rounded-2xl sm:rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/10 p-5 sm:p-7 backdrop-blur-xl relative overflow-hidden"
    >
      {/* Dynamic top highlight line */}
      <div 
        className="absolute top-0 left-0 right-0 h-1 transition-colors duration-500"
        style={{ backgroundColor: cfg.color }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div 
            className="p-2 rounded-xl text-white shadow-xs transition-all"
            style={{ backgroundColor: cfg.color }}
          >
            <Atom className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>Scientific Concept Simulations</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                Live 60 FPS
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Interactive physics, chemistry, biology, and mathematical canvas models
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            id="toggle-simulation-active-btn"
            onClick={() => setIsSimulating(!isSimulating)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              isSimulating
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isSimulating ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Active</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Paused</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Subject Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {subjects.map((sub) => {
          const subCfg = SUBJECT_CONFIGS[sub];
          const isSelected = activeSubject === sub;
          return (
            <button
              key={sub}
              id={`sim-tab-${sub.toLowerCase()}`}
              onClick={() => handleSelectSubject(sub)}
              className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between gap-2 ${
                isSelected
                  ? 'shadow-xs scale-[1.02]'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
              }`}
              style={{
                backgroundColor: isSelected ? `${subCfg.color}15` : undefined,
                borderColor: isSelected ? subCfg.color : undefined,
                color: isSelected ? subCfg.color : undefined,
              }}
            >
              <div className="flex items-center gap-2 truncate">
                {subjectSimulations[sub].icon}
                <span className="truncate">{sub}</span>
              </div>
              {isSelected && (
                <span className="w-2 h-2 rounded-full animate-ping shrink-0" style={{ backgroundColor: subCfg.color }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Simulation Model Switcher Pills */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1 text-xs">
        <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 shrink-0">
          <Layers className="w-3.5 h-3.5 text-purple-400" />
          Models:
        </span>
        {currentSubjectSims.models.map((model) => {
          const isModelActive = (activeVariant === model.id) || (!activeVariant && model.id === currentSubjectSims.models[0].id);
          return (
            <button
              key={model.id}
              onClick={() => setActiveVariant(model.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                isModelActive
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              {model.name}
            </button>
          );
        })}
      </div>

      {/* Main Interactive Stage: Simulation Visualizer + Academic Context */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-slate-950/40 dark:bg-slate-950/80 p-4 sm:p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/80">
        {/* Left: Dynamic Canvas Animation (5 Cols) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-3 rounded-xl bg-black/40 border border-slate-800/60 shadow-inner">
          <SubjectAnimation
            subject={activeSubject}
            variant={currentModel.id}
            isActive={isSimulating}
            className="w-full flex justify-center"
          />
          <div className="flex items-center gap-2 mt-2 text-[10px] font-mono text-slate-400">
            <span className={`w-1.5 h-1.5 rounded-full ${isSimulating ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
            <span>Interactive 2D Physics</span>
            <span>•</span>
            <span className="text-slate-500 font-bold">60 FPS</span>
          </div>
        </div>

        {/* Right: Academic Context & Formula Badges (7 Cols) */}
        <div className="md:col-span-7 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span 
                className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
                style={{ backgroundColor: `${cfg.color}20`, color: cfg.color }}
              >
                {currentModel.concept}
              </span>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                {currentModel.name}
              </h4>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 block font-mono">Live Subject Log</span>
              <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 flex items-center gap-1 justify-end">
                <Clock className="w-3 h-3 text-emerald-400" />
                {subjectHours} hrs ({subjectSessionCount} sessions)
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {currentModel.description}
          </p>

          {/* Key Formulas */}
          <div>
            <span className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
              <Info className="w-3 h-3 text-purple-400" />
              Core Scientific Principles & Formulas:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {currentModel.keyFormulas.map((formula, idx) => (
                <span
                  key={idx}
                  className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700/80 text-slate-200 shadow-xs"
                >
                  {formula}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
