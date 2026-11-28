import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { OrbitControls, Effects } from '@react-three/drei';
import { UnrealBloomPass, ShaderPass, AfterimagePass, FilmPass } from 'three-stdlib';
import * as THREE from 'three';
import { Globe, ShieldAlert, Cpu, Lightbulb, UserCheck, RefreshCw, Eye, Sparkles } from 'lucide-react';

extend({ UnrealBloomPass, ShaderPass, AfterimagePass, FilmPass });

// ── Custom Shaders ──────────────────────────────────────────────────────────

const CustomVignetteShader = {
  uniforms: {
    'tDiffuse': { value: null },
    'offset': { value: 1.1 },
    'darkness': { value: 1.2 },
    'color': { value: new THREE.Color('#03010e') }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float offset;
    uniform float darkness;
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
      float mixFactor = clamp(dot(uv, uv) * darkness, 0.0, 1.0);
      gl_FragColor = vec4(mix(texel.rgb, color, mixFactor), texel.a);
    }
  `
};

const CompositeBackdropShader = {
  uniforms: {
    tDiffuse: { value: null },
    bgColor: { value: new THREE.Color('#03010e') }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec3 bgColor;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      float alpha = clamp(max(texel.r, max(texel.g, texel.b)), 0.0, 1.0);
      gl_FragColor = vec4(texel.rgb + bgColor * (1.0 - alpha), 1.0);
    }
  `
};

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

// ── Particle Swarm Core ─────────────────────────────────────────────────────

