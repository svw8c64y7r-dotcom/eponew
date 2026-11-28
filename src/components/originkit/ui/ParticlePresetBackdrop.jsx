import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Effects } from '@react-three/drei';
import { ParticleSwarm, CustomVignetteShader, CompositeBackdropShader } from './ParticleSwarmCore';

/**
 * Lightweight, viewport-aware 3D particle backdrop for embedding
 * any of the 5 mathematical presets into cards, headers, banners, and telemetry panels.
 * Automatically unmounts WebGL context when scrolled out of view to respect browser limits.
 */
export default function ParticlePresetBackdrop({
  preset = 'earth',
  particleCount = 5000,
  cameraPosition = [0, 0, 95],
  autoRotate = true,
  autoRotateSpeed = 0.6,
  mouseMode = 'repel',
  speedMultiplier = 1,
  bloomStrength = 0.45,
  className = '',
  bgColor = '#03010e',
}) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setReducedMotion(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: '250px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {inView && !reducedMotion && (
        <Canvas
          camera={{ position: cameraPosition, fov: 55 }}
          dpr={[1, 1.5]}
          gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[bgColor]} />
          <ParticleSwarm
            activePreset={preset}
            particleCount={particleCount}
            mouseMode={mouseMode}
            speedMultiplier={speedMultiplier}
          />
          <OrbitControls
            autoRotate={autoRotate}
            autoRotateSpeed={autoRotateSpeed}
            enableZoom={false}
            enablePan={false}
            enableRotate={false}
          />
          <Effects disableGamma>
            <unrealBloomPass threshold={0.28} strength={bloomStrength} radius={0.3} />
            <shaderPass args={[CustomVignetteShader]} />
            <shaderPass args={[CompositeBackdropShader]} />
          </Effects>
        </Canvas>
      )}
    </div>
  );
}
