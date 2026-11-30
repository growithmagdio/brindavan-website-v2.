"use client";

import { useState, useEffect, type ReactNode, type CSSProperties } from "react";
import { useScrollTrigger } from "@/hooks/useScrollTrigger";
import { useSpring } from "@/hooks/useSpring";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  dir?: "up" | "left" | "right" | "scale" | "flip";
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
  // Every entrance carries a little depth: content tips up off a 3D plane.
  const q = 1 - p;
  const tf =
    dir === "up"
      ? `perspective(1200px) translate3d(0, ${q * d}px, ${q * -60}px) rotateX(${q * 16}deg)`
      : dir === "left"
        ? `perspective(1200px) translate3d(${q * -d}px, 0, 0) rotateY(${q * 18}deg)`
        : dir === "right"
          ? `perspective(1200px) translate3d(${q * d}px, 0, 0) rotateY(${q * -18}deg)`
          : dir === "flip"
            ? `perspective(1200px) translate3d(0, ${q * 40}px, ${q * -160}px) rotateY(${q * -38}deg) rotateX(${q * 10}deg)`
            : `perspective(1200px) translate3d(0, 0, ${q * -220}px) scale(${0.9 + p * 0.1})`;

  return (
    <div
      ref={ref}
      style={{
        opacity: Math.max(0, Math.min(1, p * 1.4)),
        transform: tf,
        transformOrigin: dir === "flip" ? "0% 50%" : "50% 100%",
        willChange: p < 1 ? "transform, opacity" : "auto",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
