import React, { Suspense, lazy } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const ParticlePresetBackdrop = lazy(() => import('./originkit/ui/ParticlePresetBackdrop'));

export default function ServiceCard({ title, category, description, features, badge, icon: Icon, onSelect, bgPreset }) {
  return (
    <div className="group relative overflow-hidden p-8 rounded-3xl bg-light/80 border border-border hover:border-primary/40 hover:bg-light transition-all duration-300 flex flex-col justify-between shadow-xl">
      
      {/* Optional Live 3D Particle Backdrop */}
      {bgPreset && (
        <div className="absolute inset-0 z-0 pointer-events-none opacity-30 group-hover:opacity-60 transition-opacity duration-500">
          <Suspense fallback={null}>
            <ParticlePresetBackdrop
              preset={bgPreset}
              particleCount={4200}
              cameraPosition={[0, 0, 95]}
              autoRotateSpeed={0.5}
              bloomStrength={0.45}
              className="w-full h-full"
            />
          </Suspense>
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(180deg, rgba(10, 7, 24, 0.45) 0%, rgba(10, 7, 24, 0.85) 65%, rgba(3, 1, 14, 0.96) 100%)'
            }}
          />
        </div>
      )}

      {/* Top Icon & Badge */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="w-12 h-12 rounded-2xl bg-body/90 border border-primary/30 flex items-center justify-center group-hover:scale-110 group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(147,122,255,0.35)] transition-all">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          {badge && (
            <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-semibold backdrop-blur-xs">
              {badge}
            </span>
          )}
        </div>

        <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">{category}</div>
        <h3 className="text-2xl font-bold font-secondary text-white mb-3 group-hover:text-primary transition">{title}</h3>
        <p className="text-sm text-text leading-relaxed mb-6">{description}</p>

        {/* Feature List */}
        <ul className="space-y-3 mb-8 text-xs text-text-light font-sans">
          {features.map((feat, idx) => (
            <li key={idx} className="flex items-start space-x-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Card Footer Button */}
      <button
        onClick={onSelect}
        className="relative z-10 w-full btn btn-outline group-hover:btn-primary text-xs justify-center font-medium"
      >
        <span>View Practice Details</span>
        <ArrowRight className="w-4 h-4" />
      </button>

    </div>
  );
}
