/* eslint-disable */
// Morphing Rings — Originkit

"use client"

import * as React from "react"
import { useEffect, useRef } from "react"
import { animate, motionValue } from "motion/react"
/**
 * framer-motion's `animate()` option bag. `AnimationOptions` is not exported by
 * the copy of framer-motion that ships inside Framer, and its `Transition` type
 * is not assignable to what `animate(value, …)` accepts, so the shape is
 * spelled out here — a type alias, not an interface, or it loses the implicit
 * index signature the intersection needs.
 */
type Motion = {
    type?: "spring" | "tween" | "keyframes" | "inertia"
    duration?: number
    ease?: [number, number, number, number]
    delay?: number
    stiffness?: number
    damping?: number
    mass?: number
    bounce?: number
    restSpeed?: number
    restDelta?: number
}


/**
 * The hover gate's settle. The scene shipped with an exponential approach at
 * rate 7/sec inside the rAF loop — ~0.43s to land — so the default reproduces
 * that timing. It is a MotionValue now, not a per-frame lerp, so a designer
 * gets native Spring physics (rule 2) and the gate can overshoot.
 */
const DEFAULT_TRANSITION: Motion = {
    type: "tween",
    duration: 0.43,
    ease: [0, 0, 0.58, 1],
}

/* ---------------------------------------------------------------- constants */

const RMAX = 1400
const FOV  = 34
const DPR_CAP = 1.5
const TAU = Math.PI * 2

/* ------------------------------------------------------------------ shaders */

const VERT = `
precision highp float;

attribute vec4 aRing;

uniform vec2  uRes;
uniform float uFocal;
uniform float uDist;
uniform float uPitchCam;
uniform float uRoll;
uniform float uSpin;
uniform float uDot;
uniform float uMorphT;
uniform float uVoidR;
uniform float uEdgeW;
uniform vec3  uCols[5];
uniform int   uColN;
uniform float uDepthFade;
uniform float uWaveAmp;
uniform float uWaveFreq;
uniform float uWaveT;

varying vec3  vCol;
varying float vA;

#define PI    3.14159265
#define TAU   6.28318530
#define RMAX  1400.0

float sdfCircle(vec2 p, float r) {
    return length(p) - r;
}

float sdfPentagon(vec2 p, float r) {
    float sector = TAU / 5.0;
    float a      = atan(p.y, p.x);
    float fa     = mod(a + PI / 5.0, sector) - sector * 0.5;
    return length(p) * cos(fa) - r * cos(PI / 5.0);
}

float sdfHeart(vec2 p, float r) {
    vec2 q  = p / max(r, 0.001);
    q.y     = -q.y - 0.2;
    q.x     = abs(q.x);
    vec2 a  = q - vec2(0.25,  0.75);
    vec2 b  = q - vec2(0.0,   1.0 );
    vec2 c2 = q - vec2(0.5,   0.0 );
    float region = clamp(q.y + q.x - 1.0, 0.0, 1.0);
    float da = sqrt(dot(a, a)) - sqrt(0.5) * 0.5;
    float db = min(sqrt(dot(b, b)), sqrt(dot(c2, c2))) - 0.5;
    return mix(db, da, region) * r;
}

float voidSDF(vec2 p, float r) {
    float dC = sdfCircle (p, r);
    float dP = sdfPentagon(p, r * 0.90);
    float dH = sdfHeart  (p, r * 1.10);

    float t3 = uMorphT * 3.0;
    float seg = floor(t3);
    float f   = fract(t3);
    float sf  = f * f * (3.0 - 2.0 * f);

    float d01 = mix(dC, dP, sf);
    float d12 = mix(dP, dH, sf);
    float d20 = mix(dH, dC, sf);
    float d   = mix(mix(d01, d12, step(1.0, seg)), d20, step(2.0, seg));
    return d;
}

vec3 pickCol(float t) {
    int n   = uColN;
    int idx = int(floor(clamp(t, 0.0, 0.9999) * float(n)));
    vec3 c  = uCols[0];
    for (int i = 0; i < 5; i++) {
        if (i >= n) break;
        if (i == idx) c = uCols[i];
    }
    return c;
}

void main() {
    float normR   = aRing.x;
    float theta   = aRing.y;
    float normBnd = aRing.z;
    float jitter  = aRing.w;

    float angle = theta + uSpin;
    float r     = normR * RMAX;
    float px    = r * cos(angle);
    float pz    = r * sin(angle);

    float vd    = voidSDF(vec2(px, pz), uVoidR);
    float edgeT = 1.0 - smoothstep(0.0, uEdgeW * 2.0, abs(vd));
    float maskA = smoothstep(-uEdgeW, uEdgeW, vd);

    float kFreq      = uWaveFreq * TAU / RMAX;
    float wavePhaseR = r  * kFreq - uWaveT;
    float wavePhaseX = px * kFreq - uWaveT * 0.71;
    float py         = (sin(wavePhaseR) * 0.65 + sin(wavePhaseX) * 0.35) * uWaveAmp;
    py *= smoothstep(0.0, uEdgeW * 3.0, vd);

    float bandBri = 0.38 + (1.0 - normBnd) * 0.62;
    float bsd     = 0.3 + jitter * 0.7;

    float c  = cos(uPitchCam);
    float s  = sin(uPitchCam);
    float ry = py * c + pz * s;
    float rz = uDist - py * s + pz * c;

    if (rz < 30.0) {
        gl_Position  = vec4(2.0, 2.0, 0.0, 1.0);
        gl_PointSize = 0.0;
        vA = 0.0;
        vCol = uCols[0];
        return;
    }

    float cr = cos(uRoll);
    float sr = sin(uRoll);
    float sx = (px * cr - ry * sr) * uFocal / rz;
    float sy = (px * sr + ry * cr) * uFocal / rz;
    gl_Position = vec4(sx / (uRes.x * 0.5), sy / (uRes.y * 0.5), 0.0, 1.0);

    float szv    = 0.5 + bsd * 1.5;
    gl_PointSize = clamp(uDot * uFocal / rz * szv, 1.0, 28.0);

    vec3 col = pickCol(jitter);
    vec3 hi  = pickCol(1.0);
    col      = mix(col, hi, edgeT);
    col      = mix(col, vec3(1.0), edgeT * 0.30);

    float waveHi = max(0.0, py / max(uWaveAmp, 0.001));
    col          = mix(col, hi, waveHi * 0.25);

    float dep  = 1.0 - uDepthFade * smoothstep(uDist * 0.6, uDist * 1.6, rz);
    float bri  = (0.28 + bsd * 0.72) * bandBri * (1.0 + edgeT * 2.5);
    bri       *= 1.0 + waveHi * 0.40;

    vCol = col;
    vA   = clamp(bri * dep * maskA, 0.0, 3.0);
}
`

