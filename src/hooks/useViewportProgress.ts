"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `onProgress` with how far an element has travelled through the
 * viewport: 0 as its top edge enters from the bottom, 1 as its bottom edge
 * leaves through the top. Runs in rAF, never re-renders, and reports a fixed
 * 0.5 ("settled") for reduced-motion visitors.
 */
export function useViewportProgress<T extends HTMLElement>(onProgress: (progress: number, el: T) => void) {
  const ref = useRef<T>(null);
  const callbackRef = useRef(onProgress);

  useEffect(() => {
    callbackRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      callbackRef.current(0.5, el);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      callbackRef.current(p, el);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return ref;
}
