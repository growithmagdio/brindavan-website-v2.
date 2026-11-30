"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface DiscCascadeProps {
  /** 0 → 1 as the hero scrolls away: the cascade fans out and turns faster. */
  progressRef?: React.RefObject<number>;
  className?: string;
}

const COUNT = 9;
// Logo palette along the column: deep violet at the top → orchid at the bottom.
const TOP = new THREE.Color("#5f3fb0");
const MID = new THREE.Color("#8a58d0");
const BOTTOM = new THREE.Color("#c855c8");

/**
 * Hero centrepiece (after Jeton's rotating discs): a diagonal column of large
 * tinted-glass discs that keep flipping end over end, each a beat behind the
 * last, so the whole stack ripples like a cascade. Iridescent faces refract the
 * lilac backdrop and polished rims flare as they turn edge-on.
 */
export function DiscCascade({ progressRef, className }: DiscCascadeProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // The poster image behind the canvas stays as the hero visual.
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.setClearColor(0x000000, 0);
    Object.assign(renderer.domElement.style, { width: "100%", height: "100%", display: "block" });
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const backdrop = (() => {
      const c = document.createElement("canvas");
      c.width = 32;
      c.height = 512;
      const ctx = c.getContext("2d")!;
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#c9b0f1");
      g.addColorStop(0.5, "#d2a6e8");
      g.addColorStop(1, "#e8b0de");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 32, 512);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    scene.background = backdrop;

    // Soft diagonal sheen band baked into each glass face, so the highlight
    // sweeps across the disc as it turns (reads as polished glass).
    const sheenMap = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const ctx = c.getContext("2d")!;
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, "rgba(255,255,255,0.55)");
      g.addColorStop(0.22, "rgba(255,255,255,0.08)");
      g.addColorStop(0.42, "rgba(255,255,255,0)");
      g.addColorStop(0.62, "rgba(255,255,255,0.0)");
      g.addColorStop(0.78, "rgba(255,255,255,0.32)");
      g.addColorStop(0.86, "rgba(255,255,255,0.05)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();

    // Reflections: a soft lilac studio panorama (Higgsfield-rendered) when it
    // loads; a procedural studio room until then.
    const pmrem = new THREE.PMREMGenerator(renderer);
    let env = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    scene.environment = env;
    // Face the panorama's softboxes toward the camera so the glass reflects them.
    scene.environmentRotation.set(0.25, Math.PI, 0);
    new THREE.TextureLoader().load("/media/studio-env.webp", (tex) => {
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      const next = pmrem.fromEquirectangular(tex).texture;
      tex.dispose();
      env.dispose();
      env = next;
      scene.environment = env;
    });

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    camera.position.set(0, 0, 26);

    // Soft studio light: a warm-pink key from the upper left, violet fill from below.
    const key = new THREE.DirectionalLight(0xfff0fa, 2.4);
    key.position.set(-10, 14, 12);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xc59bff, 0.7);
    fill.position.set(12, -10, 4);
    scene.add(fill);
    scene.add(new THREE.HemisphereLight(0xf3e6ff, 0x6b3fa8, 0.45));

    // Thin disc with a rounded pearl rim: cylinder side = rim, caps = satin face.
    const geometry = new THREE.CylinderGeometry(2.7, 2.7, 0.2, 128, 1, false);
    // Polished glass edge that flares white as each disc turns edge-on.
    const rim = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0xfbe6ff,
      emissiveIntensity: 0.45,
      roughness: 0.05,
      metalness: 0,
      transmission: 0.6,
      thickness: 0.4,
      ior: 1.5,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.6,
    });

    const column = new THREE.Group();
    scene.add(column);

    const discs: { mesh: THREE.Mesh; face: THREE.MeshPhysicalMaterial; offset: number }[] = [];
    for (let i = 0; i < COUNT; i++) {
      const t = i / (COUNT - 1);
      const color = t < 0.5 ? TOP.clone().lerp(MID, t * 2) : MID.clone().lerp(BOTTOM, (t - 0.5) * 2);
      // Tinted glass: transmissive, iridescent, with a violet→orchid body colour.
      const face = new THREE.MeshPhysicalMaterial({
        color: color.clone().lerp(new THREE.Color("#ffffff"), 0.25),
        roughness: 0.04,
        metalness: 0,
        transmission: 0.94,
        thickness: 1.1,
        ior: 1.5,
        attenuationColor: color,
        attenuationDistance: 1.8,
        emissive: new THREE.Color("#ffffff"),
        emissiveMap: sheenMap,
        emissiveIntensity: 0.55,
        iridescence: 0.7,
        iridescenceIOR: 1.3,
        iridescenceThicknessRange: [180, 520],
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        specularIntensity: 1,
        envMapIntensity: 2.2,
      });
      const mesh = new THREE.Mesh(geometry, [rim, face, face]);
      column.add(mesh);
      discs.push({ mesh, face, offset: i });
    }

    // The column runs diagonally from top-right (near) to bottom-left (far).
    column.rotation.z = -0.6;
    column.rotation.y = -0.28;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reducedMotion) window.addEventListener("pointermove", onPointer, { passive: true });

    let aspect = 1;
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(mount);

    const clock = new THREE.Clock();
    let frame = 0;
    let spread = 0;

    const render = () => {
      const time = reducedMotion ? 2.2 : clock.getElapsedTime();
      const target = progressRef?.current ?? 0;
      spread += (target - spread) * 0.08;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      const wide = aspect > 1.1;
      const gap = 2.35 + spread * 1.1;
      const half = ((COUNT - 1) * gap) / 2;
      discs.forEach(({ mesh, offset }) => {
        // Each disc flips continuously around its own horizontal diameter,
        // a fixed beat behind the one above — the cascading wave.
        const phase = time * (0.5 + spread * 0.5) - offset * 0.38;
        mesh.position.set(Math.sin(offset * 0.7) * 0.25, half - offset * gap, Math.sin(phase * 0.5) * 0.4);
        mesh.rotation.set(0.9 + phase, 0, 0.5 + Math.sin(phase * 0.5 + offset) * 0.06);
      });

      // Placement: right-hand side on wide screens, centred and further back on phones.
      column.position.set(wide ? 6.6 : 1.2, wide ? 1.4 : 3.6, 0);
      column.scale.setScalar(wide ? 1 : 0.7);
      column.rotation.x = pointer.y * 0.08;
      column.rotation.y = -0.28 + pointer.x * 0.12;
      camera.position.z = wide ? 30 : 38;

      renderer.render(scene, camera);
    };

    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (visible) render();
    };
    if (reducedMotion) render();
    else loop();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      backdrop.dispose();
      sheenMap.dispose();
      rim.dispose();
      discs.forEach((d) => d.face.dispose());
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progressRef]);

  return <div ref={mountRef} aria-hidden className={className} />;
}
