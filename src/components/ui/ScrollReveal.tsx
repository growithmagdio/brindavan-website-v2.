"use client";

import { useState, useEffect, type ReactNode, type CSSProperties } from "react";
import { useScrollTrigger } from "@/hooks/useScrollTrigger";
import { useSpring } from "@/hooks/useSpring";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  dir?: "up" | "left" | "right" | "scale";
  stiff?: number;
  damp?: number;
  style?: CSSProperties;
}

export function ScrollReveal({
  children,
  delay = 0,
  dir = "up",
  stiff = 90,
  damp = 11,
  style = {},
}: ScrollRevealProps) {
  const { ref, triggered } = useScrollTrigger();
  const [go, setGo] = useState(false);

  useEffect(() => {
    if (triggered) {
      const t = setTimeout(() => setGo(true), delay * 1000);
      return () => clearTimeout(t);
    }
  }, [triggered, delay]);

  const reducedMotion = useReducedMotion();
  const spring = useSpring(go ? 1 : 0, { stiffness: stiff, damping: damp });
  // Reduced-motion visitors get the content in place, with no slide or scale.
  const p = reducedMotion ? 1 : spring;
  const d = 65;
  const tf =
    dir === "up"
      ? `translateY(${(1 - p) * d}px)`
      : dir === "left"
        ? `translateX(${(1 - p) * -d}px)`
        : dir === "right"
          ? `translateX(${(1 - p) * d}px)`
          : `scale(${0.88 + p * 0.12})`;

  return (
    <div
      ref={ref}
      style={{
        opacity: Math.max(0, Math.min(1, p * 1.4)),
        transform: tf,
        willChange: p < 1 ? "transform, opacity" : "auto",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