const FRAG = `
precision highp float;
varying vec3  vCol;
varying float vA;
void main() {
    vec2  c  = gl_PointCoord - 0.5;
    float d  = length(c) * 2.0;
    float a  = vA * (1.0 - smoothstep(0.5, 1.0, d));
    gl_FragColor = vec4(vCol * a, a);
}
`

/* ------------------------------------------------------------------- helpers */

function parseColor(input: string): [number, number, number] {
    if (!input) return [0, 0, 0]
    const s = input.trim()
    const fn = s.match(/rgba?\(([^)]+)\)/i)
    if (fn) {
        const p = fn[1].split(",").map((v) => parseFloat(v.trim()))
        return [(p[0] || 0) / 255, (p[1] || 0) / 255, (p[2] || 0) / 255]
    }
    let h = s.replace("#", "")
    if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("")
    h = h.padEnd(6, "0")
    return [
        parseInt(h.slice(0, 2), 16) / 255,
        parseInt(h.slice(2, 4), 16) / 255,
        parseInt(h.slice(4, 6), 16) / 255,
    ]
}

function mulberry32(a: number) {
    return function () {
        a |= 0
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function gauss(rnd: () => number) {
    const u1 = Math.max(1e-9, rnd())
    const u2 = rnd()
    const g = Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2)
    return Math.max(-3, Math.min(3, g))
}

function compile(gl: WebGLRenderingContext, type: number, src: string, tag: string) {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("MorphingRings shader " + tag + ":", gl.getShaderInfoLog(sh))
    }
    return sh
}

/* --------------------------------------------------------------------- props */

