import React, { useMemo, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Effects } from '@react-three/drei';
import { Globe, ShieldAlert, Cpu, Lightbulb, UserCheck, RefreshCw, Eye, Sparkles } from 'lucide-react';
import { ParticleSwarm, CustomVignetteShader, CompositeBackdropShader } from './ParticleSwarmCore';

// ── Particle Presets Configuration ──────────────────────────────────────────

export const PRESETS = [
  {
    id: 'earth',
    label: 'Global Attack Surface',
    tag: 'Live Telemetry',
    icon: Globe,
    description: 'Autonomous global telemetry monitoring planetary infrastructure, threat origins, and cloud boundary exposure in real-time.',
    accent: '#38bdf8'
  },
  {
    id: 'fabric',
    label: 'Cryptographic Fabric',
    tag: 'Lattice Security',
    icon: Cpu,
    description: 'Continuous mathematical distortion fabric simulating space-time curvature and dynamic gravity wells across cryptographic networks.',
    accent: '#a78bfa'
  },
  {
    id: 'bull',
    label: 'Adversary Simulation',
    tag: 'Offensive Vector',
    icon: ShieldAlert,
    description: 'Faceted phosphor-red bull head representing raw adversarial momentum, automated red-team assaults, and high-velocity stress testing.',
    accent: '#f97316'
  },
  {
    id: 'lamp',
    label: 'Code Audit Spotlight',
    tag: 'Assurance Scan',
    icon: Lightbulb,
    description: 'Volumetric luminous cone and illuminated filament dissecting source code, inspecting hidden flaws, and illuminating dark corners.',
    accent: '#fbbf24'
  },
  {
    id: 'nightshift',
    label: 'Security Analyst Lab',
    tag: 'Human Intelligence',
    icon: UserCheck,
    description: 'Seated security researcher operating during zero-hour triage, combining manual intuition with automated vulnerability discovery.',
    accent: '#c084fc'
  }
];

// ── Main UI Component ───────────────────────────────────────────────────────

export default function SecuritySimulationLab() {
  const [activePreset, setActivePreset] = useState('earth');
  const [autoRotate, setAutoRotate] = useState(true);
  const [mouseMode, setMouseMode] = useState('repel');

  const currentPresetObj = useMemo(() => {
    return PRESETS.find(p => p.id === activePreset) || PRESETS[0];
  }, [activePreset]);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden border border-border bg-[#03010e] shadow-2xl">
      
      {/* Top Header Controls Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6 bg-gradient-to-b from-[#03010e]/95 via-[#03010e]/70 to-transparent backdrop-blur-xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive 3D Telemetry Simulation</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-secondary text-white flex items-center gap-2">
            <span>{currentPresetObj.label}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-mono font-normal bg-border/60 text-text-light border border-white/10">
              {currentPresetObj.tag}
            </span>
          </h3>
          <p className="text-xs text-text-dark max-w-xl line-clamp-1 sm:line-clamp-none">
            {currentPresetObj.description}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center gap-1.5 ${
              autoRotate 
                ? 'bg-primary/20 border-primary text-white shadow-sm shadow-primary/20' 
                : 'bg-body/60 border-border text-text hover:text-white'
            }`}
            title="Toggle Orbital Auto-Rotation"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
            <span className="hidden sm:inline">Rotation</span>
          </button>

          <button
            onClick={() => setMouseMode(mouseMode === 'repel' ? 'attract' : (mouseMode === 'attract' ? 'none' : 'repel'))}
            className="px-3 py-1.5 rounded-xl border border-border bg-body/60 text-xs font-medium text-text hover:text-white transition flex items-center gap-1.5"
            title="Toggle Particle Interaction Mode"
          >
            <Eye className="w-3.5 h-3.5 text-primary" />
            <span className="capitalize">{mouseMode}</span>
          </button>
        </div>
      </div>

      {/* 3D Canvas Area */}
      <div className="w-full h-[480px] sm:h-[580px] lg:h-[640px] relative">
        <Suspense fallback={
          <div className="absolute inset-0 flex flex-col items-center justify-center text-text-light gap-3 bg-[#03010e]">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-mono tracking-wider">INITIALIZING SHADER PIPELINE...</span>
          </div>
        }>
          <Canvas
            camera={{ position: [0, 0, 100], fov: 60 }}
            gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          >
            <color attach="background" args={['#03010e']} />
            <ParticleSwarm
              activePreset={activePreset}
              particleCount={14000}
              mouseMode={mouseMode}
            />
            <OrbitControls
              autoRotate={autoRotate}
              autoRotateSpeed={0.8}
              enableZoom={false}
              maxPolarAngle={Math.PI / 1.7}
              minPolarAngle={Math.PI / 2.8}
            />
            <Effects disableGamma>
              <unrealBloomPass threshold={0.25} strength={0.65} radius={0.35} />
              <shaderPass args={[CustomVignetteShader]} />
              <shaderPass args={[CompositeBackdropShader]} />
            </Effects>
          </Canvas>
        </Suspense>

        {/* Interactive Pointer Hint */}
        <div className="absolute bottom-20 sm:bottom-6 right-6 pointer-events-none text-right hidden md:block">
          <div className="text-[11px] font-mono text-text-dark/80 bg-body/70 backdrop-blur-md px-3 py-1.5 rounded-lg border border-border/50">
            [Drag to rotate camera • Move pointer over particles to interact]
          </div>
        </div>
      </div>

      {/* Bottom Preset Switcher Tabs */}
      <div className="relative z-20 p-3 sm:p-5 bg-[#03010e]/95 border-t border-border flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar">
        {PRESETS.map((preset) => {
          const Icon = preset.icon;
          const isActive = preset.id === activePreset;
          return (
            <button
              key={preset.id}
              onClick={() => setActivePreset(preset.id)}
              className={`shrink-0 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/25 border border-primary-light/40 scale-[1.02]'
                  : 'bg-body/70 border border-border text-text hover:text-white hover:border-primary/40'
              }`}
            >
              <Icon className="w-4 h-4" style={{ color: isActive ? '#ffffff' : preset.accent }} />
              <span className="font-secondary">{preset.label}</span>
            </button>
          );
        })}
      </div>

    </div>
  );
}
