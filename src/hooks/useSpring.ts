"use client";

import { useState, useEffect, useRef } from "react";

interface SpringConfig {
  stiffness?: number;
  damping?: number;
  mass?: number;
}

export function useSpring(target: number, config: SpringConfig = {}): number {
  const { stiffness = 120, damping = 14, mass = 1 } = config;
  const val = useRef(target === 1 ? 0 : target);
  const vel = useRef(0);
  const [cur, setCur] = useState(target === 1 ? 0 : target);
  const raf = useRef<number | null>(null);
  const tgt = useRef(target);

  useEffect(() => {
    tgt.current = target;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.064);
      last = now;
      const dx = val.current - tgt.current;
      const acc = (-stiffness * dx - damping * vel.current) / mass;
      vel.current += acc * dt;
      val.current += vel.current * dt;
      setCur(val.current);
      if (Math.abs(vel.current) > 0.005 || Math.abs(dx) > 0.005) {
        raf.current = requestAnimationFrame(tick);
      } else {
        val.current = tgt.current;
        vel.current = 0;
        setCur(tgt.current);
      }
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [target, stiffness, damping, mass]);

  return cur;
}
