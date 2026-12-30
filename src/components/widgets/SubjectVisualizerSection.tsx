import React, { useState } from 'react';
import { 
  Atom, 
  FlaskConical, 
  Dna, 
  Binary, 
  Zap, 
  Clock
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
  const { sessions } = useApp();
  const [activeSubject, setActiveSubject] = useState<SubjectType>('Physics');
  const [activeVariant, setActiveVariant] = useState<string>('cradle');
  const isSimulating = true;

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
    <section
      id="interactive-subject-visualizers-card"
      className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Atom className="w-4 h-4 shrink-0" style={{ color: cfg.color }} />
            <span>Subject Simulations</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Interactive live scientific models
          </p>
        </div>

        <span
          id="simulation-focus-status"
          className="text-xs font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0"
        >
          Live
        </span>
      </div>

      {/* Subject & Model Selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 overflow-x-auto max-w-full">
          {subjects.map((sub) => {
            const subCfg = SUBJECT_CONFIGS[sub];
            const isSelected = activeSubject === sub;
            return (
              <button
                key={sub}
                id={`sim-tab-${sub.toLowerCase()}`}
                onClick={() => handleSelectSubject(sub)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                style={isSelected ? { color: subCfg.color } : undefined}
              >
                {sub}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs">
          {currentSubjectSims.models.map((model) => {
            const isModelActive = activeVariant === model.id || (!activeVariant && model.id === currentSubjectSims.models[0].id);
            return (
              <button
                key={model.id}
                onClick={() => setActiveVariant(model.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  isModelActive
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {model.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Stage: Static/Active Canvas + Details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-1">
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <SubjectAnimation
            subject={activeSubject}
            variant={currentModel.id}
            isActive={isSimulating}
            className="w-full flex justify-center"
          />
        </div>

        <div className="md:col-span-7 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
            <div>
              <p className="text-xs font-medium" style={{ color: cfg.color }}>
                {currentModel.concept}
              </p>
              <h4 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                {currentModel.name}
              </h4>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 whitespace-nowrap">
              <Clock className="w-3 h-3" />
              {subjectHours}h · {subjectSessionCount} sessions
            </span>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {currentModel.description}
          </p>

          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-slate-700 dark:text-slate-300">
            {currentModel.keyFormulas.map((formula, idx) => (
              <span key={idx}>{formula}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
