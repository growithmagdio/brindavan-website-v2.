"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type ConstructShape = "brain" | "grid" | "ledger" | "bars";

interface ParticleConstructProps {
  /** Shapes to morph through; progress 0 → 1 walks from the first to the last. */
  shapes: ConstructShape[];
  /** Morph progress (0–1). Omit for a single, idle shape. */
  morphRef?: React.RefObject<number>;
  /** 0–1: particles drift apart and fade (used as the hero scrolls away). */
  disperseRef?: React.RefObject<number>;
  /** Particles shy away from the cursor. */
  interactive?: boolean;
  /** Overall scale of the construct. */
  scale?: number;
  /** "orbit" turns continuously; "sway" rocks gently so each shape reads face-on. */
  motion?: "orbit" | "sway";
  className?: string;
}

const INK = new THREE.Color("#360802");
const SIGNAL = new THREE.Color("#f73b20");
const TINT = new THREE.Color("#f84d35");
const ASH = new THREE.Color("#c9b8b5");

// Deterministic PRNG so every visitor sees the same construct.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Random point on the surface of an axis-aligned box (area-weighted). */
function onBox(r: () => number, w: number, h: number, d: number, out: number[]) {
  const ax = w * h;
  const ay = w * d;
  const az = h * d;
  const t = r() * (ax + ay + az);
  const u = r() - 0.5;
  const v = r() - 0.5;
  const side = r() < 0.5 ? -0.5 : 0.5;
  if (t < ax) out.push(u * w, v * h, side * d);
  else if (t < ax + ay) out.push(u * w, side * h, v * d);
  else out.push(side * w, u * h, v * d);
}

function buildShape(shape: ConstructShape, n: number): Float32Array {
  const r = rng(shape.length * 7919 + n);
  const pts: number[] = [];
  const out = new Float32Array(n * 3);

  if (shape === "brain") {
    // Two folded lobes with a central groove — an organic "collective intelligence" construct.
    for (let i = 0; i < n; i++) {
      const u = r() * Math.PI * 2;
      const v = Math.acos(2 * r() - 1);
      let x = Math.sin(v) * Math.cos(u);
      let y = Math.cos(v);
      let z = Math.sin(v) * Math.sin(u);
      let rad = 1 + 0.085 * Math.sin(9 * x + 3 * y) * Math.cos(8 * z) + 0.05 * Math.sin(15 * y + 5 * z + 2 * x);
      rad *= 1 - 0.2 * Math.exp(-x * x * 55);
      if (r() < 0.16) rad *= Math.cbrt(r()) * 0.92;
      x *= rad * 1.28;
      y *= rad * 0.98;
      z *= rad * 1.08;
      pts.push(x * 1.75, y * 1.75 + 0.05, z * 1.75);
    }
  } else if (shape === "grid") {
    // 4 × 3 grid of cubes — everything organised into its place.
    const size = 0.7;
    const gap = 0.32;
    for (let i = 0; i < n; i++) {
      const cell = Math.floor(r() * 12);
      const cx = (cell % 4) - 1.5;
      const cy = Math.floor(cell / 4) - 1;
      const local: number[] = [];
      onBox(r, size, size, size, local);
      pts.push(local[0] + cx * (size + gap), local[1] - cy * (size + gap), local[2]);
    }
  } else if (shape === "ledger") {
    // A twisting stack of ledger sheets.
    const sheets = 9;
    for (let i = 0; i < n; i++) {
      const k = Math.floor(r() * sheets);
      const local: number[] = [];
      onBox(r, 3, 0.06, 2.05, local);
      const a = (k - (sheets - 1) / 2) * 0.16;
      const x = local[0] * Math.cos(a) - local[2] * Math.sin(a);
      const z = local[0] * Math.sin(a) + local[2] * Math.cos(a);
      pts.push(x, local[1] + (k - (sheets - 1) / 2) * 0.32, z);
    }
  } else {
    // Rising bar chart with a trend arc — clean reporting.
    const heights = [0.9, 1.35, 1.15, 1.95, 2.45, 3.1];
    const w = 0.46;
    for (let i = 0; i < n; i++) {
      if (r() < 0.12) {
        const t = r();
        const x = (t - 0.5) * 3.8;
        pts.push(x, -1.25 + 0.4 + Math.pow(t, 1.7) * 3.15 + 0.35, (r() - 0.5) * 0.08);
        continue;
      }
      const b = Math.floor(r() * heights.length);
      const h = heights[b];
      const local: number[] = [];
      onBox(r, w, h, w, local);
      pts.push(local[0] + (b - 2.5) * 0.68, local[1] + h / 2 - 1.45, local[2]);
    }
  }

  for (let i = 0; i < n * 3; i++) out[i] = pts[i];
  return out;
}

const vertexShader = /* glsl */ `
  attribute float aRand;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uDisperse;
  uniform float uMouseStrength;
  uniform vec3 uMouse;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    vec3 dir = normalize(p + vec3(0.0001));
    p += dir * sin(uTime * 0.9 + aRand * 6.2831 + p.y * 2.2) * 0.028;
    p += dir * uDisperse * (1.2 + aRand * 5.0);
    p.y += uDisperse * (aRand - 0.5) * 2.0;

    vec4 world = modelMatrix * vec4(p, 1.0);
    vec3 d = world.xyz - uMouse;
    float dist = length(d);
    world.xyz += normalize(d + vec3(0.0001)) * uMouseStrength * smoothstep(1.5, 0.0, dist) * 0.75;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aRand * 0.9) * uPixelRatio * (9.0 / -mv.z);
    vColor = aColor;
    vAlpha = (0.5 + aRand * 0.5) * (1.0 - uDisperse * 0.85);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.18, d) * vAlpha);
  }
`;

