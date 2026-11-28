import React, { Suspense, lazy } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import ServiceCard from '../components/ServiceCard';
import { ShieldCheck, Cpu, ArrowRight, UserCheck, GitPullRequest, MessagesSquare, Activity } from 'lucide-react';

const SecuritySimulationLab = lazy(() => import('../components/originkit/ui/SecuritySimulationLab'));
const ParticleDrift = lazy(() => import('../components/originkit/ui/particle-drift'));
const ParticlePresetBackdrop = lazy(() => import('../components/originkit/ui/ParticlePresetBackdrop'));

export default function HomePage({ onRequestModalOpen }) {
  const navigate = useNavigate();

  return (
    <div className="space-y-24 pb-24">
      
      {/* Hero Section */}
      <Hero 
        onExploreServices={() => navigate('/services')}
        onRequestAudit={onRequestModalOpen}
      />

      {/* Interactive 3D Telemetry & Security Simulation Lab */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light border border-border text-text-light text-xs font-medium">
            <Activity className="w-3.5 h-3.5 text-primary" />
            <span>Interactive Security Telemetry</span>
          </div>
          <h2 className="hasHighlight text-3xl sm:text-4xl lg:text-5xl font-bold font-secondary text-white">
            Adversarial Simulation & <strong>Global Attack Surface</strong>
          </h2>
          <p className="text-base text-text leading-relaxed">
            Experience our real-time particle visualization engines. Switch between mathematical telemetry models to explore global threat surfaces, cryptographic mesh dynamics, and vulnerability research simulations.
          </p>
        </div>

        <Suspense fallback={
          <div className="w-full h-96 rounded-3xl bg-body/60 border border-border flex items-center justify-center text-text-dark">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        }>
          <SecuritySimulationLab />
        </Suspense>
      </section>

      {/* Core Capabilities Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light border border-border text-text-light text-xs font-medium">
            <span>Specialized Capabilities</span>
          </div>
          <h2 className="hasHighlight text-3xl sm:text-4xl lg:text-5xl font-bold font-secondary text-white">
            Offensive Security & <strong>High-Assurance Engineering</strong>
          </h2>
          <p className="text-base text-text leading-relaxed">
            We bridge the gap between adversary-grade penetration testing and high-performance, hardened web development.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <ServiceCard
            title="Web Application & API Penetration Testing"
            category="Offensive Security"
            badge="Manual-First"
            icon={ShieldCheck}
            bgPreset="bull"
            description="Deep manual penetration testing targeting web applications, cloud APIs, and microservice boundaries to uncover critical vulnerabilities before threat actors exploit them."
            features={[
              "Manual business logic inspection & multi-step access control testing",
              "REST and GraphQL API authorization boundary verification (BOLA / IDOR)",
              "Zero false positives — every finding includes a verified proof-of-concept",
              "Executive summary plus engineering-level remediation diffs"
            ]}
            onSelect={() => navigate('/services')}
          />

          <ServiceCard
            title="High-Assurance Full-Stack Web Development"
            category="Web Systems Engineering"
            badge="Production Grade"
            icon={Cpu}
            bgPreset="fabric"
            description="Bespoke web applications built with modern React, TypeScript, and Python FastAPI backends, engineered with defense-in-depth principles from day one."
            features={[
              "Modern responsive interface with smooth, high-fidelity micro-interactions",
              "FastAPI services with strict Pydantic data modeling and OpenAPI documentation",
              "Supabase PostgreSQL architecture with granular Row Level Security (RLS)",
              "Strict Content Security Policy (CSP), TLS hardening, and rate limiting"
            ]}
            onSelect={() => navigate('/services')}
          />

        </div>
      </section>

      {/* The Epotech Standard (Anti-Vibe-Code Section) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="section-box p-8 sm:p-12 lg:p-16 relative overflow-hidden">
          
          {/* Interactive Particle Drift Network Background */}
          <div className="absolute inset-0 z-0 opacity-45 pointer-events-none">
            <Suspense fallback={null}>
              <ParticleDrift
                background="transparent"
                baseColor="#4d36d0"
                accentColor="#937aff"
                density={110}
                dotSize={4}
                speed={35}
                hover={140}
                linkDistance={160}
                linkThickness={1}
                style={{ width: '100%', height: '100%' }}
              />
            </Suspense>
          </div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs text-primary font-semibold tracking-wide uppercase">The Epotech Standard</div>
              <h2 className="text-3xl sm:text-4xl font-bold font-secondary text-white">
                Security assessments designed for engineers, not compliance check-boxes.
              </h2>
            </div>
            <Link
              to="/services"
              className="mt-4 md:mt-0 text-xs font-semibold text-primary hover:text-white flex items-center space-x-1.5 transition"
            >
              <span>Explore Detailed Offerings</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="p-7 rounded-2xl bg-body/85 backdrop-blur-xs border border-border hover:border-primary/40 transition-all space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary mb-5">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-secondary text-white">Human-Led Vulnerability Research</h3>
              <p className="text-sm text-text-dark leading-relaxed">
                Automated tools only catch superficial CVEs. Our researchers manually trace authentication flows and business logic to discover deep, multi-step flaws automated scanners can never spot.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-body/85 backdrop-blur-xs border border-border hover:border-primary/40 transition-all space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-primary-light/10 border border-primary-light/25 flex items-center justify-center text-primary-light mb-5">
                <GitPullRequest className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-secondary text-white">Actionable Code-Level Fixes</h3>
              <p className="text-sm text-text-dark leading-relaxed">
                We never dump a 150-page generic automated PDF in your lap. We deliver concrete code snippets and configuration diffs that your engineering team can test and merge immediately.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-body/85 backdrop-blur-xs border border-border hover:border-primary/40 transition-all space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mb-5">
                <MessagesSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-secondary text-white">Direct Communication With Lead Engineers</h3>
              <p className="text-sm text-text-dark leading-relaxed">
                Work directly with the security professionals assessing your software. Clarify attack vectors, discuss architectural trade-offs, and coordinate re-tests without account managers in between.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel-glow p-10 md:p-16 rounded-[2.5rem] relative overflow-hidden text-center max-w-4xl mx-auto shadow-2xl">
          <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
            <Suspense fallback={null}>
              <ParticlePresetBackdrop
                preset="lamp"
                particleCount={4600}
                cameraPosition={[0, 0, 92]}
                autoRotateSpeed={0.35}
                bloomStrength={0.5}
                className="w-full h-full"
              />
            </Suspense>
            <div
              className="absolute inset-0"
              style={{
                background: 'radial-gradient(circle at 50% 45%, rgba(3, 1, 14, 0.25) 0%, rgba(3, 1, 14, 0.85) 75%, rgba(3, 1, 14, 0.96) 100%)'
              }}
            />
          </div>
          <div className="relative z-10 space-y-6">
            <h2 className="hasHighlight text-3xl sm:text-4xl lg:text-5xl font-bold font-secondary text-white">
              Secure your platform before <strong>adversaries test it for you</strong>.
            </h2>
            <p className="text-base text-text max-w-2xl mx-auto leading-relaxed">
              Whether you need an adversarial penetration test ahead of a major release or want to engineer a hardened enterprise platform from the ground up, we are ready to assist.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row justify-center items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                onClick={onRequestModalOpen}
                className="w-full sm:w-auto btn btn-primary px-8 py-3.5 text-sm"
              >
                Schedule an Assessment Call
              </button>
              <Link
                to="/services"
                className="w-full sm:w-auto btn btn-outline px-8 py-3.5 text-sm"
              >
                View Detailed Services
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
