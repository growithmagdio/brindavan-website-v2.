"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

type TweenOptions = {
  duration?: number;
  delay?: number;
  easing?: (t: number) => number;
};

/**
 * Eased 0→1 progress that starts when `active` turns true. Charts use this rather
 * than the spring engine because data marks must never overshoot their value.
 * Reduced-motion visitors get the final frame immediately.
 */
export function useTween(active: boolean, { duration = 900, delay = 0, easing = easeOutExpo }: TweenOptions = {}) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const frame = useRef<number | null>(null);
  // Easing lives in a ref: an inline arrow would otherwise change identity on every
  // render, restart this effect each frame and pin progress near 0 forever.
  const easingRef = useRef(easing);
  useLayoutEffect(() => {
    easingRef.current = easing;
  });

  useEffect(() => {
    if (!active || reduced) return;

    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now + delay;
      const t = Math.min(Math.max((now - start) / duration, 0), 1);
      setProgress(easingRef.current(t));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);

    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [active, delay, duration, reduced]);

  // Reduced motion: jump straight to the final frame, derived rather than stored.
  return reduced && active ? 1 : progress;
}

/**
 * Animates from the previously displayed value to `target` whenever it changes,
 * so a refreshed number glides instead of jumping or restarting from zero.
 */
export function useAnimatedValue(target: number, active: boolean, duration = 1100) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  const fromRef = useRef(0);
  const valueRef = useRef(0);

  useEffect(() => {
    if (!active) return;

    if (reduced) {
      valueRef.current = target;
      return;
    }

    fromRef.current = valueRef.current;
    let start: number | null = null;
    let frame = 0;
    const tick = (now: number) => {
      if (start === null) start = now;
      const t = Math.min((now - start) / duration, 1);
      const next = fromRef.current + (target - fromRef.current) * easeOutExpo(t);
      valueRef.current = next;
      setValue(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, duration, reduced, target]);

  return reduced && active ? target : value;
}
