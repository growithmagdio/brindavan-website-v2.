"use client";

import { useMemo } from "react";
import { monotonePath } from "@/components/charts/paths";
import { useInView } from "@/hooks/useInView";
import { easeOutCubic, useTween } from "@/hooks/useTween";

type SparklineProps = {
  values: number[];
  width?: number;
  height?: number;
  label: string;
};

/** Stat-tile trend: history in the de-emphasis ink, the current period as an accent dot. */
export function Sparkline({ values, width = 96, height = 32, label }: SparklineProps) {
  const { ref, inView } = useInView<SVGSVGElement>(0.5);
  const progress = useTween(inView, { duration: 1200, delay: 200, easing: easeOutCubic });
  const max = Math.max(...values, 1);
  const pad = 4;

  const points = useMemo(
    () =>
      values.map((value, index) => ({
        x: pad + (values.length === 1 ? 0 : (index / (values.length - 1)) * (width - pad * 2)),
        y: pad + (height - pad * 2) * (1 - value / max),
      })),
    [height, max, values, width],
  );
  const path = monotonePath(points);
  const end = points[points.length - 1];

  return (
    <svg ref={ref} width={width} height={height} role="img" aria-label={label} className="overflow-visible">
      <path
        d={path}
        fill="none"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - progress}
        className="stroke-fg-subtle/60"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {end ? (
        <g style={{ opacity: progress > 0.95 ? 1 : 0, transition: "opacity 240ms ease-out" }}>
          <circle cx={end.x} cy={end.y} r={4.5} className="fill-surface" />
          <circle cx={end.x} cy={end.y} r={3} className="fill-primary" />
        </g>
      ) : null}
    </svg>
  );
}
