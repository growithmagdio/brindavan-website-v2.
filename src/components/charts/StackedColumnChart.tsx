"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { ChartTooltip, TooltipRow } from "@/components/charts/ChartTooltip";
import { SrTable } from "@/components/charts/SrTable";
import { formatInteger, niceScale } from "@/components/charts/format";
import { topRoundedRect } from "@/components/charts/paths";
import { useElementWidth } from "@/hooks/useElementWidth";
import { useInView } from "@/hooks/useInView";
import { easeOutCubic, useTween } from "@/hooks/useTween";

/** Fixed categorical order — colour follows the series, never its rank. Max three (validated set). */
const SERIES_CLASSES = [
  { fill: "fill-series-1", swatch: "bg-series-1" },
  { fill: "fill-series-2", swatch: "bg-series-2" },
  { fill: "fill-series-3", swatch: "bg-series-3" },
] as const;

export type StackedSeries<K extends string> = { key: K; label: string };

export type StackedDatum<K extends string> = {
  key: string;
  label: string;
  longLabel?: string;
  values: Record<K, number>;
};

type StackedColumnChartProps<K extends string> = {
  series: StackedSeries<K>[];
  data: StackedDatum<K>[];
  ariaLabel: string;
  height?: number;
  /** Show an x label every N columns, counted back from the latest. */
  labelEvery?: number;
};

const MARGIN = { top: 12, right: 8, bottom: 28, left: 32 };
const GAP = 2; // surface gap between stacked segments

export function StackedColumnChart<K extends string>({ series, data, ariaLabel, height = 232, labelEvery = 7 }: StackedColumnChartProps<K>) {
  const { ref: widthRef, width } = useElementWidth();
  const { ref: viewRef, inView } = useInView(0.3);
  const progress = useTween(inView, { duration: 1100, easing: easeOutCubic });
  const [active, setActive] = useState<number | null>(null);

  const innerWidth = Math.max(width - MARGIN.left - MARGIN.right, 10);
  const innerHeight = height - MARGIN.top - MARGIN.bottom;
  const totals = useMemo(() => data.map((datum) => series.reduce((sum, s) => sum + datum.values[s.key], 0)), [data, series]);
  const { max, ticks } = useMemo(() => niceScale(Math.max(...totals, 0)), [totals]);
  const band = innerWidth / Math.max(data.length, 1);
  const barWidth = Math.min(24, Math.max(band * 0.62, 3));
  const last = data.length - 1;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      setActive((current) => Math.min(Math.max((current ?? last) + step, 0), last));
    } else if (event.key === "Escape") {
      setActive(null);
    }
  }

  return (
    <div ref={viewRef}>
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2" aria-label="Legend">
        {series.map((s, index) => (
          <li key={s.key} className="flex items-center gap-2 text-xs font-medium text-fg-muted">
            <span className={`h-2.5 w-2.5 rounded-[3px] ${SERIES_CLASSES[index].swatch}`} />
            {s.label}
          </li>
        ))}
      </ul>

      <div
        ref={widthRef}
        role="img"
        aria-label={`${ariaLabel}. Use arrow keys to read each day.`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((current) => current ?? last)}
        onBlur={() => setActive(null)}
        className="focus-ring relative min-w-0 rounded-lg"
      >
        <svg width={width} height={height} style={{ width: "100%" }} className="block">
          {ticks.map((tick) => {
            const y = MARGIN.top + innerHeight - (tick / max) * innerHeight;
            return (
              <g key={tick}>
                <line x1={MARGIN.left} x2={MARGIN.left + innerWidth} y1={y} y2={y} className={tick === 0 ? "stroke-axis" : "stroke-grid"} strokeWidth={1} shapeRendering="crispEdges" />
                <text x={MARGIN.left - 8} y={y} dy="0.32em" textAnchor="end" className="fill-fg-subtle text-[11px] tabular-nums">
                  {formatInteger(tick)}
                </text>
              </g>
            );
          })}

          {data.map((datum, index) => {
            // Stagger left→right: each column starts a little later and finishes by progress = 1.
            const local = Math.min(Math.max((progress - (index / data.length) * 0.35) / 0.65, 0), 1);
            const x = MARGIN.left + index * band + (band - barWidth) / 2;
            const dimmed = active !== null && active !== index;
            const visible = series.filter((s) => datum.values[s.key] > 0);
            let cursor = MARGIN.top + innerHeight;

            return (
              <g key={datum.key} style={{ opacity: dimmed ? 0.35 : 1, transition: "opacity 160ms ease-out" }}>
                {series.map((s, seriesIndex) => {
                  const value = datum.values[s.key];
                  if (value <= 0) return null;
                  const isTop = visible[visible.length - 1]?.key === s.key;
                  const segment = (value / max) * innerHeight * local;
                  const gap = isTop ? 0 : GAP;
                  const h = Math.max(segment - gap, 0);
                  cursor -= segment;
                  const y = cursor + gap;
                  return isTop ? (
                    <path key={s.key} d={topRoundedRect(x, y, barWidth, h)} className={SERIES_CLASSES[seriesIndex].fill} />
                  ) : (
                    <rect key={s.key} x={x} y={y} width={barWidth} height={h} className={SERIES_CLASSES[seriesIndex].fill} />
                  );
                })}
                {/* Hit target spans the whole band, far larger than the mark. */}
                <rect
                  x={MARGIN.left + index * band}
                  y={MARGIN.top}
                  width={band}
                  height={innerHeight}
                  fill="transparent"
                  onPointerEnter={() => setActive(index)}
                  onPointerLeave={() => setActive(null)}
                />
              </g>
            );
          })}

          {data.map((datum, index) =>
            (last - index) % labelEvery === 0 ? (
              <text key={datum.key} x={MARGIN.left + index * band + band / 2} y={height - 6} textAnchor="middle" className="fill-fg-subtle text-[11px]">
                {datum.label}
              </text>
            ) : null,
          )}
        </svg>

        {active !== null ? (
          <ChartTooltip visible x={MARGIN.left + active * band + band / 2} containerWidth={width} title={data[active].longLabel || data[active].label}>
            {series.map((s, index) => (
              <TooltipRow key={s.key} swatchClass={SERIES_CLASSES[index].swatch} label={s.label} value={formatInteger(data[active].values[s.key])} />
            ))}
            <div className="mt-1 border-t border-line pt-1">
              <TooltipRow label="Total" value={formatInteger(totals[active])} />
            </div>
          </ChartTooltip>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {active !== null
          ? `${data[active].longLabel || data[active].label}: ${series.map((s) => `${s.label} ${data[active].values[s.key]}`).join(", ")}`
          : ""}
      </p>
      <SrTable
        caption={ariaLabel}
        columns={["Day", ...series.map((s) => s.label), "Total"]}
        rows={data.map((datum, index) => [datum.longLabel || datum.label, ...series.map((s) => datum.values[s.key]), totals[index]])}
      />
    </div>
  );
}
