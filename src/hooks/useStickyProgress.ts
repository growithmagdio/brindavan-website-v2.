"use client";

import { useEffect, useRef } from "react";

/**
 * Progress (0 → 1) through a tall "pinned" section: 0 when its top reaches the
 * top of the viewport, 1 when its sticky stage is about to release. The
 * callback runs in rAF on scroll/resize; nothing re-renders.
 */
export function useStickyProgress<T extends HTMLElement>(onProgress: (progress: number) => void) {
  const ref = useRef<T>(null);
  const cb = useRef(onProgress);

  useEffect(() => {
    cb.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > window.innerHeight + 100) return;
      const span = Math.max(1, rect.height - window.innerHeight);
      cb.current(Math.min(1, Math.max(0, -rect.top / span)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return ref;
}