interface RingGroup {
    ringBands: number
    width: number
    softness: number
}
interface TiltGroup {
    x: number
    y: number
}

const GAP_PER_WIDTH = 65 / 120
const BAND_WIDTH_AT_50 = 120
const FUZZ_AT_50 = 55
const EDGE_GLOW_AT_50 = 38
const AMPLITUDE_AT_100 = 400
const COUNT_PER_DENSITY = 240

const DEPTH_FADE = 55
const WAVE_FREQUENCY = 4
const MORPH_PERIOD = 30
const WAVE_RATE = 1.8
const ROT_DEG_AT_50 = 10
const BASE_DISTANCE = 2800
const INNER_VOID = 28

const MAX_COLORS = 5
const DEFAULT_COLORS = ["#0D3D40", "#12595A", "#2BE8C8", "#8FF6E6"]

interface ColorsGroup {
    items?: string[]
}

interface Props {
    background?: string
    colors?: ColorsGroup | string[]
    density?: number
    dotSize?: number
    speed?: number
    direction?: "cw" | "ccw"
    hoverSpeed?: number
    scale?: number
    amplitude?: number
    ring?: Partial<RingGroup>
    tilt?: Partial<TiltGroup>
    transition?: Motion
    width?: number
    height?: number
    style?: React.CSSProperties
    className?: string
}

/* ----------------------------------------------------------------- component */

