"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Maximum tilt in degrees. */
  max?: number;
  /** Show a soft light sheen that follows the pointer. */
  sheen?: boolean;
}

/**
 * Gives a card a subtle 3D tilt toward the pointer, like a physical object on
 * a showroom plinth. Purely presentational: no layout or content changes, and
 * it stays perfectly still for touch users and reduced-motion visitors.
 */
export function TiltCard({ children, className, style, max = 6, sheen = true }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.transform = `perspective(1100px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateZ(0)`;
    if (glare.current) {
      glare.current.style.opacity = "1";
      glare.current.style.background = `radial-gradient(520px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.10), transparent 45%)`;
    }
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
    if (glare.current) glare.current.style.opacity = "0";
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={className}
      style={{
        position: "relative",
        height: "100%",
        transformStyle: "preserve-3d",
        transition: "transform 0.6s cubic-bezier(0.28,0.11,0.32,1)",
        ...style,
      }}
    >
      {children}
      {sheen && (
        <div
          ref={glare}
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            pointerEvents: "none",
            opacity: 0,
            transition: "opacity 0.4s ease",
          }}
        />
      )}
    </div>
  );
}