function ParticleSwarm({ activePreset, particleCount = 14000, mouseMode = 'repel' }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const pColor = useMemo(() => new THREE.Color(), []);
  const color = pColor;

  const positions = useMemo(() => {
    const pos = [];
    for (let i = 0; i < particleCount; i++) {
      pos.push(new THREE.Vector3(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100
      ));
    }
    return pos;
  }, [particleCount]);

  const material = useMemo(() => {
    return new THREE.MeshBasicMaterial({ color: 0xffffff });
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.TetrahedronGeometry(0.24).clone();
    const W = Math.ceil(Math.sqrt(particleCount));
    const H = W;
    const references = new Float32Array(particleCount * 2);
    for (let i = 0; i < particleCount; i++) {
      references[i * 2] = ((i % W) + 0.5) / W;
      references[i * 2 + 1] = (Math.floor(i / W) + 0.5) / H;
    }
    geo.setAttribute('reference', new THREE.InstancedBufferAttribute(references, 2));
    return geo;
  }, [particleCount]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    const count = particleCount;

    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const mouse3D = new THREE.Vector3();
    state.raycaster.setFromCamera(state.pointer, state.camera);
    state.raycaster.ray.intersectPlane(plane, mouse3D);
    const MOUSE_INFLUENCE = 2.0;

    for (let i = 0; i < count; i++) {
      if (activePreset === 'earth') {
        // ── EARTH PRESET ────────────────────────────────────────────────────
        const planetRadius = 28;
        const rotSpeed = 0.35;
        const cloudDensity = 0.42;
        const cloudHeight = 1.6;
        const landRatio = 0.36;
        const atmosphereGlow = 1.2;

        const fi = i / Math.max(1, count);
        const layer = fi < 0.7 ? 0 : (fi < 0.92 ? 1 : 2);

        const seedA = Math.sin(i * 12.9898) * 43758.5453;
        const randA = seedA - Math.floor(seedA);
        const seedB = Math.sin(i * 78.233 + 3.1) * 12345.678;
        const randB = seedB - Math.floor(seedB);
        const seedC = Math.sin(i * 45.164 + 7.7) * 98765.432;
        const randC = seedC - Math.floor(seedC);

        const phi = Math.acos(1 - 2 * randA);
        const thetaBase = randB * Math.PI * 2;
        const theta = thetaBase + time * rotSpeed;
        const sinPhi = Math.sin(phi);

        const surfR = planetRadius;
        const cloudR = planetRadius + cloudHeight;
        const atmoR = planetRadius + cloudHeight * 2.5 + 2;
        const r = layer === 0 ? surfR : (layer === 1 ? cloudR : atmoR);

        target.set(
          r * sinPhi * Math.cos(theta),
          r * Math.cos(phi),
          r * sinPhi * Math.sin(theta)
        );

        const continentNoise = Math.sin(thetaBase * 4 + randC * 3) * Math.cos(phi * 5 + randA * 4) + Math.sin(phi * 8 - thetaBase * 2) * 0.4;
        const isLand = continentNoise > (1.2 - landRatio * 2.4) ? 1 : 0;
        const poleFactor = Math.abs(Math.cos(phi));
        const isIce = poleFactor > 0.82 ? 1 : 0;

        const cloudNoise = Math.sin(thetaBase * 6 + time * 0.1 + randB * 5) * Math.cos(phi * 7 - time * 0.08 + randC * 4);
        const isCloud = cloudNoise > (1.3 - cloudDensity * 2.2) ? 1 : 0;

        const oceanHue = 0.68; // Epotech Cyan/Indigo bias
        const landHue = 0.78 + randC * 0.05; // Cyber Violet/Magenta bias
        const surfaceHue = isIce ? 0.58 : (isLand ? landHue : oceanHue);
        const surfaceSat = isIce ? 0.15 : (isLand ? 0.75 : 0.85);
        const surfaceLight = isIce ? 0.92 : (isLand ? 0.52 : 0.4);

        const finalHue = layer === 2 ? 0.65 : surfaceHue;
        const finalSat = layer === 2 ? 0.7 : (layer === 1 ? 0.1 : surfaceSat);
        const finalLight = layer === 2
          ? Math.min(0.5 + atmosphereGlow * 0.15, 0.85)
          : (layer === 1 ? (isCloud ? 0.95 : 0.0) : surfaceLight);

        const finalOpacityLight = layer === 1 && !isCloud ? 0.0 : finalLight;
        color.setHSL(finalHue, finalSat, Math.min(Math.max(finalOpacityLight, 0.02), 0.95));

      } else if (activePreset === 'fabric') {
        // ── SPACE-TIME FABRIC PRESET ─────────────────────────────────────────
        const scale = 130.0;
        const freq = 2.2;
        const amp = 8.0;
        const speed = 1.3;
        const wells = 2.0;
        const pull = 8.0;
        const twist = 2.0;

        const t = time * speed;
        const fi = i / Math.max(1, count);
        const u = (Math.sin(i * 12.9898) * 43758.5453) % 1.0;
        const v = (Math.sin(i * 78.233) * 12345.6789) % 1.0;

        let x = (u * 2.0 - 1.0) * scale;
        let y = (v * 2.0 - 1.0) * scale;

        const wave = Math.sin(x * 0.02 * freq + t) + Math.sin(y * 0.02 * freq - t * 0.8);
        let z = wave * amp;

        const w1x = Math.sin(t * 0.3) * scale * 0.4;
        const w1y = Math.cos(t * 0.2) * scale * 0.4;
        const w2x = Math.sin(t * 0.5 + 2.0) * scale * 0.3;
        const w2y = Math.cos(t * 0.4 + 1.0) * scale * 0.3;

        const dx1 = x - w1x;
        const dy1 = y - w1y;
        const d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1 + 4.0);
        const dx2 = x - w2x;
        const dy2 = y - w2y;
        const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2 + 4.0);

        const bend1 = -pull / d1;
        const bend2 = -pull / d2;
        z += (bend1 + bend2) * (wells > 1.0 ? 1.0 : wells * 0.5);

        const ang = twist * (bend1 - bend2);
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);

        const tx = x * cosA - y * sinA;
        const ty = x * sinA + y * cosA;

        target.set(tx, ty, z);

        const depth = Math.abs(z) / (amp + 0.001);
        const hue = (0.72 - depth * 0.45 + 0.1 * Math.sin(t)) % 1.0;
        const sat = 0.75 + 0.25 * depth;
        const light = 0.25 + 0.65 * (1.0 - depth);
        color.setHSL(hue, sat, light);

      } else if (activePreset === 'bull') {
        // ── BELLCOW BULL PRESET ──────────────────────────────────────────────
        const bcScale = 4.2;
        const bcTurn = 0.15;
        const bcSafeCount = Math.max(1, count);
        const bcU = (i + 0.5) / bcSafeCount;
        const bcQ1 = ((i + 0.5) * 0.6180339887498949) % 1;
        const bcQ2 = ((i + 0.5) * 0.7548776662466927) % 1;
        const bcQ3 = ((i + 0.5) * 0.5698402909980532) % 1;
        const bcAngle = 6.283185307179586 * bcQ2;
        const bcAngleCos = Math.cos(bcAngle);
        const bcAngleSin = Math.sin(bcAngle);
        let bcX = 0;
        let bcY = 0;
        let bcZ = 0;

        if (bcU < 0.24) {
          const bcHornBand = bcU / 0.24;
          const bcHornCell = Math.floor(bcHornBand * 2);
          const bcSide = bcHornCell * 2 - 1;
          const bcLocal = bcHornBand * 2 - bcHornCell;
          const bcT = 1 - Math.cbrt(Math.max(0, 1 - bcLocal));
          const bcT2 = bcT * bcT;
          const bcCenterX = 3.1 + 7.4 * bcT - 0.4 * bcT2;
          const bcCenterY = 3 + 1.15 * bcT + 2.7 * bcT2;
          const bcCenterZ = -0.1 - 0.55 * bcT + 0.25 * bcT2;
          const bcTangentX = 7.4 - 0.8 * bcT;
          const bcTangentY = 1.15 + 5.4 * bcT;
          const bcTangentInv = 1 / Math.sqrt(Math.max(0.000001, bcTangentX * bcTangentX + bcTangentY * bcTangentY));
          const bcNormalX = -bcTangentY * bcTangentInv;
          const bcNormalY = bcTangentX * bcTangentInv;
          const bcAngleCell = Math.floor(bcQ2 * 9);
          const bcLengthCell = Math.floor(bcT * 18);
          const bcFacetSeed = ((bcAngleCell * 17 + bcLengthCell * 31 + 7) * 0.6180339887498949) % 1;
          const bcHornRadius = (0.14 + 1.62 * (1 - bcT)) * Math.sqrt(bcQ3) * (0.95 + 0.1 * bcFacetSeed);
          const bcNormalDistance = bcAngleCos * bcHornRadius;

          bcX = bcSide * (bcCenterX + bcNormalX * bcNormalDistance);
          bcY = bcCenterY + bcNormalY * bcNormalDistance;
          bcZ = bcCenterZ + bcAngleSin * bcHornRadius * 0.92;
        } else {
          let bcCenterX = 0;
          let bcCenterY = 0.4;
          let bcCenterZ = 0;
          let bcRadiusX = 4.65;
          let bcRadiusY = 4.85;
          let bcRadiusZ = 3.75;
          let bcRegion = 1;
          let bcSide = 1;

          if (bcU >= 0.64 && bcU < 0.8) {
            const bcCheekBand = (bcU - 0.64) / 0.16;
            const bcCheekCell = Math.floor(bcCheekBand * 2);
            bcSide = bcCheekCell * 2 - 1;
            bcCenterX = bcSide * 1.55;
            bcCenterY = -2.35;
            bcCenterZ = 1.1;
            bcRadiusX = 2.65;
            bcRadiusY = 2.55;
            bcRadiusZ = 2.7;
            bcRegion = 2;
          } else if (bcU >= 0.8 && bcU < 0.94) {
            bcCenterY = -4.05;
            bcCenterZ = 2.15;
            bcRadiusX = 3.35;
            bcRadiusY = 1.78;
            bcRadiusZ = 2.2;
            bcRegion = 3;
          } else if (bcU >= 0.94) {
            const bcEarBand = (bcU - 0.94) / 0.06;
            const bcEarCell = Math.floor(bcEarBand * 2);
            bcSide = bcEarCell * 2 - 1;
            bcCenterY = 1.55;
            bcCenterZ = -0.35;
            bcRadiusX = 2.35;
            bcRadiusY = 1.2;
            bcRadiusZ = 0.95;
            bcRegion = 4;
          }

          const bcPolar = bcQ1 * 2 - 1;
          const bcRing = Math.sqrt(Math.max(0, 1 - bcPolar * bcPolar));
          const bcVolumeRadius = Math.sqrt(bcQ3);
          const bcAzimuthCell = Math.floor(bcQ2 * 12);
          const bcPolarCell = Math.floor(bcQ1 * 9);
          const bcFacetSeed = ((bcAzimuthCell * 17 + bcPolarCell * 31 + bcRegion * 13) * 0.6180339887498949) % 1;
          const bcFacet = 0.95 + 0.1 * bcFacetSeed;
          const bcLocalX = bcRadiusX * bcVolumeRadius * bcFacet * bcRing * bcAngleCos;
          const bcLocalY = bcRadiusY * bcVolumeRadius * bcFacet * bcPolar;
          const bcLocalZ = bcRadiusZ * bcVolumeRadius * bcFacet * bcRing * bcAngleSin;

          if (bcRegion === 4) {
            bcX = bcSide * (4.15 + bcLocalX * 0.971 - bcLocalY * 0.238);
            bcY = bcCenterY - bcLocalX * 0.225 + bcLocalY * 0.974;
            bcZ = bcCenterZ + bcLocalZ;
          } else {
            bcX = bcCenterX + bcLocalX;
            bcY = bcCenterY + bcLocalY;
            bcZ = bcCenterZ + bcLocalZ;
          }
        }

        const bcYaw = time * bcTurn;
        const bcYawCos = Math.cos(bcYaw);
        const bcYawSin = Math.sin(bcYaw);
        const bcCenteredZ = bcZ - 0.38;
        const bcRotatedX = bcX * bcYawCos - bcCenteredZ * bcYawSin;
        const bcRotatedZ = bcX * bcYawSin + bcCenteredZ * bcYawCos;

        target.set(
          bcRotatedX * bcScale,
          (bcY - 0.3) * bcScale,
          bcRotatedZ * bcScale
        );

        color.set('#f43f5e');

      } else if (activePreset === 'lamp') {
        // ── LAMP LIGHT PRESET ────────────────────────────────────────────────
        const spread = 0.45;
        const reach = 80;
        const haze = 1.2;
        const flickerAmt = 0.25;
        const warmth = 0.08;
        const drift = 0.6;

        const apexY = reach * 0.5;
        const floorY = -reach * 0.5;

        const s1 = Math.sin(i * 12.9898 + 1.0) * 43758.5453;
        const r1 = s1 - Math.floor(s1);
        const s2 = Math.sin(i * 78.233 + 2.0) * 24634.6345;
        const r2 = s2 - Math.floor(s2);
        const s3 = Math.sin(i * 39.425 + 3.0) * 15731.743;
        const r3 = s3 - Math.floor(s3);

        const gold = 2.399963;
        const flick = 1.0 + flickerAmt * 0.18 * (Math.sin(time * 13.7) + 0.6 * Math.sin(time * 29.1 + 1.3) + 0.4 * Math.sin(time * 7.3 + 2.1));

        const nBulb = count * 0.05;
        const nShade = count * 0.13;
        const nBeam = count * 0.74;
        const nPool = count * 0.88;

        if (i < nBulb) {
          const f = (i + 0.5) / Math.max(1, nBulb);
          const yy = 1 - 2 * f;
          const rr = Math.sqrt(Math.max(0.0001, 1 - yy * yy));
          const a = gold * i + time * 0.4;
          const rad = reach * 0.035 * (1 + 0.06 * Math.sin(time * 3.0 + i));
          target.set(Math.cos(a) * rr * rad, apexY - reach * 0.06 + yy * rad, Math.sin(a) * rr * rad);
          color.setHSL(warmth + 0.03, Math.max(0, 0.35 - 0.2 * r1), Math.max(0, Math.min(1, 0.92 * flick)));
        } else if (i < nShade) {
          const f = (i - nBulb) / Math.max(1, nShade - nBulb);
          const a = gold * i;
          const rad = reach * (0.03 + 0.14 * f);
          const y = apexY + reach * 0.10 - f * reach * 0.14;
          const rim = f * f * f;
          target.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
          color.setHSL(warmth + 0.01, Math.min(1, 0.1 + 0.5 * rim), Math.max(0, Math.min(1, (0.05 + 0.55 * rim) * flick)));
        } else if (i < nBeam) {
          const f = (i - nShade) / Math.max(1, nBeam - nShade);
          let t = f + time * 0.045 * (0.5 + r3);
          t = t - Math.floor(t);
          const depth = Math.pow(t, 0.85);
          const coneR = Math.max(0.001, depth * reach * spread);
          const u = Math.pow(r1, 0.6);
          const a = gold * i + time * (0.25 - 0.15 * depth) + r2 * 6.2831;
          const x = Math.cos(a) * u * coneR + Math.sin(time * 0.8 + depth * 6.0 + r2 * 6.2831) * haze * 0.6;
          const z = Math.sin(a) * u * coneR + Math.cos(time * 0.7 + depth * 5.0 + r1 * 6.2831) * haze * 0.6;
          const axial = 1 - depth;
          const radial = 1 - u * u;
          const b = Math.pow(Math.max(0, axial), 1.4) * (0.25 + 0.75 * radial);
          target.set(x, apexY - depth * reach, z);
          color.setHSL(warmth + 0.045 * axial, Math.max(0, Math.min(1, 0.55 + 0.35 * depth - 0.2 * axial)), Math.max(0, Math.min(1, (0.06 + 0.75 * b) * flick)));
        } else if (i < nPool) {
          const f = (i - nBeam) / Math.max(1, nPool - nBeam);
          const u = Math.sqrt(f);
          const a = gold * i;
          const rad = u * reach * spread * 1.02;
          const b = Math.pow(Math.max(0, 1 - u), 1.8);
          target.set(Math.cos(a) * rad, floorY + 0.4 * Math.sin(time * 1.2 + rad * 0.2), Math.sin(a) * rad);
          color.setHSL(warmth + 0.03 * b, Math.max(0, Math.min(1, 0.75 - 0.35 * b)), Math.max(0, Math.min(1, (0.04 + 0.7 * b) * flick)));
        } else {
          const span = reach * 0.9;
          let by = r3 + time * 0.02 * drift;
          by = by - Math.floor(by);
          const y = apexY - by * reach;
          const x = (r1 - 0.5) * 2 * span + Math.sin(time * 0.5 + r1 * 6.2831) * drift * 2.0;
          const z = (r2 - 0.5) * 2 * span + Math.cos(time * 0.43 + r2 * 6.2831) * drift * 2.0;
          const depth = Math.max(0.001, by);
          const coneR = Math.max(0.001, depth * reach * spread);
          const d = Math.sqrt(x * x + z * z) / coneR;
          const lit = Math.max(0, 1 - d * d);
          target.set(x, y, z);
          color.setHSL(warmth + 0.02, 0.6, Math.max(0, Math.min(1, (0.015 + 0.85 * lit * (1 - depth * 0.7)) * flick)));
        }

      } else {
        // ── NIGHT SHIFT / SEATED ANALYST PRESET ──────────────────────────────
        const scale = 1.0;
        const lean = 0.26;
        const breath = 1.0;
        const jitter = 0.5;
        const glow = 0.7;
        const lamp = 1.0;

        const gold = 2.399963;
        const s1 = Math.sin(i * 12.9898 + 1.0) * 43758.5453;
        const r1 = s1 - Math.floor(s1);
        const s2 = Math.sin(i * 78.233 + 2.0) * 24634.6345;
        const r2 = s2 - Math.floor(s2);
        const s3 = Math.sin(i * 39.425 + 3.0) * 15731.743;
        const r3 = s3 - Math.floor(s3);
        const side = (i & 1) * 2 - 1;

        const cl = Math.cos(lean);
        const sl = Math.sin(lean);
        const br = 1 + 0.035 * breath * Math.sin(time * 1.5);
        const sway = Math.sin(time * 0.55) * 0.35;

        const nHead = count * 0.085;
        const nHair = count * 0.145;
        const nTorso = count * 0.365;
        const nArm = count * 0.50;
        const nHand = count * 0.535;
        const nThigh = count * 0.655;
        const nShin = count * 0.755;
        const nFoot = count * 0.795;
        const nSeat = count * 0.865;
        const nBack = count * 0.935;
        const nLegs = count * 0.985;

        let px = 0, py = 0, pz = 0, nx = 0, ny = 1, nz = 0, mat = 0, up = 0;

        if (i < nHead) {
          const f = (i + 0.5) / Math.max(1, nHead);
          const yy = 1 - 2 * f;
          const rr = Math.sqrt(Math.max(0.0001, 1 - yy * yy));
          const a = gold * i;
          nx = Math.cos(a) * rr; ny = yy; nz = Math.sin(a) * rr;
          px = nx * 4.9;
          py = 30.5 + ny * 5.5 + Math.sin(time * 1.1) * 0.25;
          pz = 0.4 + nz * 4.6;
          mat = 1; up = 1;
        } else if (i < nHair) {
          const yy = -0.35 + 1.35 * r1;
          const rr = Math.sqrt(Math.max(0.0001, 1 - yy * yy));
          const aa = yy > 0.5 ? r2 * 6.2831 : 2.36 + r2 * 4.71;
          nx = Math.cos(aa) * rr; ny = yy; nz = Math.sin(aa) * rr;
          px = nx * 5.4;
          py = 30.5 + ny * 6.0 + Math.sin(time * 1.1) * 0.25;
          pz = 0.4 + nz * 5.1;
          mat = 3; up = 1;
        } else if (i < nTorso) {
          const f = (i - nHair) / Math.max(1, nTorso - nHair);
          const a = gold * i;
          const bulk = 1 + 0.55 * Math.sin(f * 2.7);
          const taper = Math.max(0, (f - 0.86) / 0.14);
          const rx = (5.6 + 1.5 * bulk - 1.1 * f * f) * (1 - 0.62 * taper);
          const rz = (3.4 + 0.9 * bulk) * br * (1 - 0.55 * taper);
          nx = Math.cos(a) * 0.97; ny = 0.18; nz = Math.sin(a) * 0.97;
          px = Math.cos(a) * rx;
          py = 0.5 + f * 25.5;
          pz = Math.sin(a) * rz - 1.2;
          mat = 0; up = 1;
        } else if (i < nArm) {
          const t = (i - nTorso) / Math.max(1, nArm - nTorso);
          const a = gold * i;
          const type = t < 0.5 ? 1 : 0;
          const u = type === 1 ? t * 2 : (t - 0.5) * 2;
          const rad = type === 1 ? 3.0 - 0.6 * u : 2.5 - 0.4 * u;
          const ax = type === 1 ? side * (6.6 + 1.6 * u) : side * (8.2 - 2.6 * u);
          const ay = type === 1 ? 24.5 - 13.5 * u : 11.0 - 8.0 * u;
          const az = type === 1 ? -0.5 + 3.0 * u : 2.5 + 12.0 * u;
          const c = Math.cos(a) * rad;
          const s = Math.sin(a) * rad;
          px = ax + c;
          py = ay + (type === 1 ? 0 : s);
          pz = az + (type === 1 ? s : 0);
          nx = Math.cos(a);
          ny = type === 1 ? 0.1 : Math.sin(a);
          nz = type === 1 ? Math.sin(a) : 0.1;
          mat = 0; up = 1;
        } else if (i < nHand) {
          const f = (i - nArm + 0.5) / Math.max(1, nHand - nArm);
          const yy = 1 - 2 * f;
          const rr = Math.sqrt(Math.max(0.0001, 1 - yy * yy));
          const a = gold * i;
          const tap = 0.3 * Math.sin(time * 9.0 + side * 2.1 + r1 * 6.2831);
          nx = Math.cos(a) * rr; ny = yy; nz = Math.sin(a) * rr;
          px = side * 5.6 + nx * 2.0;
          py = 3.0 + ny * 1.5 + tap;
          pz = 14.5 + nz * 2.8;
          mat = 1; up = 1;
        } else if (i < nThigh) {
          const u = (i - nHand) / Math.max(1, nThigh - nHand);
          const a = gold * i;
          const rad = 4.3 - 0.9 * u;
          px = side * (4.2 + u) + Math.cos(a) * rad;
          py = -0.3 - 0.8 * u + Math.sin(a) * rad * 0.85;
          pz = -1.0 + u * 17.5;
          nx = Math.cos(a); ny = Math.sin(a); nz = 0.12;
          mat = 0;
        } else if (i < nShin) {
          const u = (i - nThigh) / Math.max(1, nShin - nThigh);
          const a = gold * i;
          const rad = 3.2 - 1.0 * u;
          px = side * 5.2 + Math.cos(a) * rad;
          py = -2.0 - u * 15.5;
          pz = 15.8 - u * 1.2 + Math.sin(a) * rad;
          nx = Math.cos(a); ny = 0.1; nz = Math.sin(a);
          mat = 0;
        } else if (i < nFoot) {
          const u = (i - nShin) / Math.max(1, nFoot - nShin);
          const a = gold * i;
          const rad = 2.4 - 0.7 * u;
          px = side * 5.2 + Math.cos(a) * rad;
          py = -18.6 + Math.sin(a) * rad * 0.45;
          pz = 15.0 + u * 6.5;
          nx = Math.cos(a) * 0.6; ny = Math.sin(a) * 0.8; nz = 0.3;
          mat = 0;
        } else if (i < nSeat) {
          px = (r1 - 0.5) * 20.0;
          py = -4.9 + (r3 - 0.5) * 0.7;
          pz = -9.5 + r2 * 21.0;
          nx = 0; ny = 1; nz = 0;
          mat = 2;
        } else if (i < nBack) {
          const post = r3 < 0.55 ? 1 : 0;
          px = post === 1 ? side * 8.6 + (r3 - 0.3) * 1.2 : (r2 - 0.5) * 17.6;
          py = post === 1 ? -4.9 + r2 * 29.0 : (r1 < 0.5 ? 23.5 : 11.5) + (r3 - 0.5) * 2.4;
          pz = -10.2 + (r1 - 0.5) * 0.9;
          nx = post === 1 ? side * 0.4 : 0.05; ny = 0.15; nz = -0.9;
          mat = 2;
        } else if (i < nLegs) {
          const a = gold * i;
          px = side * 8.8 + Math.cos(a) * 0.75;
          py = -5.2 - r2 * 15.0;
          pz = (r1 < 0.5 ? -9.0 : 9.6) + Math.sin(a) * 0.75;
          nx = Math.cos(a); ny = 0.1; nz = Math.sin(a);
          mat = 2;
        } else {
          const rad = Math.sqrt(Math.max(0.0001, r1)) * 34.0;
          const a = r2 * 6.2831;
          px = Math.cos(a) * rad;
          py = -20.4 + Math.sin(time * 0.9 + r3 * 6.2831) * 0.3;
          pz = Math.sin(a) * rad + 4.0;
          nx = 0; ny = 1; nz = 0;
          mat = 4;
        }

        if (up === 1) {
          const ry = py * cl - pz * sl;
          const rz = pz * cl + py * sl;
          py = ry; pz = rz;
          const my = ny * cl - nz * sl;
          const mz = nz * cl + ny * sl;
          ny = my; nz = mz;
          px += sway;
        }

        const nl = Math.max(0.0001, Math.sqrt(nx * nx + ny * ny + nz * nz));
        const ux = nx / nl, uy = ny / nl, uz = nz / nl;
        const diff = Math.max(0, ux * -0.52 + uy * 0.62 + uz * 0.59);
        const fres = Math.pow(1 - Math.min(1, diff), 3.0);

        const dust = jitter * 0.4 * Math.sin(time * 1.7 + i * 0.7);
        px += dust;
        py += jitter * 0.4 * Math.cos(time * 1.3 + i * 1.1);
        pz += jitter * 0.4 * Math.sin(time * 1.1 + i * 0.4);

        const hueM = mat === 1 ? 0.72 : (mat === 2 ? 0.78 : (mat === 3 ? 0.65 : (mat === 4 ? 0.82 : 0.68)));
        const satM = mat === 1 ? 0.65 : (mat === 2 ? 0.5 : (mat === 3 ? 0.65 : (mat === 4 ? 0.4 : 0.6)));
        const baseM = mat === 1 ? 0.45 : (mat === 2 ? 0.2 : (mat === 3 ? 0.12 : (mat === 4 ? 0.08 : 0.2)));
        const falloff = mat === 4 ? Math.max(0, 1 - (px * px + (pz - 4) * (pz - 4)) / 900) : 1;
        const lum = Math.max(0, Math.min(1, (baseM * (0.28 + 1.2 * diff) + fres * glow * 0.2) * falloff * lamp));

        target.set(px * scale, py * scale, pz * scale);
        color.setHSL(hueM, satM, lum);
      }

      // Interactive Mouse Attraction / Repulsion
      if (mouseMode !== 'none') {
        const d = target.distanceTo(mouse3D);
        if (d < MOUSE_INFLUENCE * 10) {
          const dir = target.clone().sub(mouse3D).normalize();
          if (mouseMode === 'attract') {
            target.sub(dir.multiplyScalar((MOUSE_INFLUENCE * 10 - d) * 0.05));
          } else if (mouseMode === 'repel') {
            target.add(dir.multiplyScalar((MOUSE_INFLUENCE * 10 - d) * 0.05));
          }
        }
      }

      positions[i].lerp(target, 0.12);
      dummy.position.copy(positions[i]);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, pColor);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, particleCount]} />
  );
}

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
