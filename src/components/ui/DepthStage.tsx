"use client";

import { useCallback, type CSSProperties, type ReactNode } from "react";
import { useViewportProgress } from "@/hooks/useViewportProgress";

interface DepthStageProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Starting tilt in degrees as the block enters from below. */
  tilt?: number;
}

/**
 * Scroll-linked 3D entrance: content rises off a tilted plane, scaling up and
 * flattening as it reaches the middle of the screen — like a set piece being
 * wheeled onto a stage. Transform only, so layout never shifts.
 */
export function DepthStage({ children, className, style, tilt = 16 }: DepthStageProps) {
  const ref = useViewportProgress<HTMLDivElement>(
    useCallback(
      (p: number, el: HTMLDivElement) => {
        // Fully settled once the block's top reaches ~40% of the viewport.
        const e = Math.min(1, p / 0.42);
        const k = 1 - (1 - e) * (1 - e) * (1 - e);
        el.style.transform = `perspective(1600px) translate3d(0, ${(1 - k) * 90}px, ${(1 - k) * -140}px) rotateX(${(1 - k) * tilt}deg)`;
        el.style.opacity = String(0.25 + k * 0.75);
      },
      [tilt],
    ),
  );

  return (
    <div ref={ref} className={className} style={{ transformOrigin: "50% 100%", willChange: "transform", ...style }}>
      {children}
    </div>
  );
}
