"use client";

import type { ReactNode } from "react";
import { useInView } from "@/hooks/useInView";
import { easeOutCubic, useTween } from "@/hooks/useTween";
import { formatInteger } from "@/components/charts/format";

export type StatusSegment = {
  key: string;
  label: string;
  value: number;
  /** Status colours are reserved for state and always ship with an icon + label. */
  tone: "good" | "neutral" | "critical";
  icon: ReactNode;
};

const TONE_FILL: Record<StatusSegment["tone"], string> = {
  good: "bg-status-good",
  neutral: "bg-series-1",
  critical: "bg-status-critical",
};

type StatusBarProps = {
  segments: StatusSegment[];
  ariaLabel: string;
};

/** Part-to-whole bar for request states, with a 2px surface gap between segments. */
export function StatusBar({ segments, ariaLabel }: StatusBarProps) {
  const { ref, inView } = useInView(0.3);
  const progress = useTween(inView, { duration: 1100, easing: easeOutCubic });
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const visible = segments.filter((segment) => segment.value > 0);

  return (
    <div ref={ref}>
      <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-surface-3" role="img" aria-label={`${ariaLabel}: ${segments.map((s) => `${s.label} ${s.value}`).join(", ")}`}>
        {total > 0
          ? visible.map((segment) => (
              <span
                key={segment.key}
                className={`h-full first:rounded-l-full last:rounded-r-full ${TONE_FILL[segment.tone]}`}
                style={{ width: `${(segment.value / total) * 100 * progress}%` }}
              />
            ))
          : null}
      </div>

      <ul className="mt-5 grid gap-3">
        {segments.map((segment) => (
          <li key={segment.key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5 text-sm text-fg-muted">
              <span className={`grid h-6 w-6 place-items-center rounded-md ${segment.tone === "good" ? "bg-success-soft text-success" : segment.tone === "critical" ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary"}`}>
                {segment.icon}
              </span>
              {segment.label}
            </span>
            <span className="text-sm font-semibold tabular-nums text-fg">{formatInteger(segment.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