/**
 * A warm particle construct on the white canvas: thousands of ink and
 * signal-orange points that form an organic shape, breathe, part around the
 * cursor and morph between shapes as the visitor scrolls.
 */
export function ParticleConstruct({
  shapes,
  morphRef,
  disperseRef,
  interactive = true,
  scale = 1,
  motion = "orbit",
  className,
}: ParticleConstructProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pixelRatio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0xffffff, 0);
    Object.assign(renderer.domElement.style, { width: "100%", height: "100%", display: "block" });
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 10.5);

    const count = window.innerWidth < 768 ? 6500 : 13000;
    const targets = shapes.map((s) => buildShape(s, count));
    const positions = new Float32Array(targets[0]);
    const rand = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const r = rng(42);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      rand[i] = r();
      const pick = r();
      if (pick < 0.5) c.copy(INK);
      else if (pick < 0.78) c.copy(SIGNAL);
      else if (pick < 0.9) c.copy(TINT);
      else c.copy(ASH);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    const uniforms = {
      uTime: { value: 0 },
      uSize: { value: window.innerWidth < 768 ? 3.2 : 3.6 },
      uPixelRatio: { value: pixelRatio },
      uDisperse: { value: 0 },
      uMouse: { value: new THREE.Vector3(99, 99, 99) },
      uMouseStrength: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false });
    const points = new THREE.Points(geometry, material);
    points.scale.setScalar(scale);
    scene.add(points);

    // Pointer → world position on the z=0 plane.
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const ndc = new THREE.Vector2();
    const hit = new THREE.Vector3();
    let pointerInside = false;
    let tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      pointerInside = Math.abs(ndc.x) <= 1.1 && Math.abs(ndc.y) <= 1.1;
      tilt = { ...tilt, tx: ndc.x, ty: ndc.y };
    };
    if (interactive && !reducedMotion) window.addEventListener("pointermove", onPointer, { passive: true });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 0.8 ? 13.5 : 10.5;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(mount);

    let lastMorph = -1;
    let morph = 0;
    let strength = 0;
    const clock = new THREE.Clock();
    let frame = 0;

    const applyMorph = (m: number) => {
      const max = targets.length - 1;
      const f = Math.min(max, Math.max(0, m * max));
      const i = Math.min(max - 1, Math.floor(f));
      const t = max === 0 ? 0 : f - i;
      const a = targets[i];
      const b = targets[Math.min(max, i + 1)];
      const swirl = Math.sin(Math.PI * t) * 1.2;
      for (let k = 0; k < count; k++) {
        // Staggered per-particle timing so the morph flows rather than snaps.
        const local = Math.min(1, Math.max(0, t * 1.6 - rand[k] * 0.6));
        const e = local * local * (3 - 2 * local);
        const j = k * 3;
        let x = a[j] + (b[j] - a[j]) * e;
        const y = a[j + 1] + (b[j + 1] - a[j + 1]) * e;
        let z = a[j + 2] + (b[j + 2] - a[j + 2]) * e;
        const ang = swirl * Math.sin(Math.PI * e) * (0.4 + rand[k]);
        const cs = Math.cos(ang);
        const sn = Math.sin(ang);
        const nx = x * cs - z * sn;
        z = x * sn + z * cs;
        x = nx;
        positions[j] = x;
        positions[j + 1] = y;
        positions[j + 2] = z;
      }
      geometry.attributes.position.needsUpdate = true;
    };

    const render = () => {
      const time = reducedMotion ? 1.5 : clock.getElapsedTime();
      uniforms.uTime.value = time;

      if (targets.length > 1) {
        const target = morphRef?.current ?? 0;
        morph += (target - morph) * (reducedMotion ? 1 : 0.08);
        if (Math.abs(morph - lastMorph) > 0.0004) {
          applyMorph(morph);
          lastMorph = morph;
        }
      }

      const disperse = disperseRef?.current ?? 0;
      uniforms.uDisperse.value += (disperse - uniforms.uDisperse.value) * 0.1;

      tilt.x += (tilt.tx - tilt.x) * 0.05;
      tilt.y += (tilt.ty - tilt.y) * 0.05;
      const base = reducedMotion ? 0.4 : motion === "sway" ? -0.35 + Math.sin(time * 0.35) * 0.4 : time * 0.12;
      points.rotation.y = base + tilt.x * 0.35;
      points.rotation.x = -tilt.y * 0.18 + 0.08;

      if (interactive) {
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(plane, hit)) uniforms.uMouse.value.copy(hit);
        strength += ((pointerInside ? 1 : 0) - strength) * 0.08;
        uniforms.uMouseStrength.value = strength;
      }

      renderer.render(scene, camera);
    };

    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (visible) render();
    };
    if (reducedMotion) {
      render();
      const onScroll = () => requestAnimationFrame(render);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", onScroll);
        ro.disconnect();
        io.disconnect();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }
    loop();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Shapes are a static list per mount; morph/disperse are read from refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={mountRef} aria-hidden className={className} />;
}