function __OriginkitBase_MorphingRings(props: Props) {
    const {
        background = "#000000",
        colors = { items: ["#FFEE00"] },
        density = 100,
        dotSize = 4,
        speed = 50,
        direction = "cw",
        hoverSpeed = 200,
        scale = 38,
        amplitude = 100,
        ring = {"width":50,"softness":50,"ringBands":5},
        tilt = {"x":85,"y":0},
        transition = {"ease":[0,0,0.58,1],"mass":1,"type":"tween","damping":60,"duration":0.43,"stiffness":800},
        style,
        className,
    } = props

    const hoverMV = useRef(motionValue(0)).current
    const transitionRef = useRef(transition)
    transitionRef.current = transition

    const picked = (
        Array.isArray(colors) ? colors : (colors?.items ?? [])
    ).filter((c) => !!c)
    const palette = (picked.length ? picked : DEFAULT_COLORS).slice(0, MAX_COLORS)

    const { ringBands = 5, width: ringWidth = 50, softness = 50 } = ring

    const bandWidth = Math.max(1, (ringWidth / 50) * BAND_WIDTH_AT_50)
    const bandGap = bandWidth * GAP_PER_WIDTH
    const fuzz = (FUZZ_AT_50 * softness) / 50
    const edgeGlow = Math.max(0.5, (EDGE_GLOW_AT_50 * softness) / 50)

    const rotSpeed =
        ((Math.max(0, speed) / 50) * ROT_DEG_AT_50 * Math.PI) /
        180 *
        (direction === "ccw" ? 1 : -1)

    const boost = Math.max(100, hoverSpeed) / 100

    const waveAmplitude = (Math.max(0, amplitude) / 100) * AMPLITUDE_AT_100
    const waveFrequency = WAVE_FREQUENCY
    const depthFade = DEPTH_FADE
    const innerVoid = INNER_VOID

    const cameraDistance = BASE_DISTANCE / (Math.max(5, scale) / 50)
    const tiltX = tilt.x ?? 30
    const tiltY = tilt.y ?? -5

    const hostRef   = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)

    const colRGB = useRef(new Float32Array(MAX_COLORS * 3))
    for (let i = 0; i < palette.length; i++) {
        const [r, g, b] = parseColor(palette[i])
        colRGB.current[i * 3] = r
        colRGB.current[i * 3 + 1] = g
        colRGB.current[i * 3 + 2] = b
    }

    const live = useRef({
        colN: palette.length, colRGB: colRGB.current,
        density, dotSize, innerVoid, depthFade,
        ringBands, bandWidth, bandGap, fuzz, edgeGlow,
        rotSpeed, boost,
        waveAmplitude, waveFrequency,
        cameraDistance, tiltX, tiltY,
    })
    live.current = {
        colN: palette.length, colRGB: colRGB.current,
        density, dotSize, innerVoid, depthFade,
        ringBands, bandWidth, bandGap, fuzz, edgeGlow,
        rotSpeed, boost,
        waveAmplitude, waveFrequency,
        cameraDistance, tiltX, tiltY,
    }

    useEffect(() => {
        const host   = hostRef.current
        const canvas = canvasRef.current
        if (!host || !canvas) return

        const gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: false,
            premultipliedAlpha: true,
            depth: false,
        }) as WebGLRenderingContext | null
        if (!gl) return

        const ringProg = gl.createProgram()!
        gl.attachShader(ringProg, compile(gl, gl.VERTEX_SHADER,   VERT, "ring-vert"))
        gl.attachShader(ringProg, compile(gl, gl.FRAGMENT_SHADER, FRAG, "ring-frag"))
        gl.linkProgram(ringProg)
        if (!gl.getProgramParameter(ringProg, gl.LINK_STATUS)) {
            console.warn("MorphingRings ring link:", gl.getProgramInfoLog(ringProg))
            return
        }

        gl.useProgram(ringProg)
        const aRing = gl.getAttribLocation(ringProg, "aRing")
        const Ur = (n: string) => gl.getUniformLocation(ringProg, n)
        const ur = {
            res:       Ur("uRes"),
            focal:     Ur("uFocal"),
            dist:      Ur("uDist"),
            pitchCam:  Ur("uPitchCam"),
            roll:      Ur("uRoll"),
            spin:      Ur("uSpin"),
            dot:       Ur("uDot"),
            morphT:    Ur("uMorphT"),
            voidR:     Ur("uVoidR"),
            edgeW:     Ur("uEdgeW"),
            cols:      Ur("uCols[0]"),
            colN:      Ur("uColN"),
            depthFade: Ur("uDepthFade"),
            waveAmp:   Ur("uWaveAmp"),
            waveFreq:  Ur("uWaveFreq"),
            waveT:     Ur("uWaveT"),
        }

        const ringBuf = gl.createBuffer()!
        let ringCount = 0
        let builtKey  = ""

        const buildRings = (d: number, bands: number, bW: number, bGap: number, fz: number) => {
            const nBands  = Math.max(1, Math.round(bands))
            const baseCount = Math.max(200, Math.round(d * COUNT_PER_DENSITY))
            let total = 0
            for (let b = 0; b < nBands; b++) {
                const frac = (b + 1) / nBands
                total += Math.round(baseCount * (0.5 + frac * 0.8))
            }
            ringCount = total

            const data = new Float32Array(total * 4)
            const rnd  = mulberry32(0x9a1b2c3)
            let ptr    = 0

            for (let b = 0; b < nBands; b++) {
                const normBnd = b / Math.max(1, nBands - 1)
                const bandCentre = RMAX - (bW * 0.5) - b * (bW + bGap)
                const cnt = Math.round(baseCount * (0.5 + (1 - normBnd) * 0.8))

                for (let i = 0; i < cnt; i++) {
                    const theta  = rnd() * TAU
                    const scatter = gauss(rnd) * fz * 0.5
                    const r      = Math.max(10, bandCentre + scatter)
                    const normR  = r / RMAX
                    const jitter = rnd()
                    data[ptr * 4]     = normR
                    data[ptr * 4 + 1] = theta
                    data[ptr * 4 + 2] = normBnd
                    data[ptr * 4 + 3] = jitter
                    ptr++
                }
            }
            ringCount = ptr
            gl.bindBuffer(gl.ARRAY_BUFFER, ringBuf)
            gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, ptr * 4), gl.STATIC_DRAW)
            builtKey = `${d}|${bands}|${Math.round(bW)}|${Math.round(bGap)}|${Math.round(fz)}`
        }

        gl.disable(gl.DEPTH_TEST)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE)

        let cssW = 0, cssH = 0, dpr = 1
        const resize = () => {
            dpr  = Math.min(window.devicePixelRatio || 1, DPR_CAP)
            cssW = canvas.clientWidth  || host.clientWidth  || 0
            cssH = canvas.clientHeight || host.clientHeight || 0
            const w = Math.max(1, Math.round(cssW * dpr))
            const h = Math.max(1, Math.round(cssH * dpr))
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width  = w
                canvas.height = h
            }
            gl.viewport(0, 0, w, h)
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(canvas)

        let gate = 0
        let hoverAnim: { stop: () => void } | null = null
        const gateTo = (to: number) => {
            if (gate === to) return
            gate = to
            hoverAnim?.stop()
            hoverAnim = animate(hoverMV, to, transitionRef.current)
        }
        const onEnter = () => gateTo(1)
        const onLeave = () => gateTo(0)
        host.addEventListener("pointerenter", onEnter)
        host.addEventListener("pointerleave", onLeave)

        let raf       = 0
        let last      = performance.now()
        let spinPhase  = 0
        let morphPhase = 0
        let waveT      = 0

        const frame = (now: number) => {
            raf = requestAnimationFrame(frame)
            const dt = Math.min((now - last) / 1000, 0.05)
            last = now

            if (cssW <= 0 || cssH <= 0) { resize(); if (cssW <= 0 || cssH <= 0) return }

            const L   = live.current
            const key = `${L.density}|${L.ringBands}|${Math.round(L.bandWidth)}|${Math.round(L.bandGap)}|${Math.round(L.fuzz)}`
            if (key !== builtKey) buildRings(L.density, L.ringBands, L.bandWidth, L.bandGap, L.fuzz)
            if (ringCount === 0) return

            const hb = 1 + hoverMV.get() * (L.boost - 1)

            spinPhase  = (spinPhase  + dt * L.rotSpeed * hb) % TAU
            morphPhase = (morphPhase + (dt / MORPH_PERIOD) * hb) % 1
            waveT     += dt * WAVE_RATE * hb

            const pitchCam   = (L.tiltX * Math.PI) / 180
            const roll       = (-L.tiltY * Math.PI) / 180
            const dist       = Math.max(500, L.cameraDistance)

            const wDev  = canvas.width
            const hDev  = canvas.height
            const focal = hDev / (2 * Math.tan(((FOV / 2) * Math.PI) / 180))

            const voidR  = (L.innerVoid / 100) * RMAX
            const edgeWW = L.edgeGlow

            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)

            gl.useProgram(ringProg)
            gl.uniform2f(ur.res,       wDev, hDev)
            gl.uniform1f(ur.focal,     focal)
            gl.uniform1f(ur.dist,      dist)
            gl.uniform1f(ur.pitchCam,  pitchCam)
            gl.uniform1f(ur.roll,      roll)
            gl.uniform1f(ur.spin,      spinPhase)
            gl.uniform1f(ur.dot,       L.dotSize)
            gl.uniform1f(ur.morphT,    morphPhase)
            gl.uniform1f(ur.voidR,     voidR)
            gl.uniform1f(ur.edgeW,     edgeWW)
            gl.uniform3fv(ur.cols,     L.colRGB)
            gl.uniform1i(ur.colN,      L.colN)
            gl.uniform1f(ur.depthFade, L.depthFade / 100)
            gl.uniform1f(ur.waveAmp,   L.waveAmplitude)
            gl.uniform1f(ur.waveFreq,  L.waveFrequency)
            gl.uniform1f(ur.waveT,     waveT)

            gl.bindBuffer(gl.ARRAY_BUFFER, ringBuf)
            gl.enableVertexAttribArray(aRing)
            gl.vertexAttribPointer(aRing, 4, gl.FLOAT, false, 0, 0)

            gl.drawArrays(gl.POINTS, 0, ringCount)
        }
        raf = requestAnimationFrame(frame)

        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            hoverAnim?.stop()
            host.removeEventListener("pointerenter", onEnter)
            host.removeEventListener("pointerleave", onLeave)
        }
    }, [])

    return (
        <div
            ref={hostRef}
            style={{
                minWidth: 1200,
                minHeight: 800,
                width: "100%",
                height: "100%",
                position: "relative",
                overflow: "hidden",
                background,
                ...style,
            }}
            className={className}
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    display: "block",
                }}
            />
        </div>
    )
}

const __originkitPresetProps = {
  "colors": {
    "items": [
      "#FFEE00",
      "#009DFF",
      "#7500FF"
    ]
  }
};

export default function MorphingRings(props: Record<string, unknown>) {
  return <__OriginkitBase_MorphingRings {...(__originkitPresetProps as Record<string, unknown>)} {...props} />;
}
