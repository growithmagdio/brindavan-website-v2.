"use client";

import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChartTooltip, TooltipRow } from "@/components/charts/ChartTooltip";
import { SrTable } from "@/components/charts/SrTable";
import { formatInteger, niceScale } from "@/components/charts/format";
import { monotonePath } from "@/components/charts/paths";
import { useElementWidth } from "@/hooks/useElementWidth";
import { useInView } from "@/hooks/useInView";
import { easeOutCubic, useTween } from "@/hooks/useTween";

export type AreaDatum = {
  key: string;
  label: string;
  /** Longer label for the tooltip, e.g. "October 2026". Falls back to label. */
  longLabel?: string;
  value: number;
};

type AreaChartProps = {
  data: AreaDatum[];
  /** What one unit is, singular and plural, e.g. ["upload", "uploads"]. */
  unit: [string, string];
  ariaLabel: string;
  height?: number;
};

const MARGIN = { top: 16, right: 16, bottom: 28, left: 36 };

export function AreaChart({ data, unit, ariaLabel, height = 232 }: AreaChartProps) {
  const gradientId = useId().replace(/:/g, "");
  const { ref: widthRef, width } = useElementWidth();
  const { ref: viewRef, inView } = useInView(0.3);
  const reveal = useTween(inView, { duration: 1400, easing: easeOutCubic });
  const [active, setActive] = useState<number | null>(null);

  const innerWidth = Math.max(width - MARGIN.left - MARGIN.right, 10);
  const innerHeight = height - MARGIN.top - MARGIN.bottom;
  const { max, ticks } = useMemo(() => niceScale(Math.max(...data.map((d) => d.value), 0)), [data]);

  const points = useMemo(
    () =>
      data.map((datum, index) => ({
        x: MARGIN.left + (data.length === 1 ? innerWidth / 2 : (index / (data.length - 1)) * innerWidth),
        y: MARGIN.top + innerHeight - (datum.value / max) * innerHeight,
      })),
    [data, innerHeight, innerWidth, max],
  );

  const line = monotonePath(points);
  const baseline = MARGIN.top + innerHeight;
  const area = points.length > 0 ? `${line}L${points[points.length - 1].x},${baseline}L${points[0].x},${baseline}Z` : "";
  const labelEvery = innerWidth < 360 ? 3 : innerWidth < 560 ? 2 : 1;
  const last = data.length - 1;
  const activePoint = active !== null ? points[active] : null;

  function indexFromPointer(event: PointerEvent<SVGRectElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const relative = (event.clientX - bounds.left) / bounds.width;
    return Math.min(Math.max(Math.round(relative * last), 0), last);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      setActive((current) => Math.min(Math.max((current ?? last) + step, 0), last));
    } else if (event.key === "Home") {
      setActive(0);
    } else if (event.key === "End") {
      setActive(last);
    } else if (event.key === "Escape") {
      setActive(null);
    }
  }

  const unitLabel = (value: number) => `${formatInteger(value)} ${value === 1 ? unit[0] : unit[1]}`;

  return (
    <div ref={viewRef}>
      <div
        ref={widthRef}
        role="img"
        aria-label={`${ariaLabel}. Use arrow keys to read each month.`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((current) => current ?? last)}
        onBlur={() => setActive(null)}
        className="focus-ring relative min-w-0 rounded-lg"
      >
        <svg width={width} height={height} style={{ width: "100%" }} className="block overflow-visible">
          <defs>
            <linearGradient id={`fill-${gradientId}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" className="[stop-color:rgb(var(--series-1))]" stopOpacity={0.16} />
              <stop offset="100%" className="[stop-color:rgb(var(--series-1))]" stopOpacity={0.02} />
            </linearGradient>
            <clipPath id={`reveal-${gradientId}`}>
              <rect x={0} y={0} width={MARGIN.left + innerWidth * reveal + 8} height={height} />
            </clipPath>
          </defs>

          {ticks.map((tick) => {
            const y = MARGIN.top + innerHeight - (tick / max) * innerHeight;
            return (
              <g key={tick}>
                <line x1={MARGIN.left} x2={MARGIN.left + innerWidth} y1={y} y2={y} className={tick === 0 ? "stroke-axis" : "stroke-grid"} strokeWidth={1} shapeRendering="crispEdges" />
                <text x={MARGIN.left - 10} y={y} dy="0.32em" textAnchor="end" className="fill-fg-subtle text-[11px] tabular-nums">
                  {formatInteger(tick)}
                </text>
              </g>
            );
          })}

          {data.map((datum, index) =>
            index % labelEvery === (last % labelEvery) ? (
              <text key={datum.key} x={points[index].x} y={height - 6} textAnchor="middle" className="fill-fg-subtle text-[11px]">
                {datum.label}
              </text>
            ) : null,
          )}

          <g clipPath={`url(#reveal-${gradientId})`}>
            <path d={area} fill={`url(#fill-${gradientId})`} />
            <path d={line} fill="none" className="stroke-series-1" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {activePoint ? (
            <line x1={activePoint.x} x2={activePoint.x} y1={MARGIN.top} y2={baseline} className="stroke-line-strong" strokeWidth={1} shapeRendering="crispEdges" />
          ) : null}

          {/* Endpoint: dot with a 2px surface ring plus a direct label for the current month. */}
          {points[last] ? (
            <g style={{ opacity: reveal > 0.96 ? 1 : 0, transition: "opacity 300ms ease-out" }}>
              <circle cx={points[last].x} cy={points[last].y} r={6} className="fill-surface" />
              <circle cx={points[last].x} cy={points[last].y} r={4} className="fill-series-1" />
              {active === null ? (
                <text x={points[last].x - 10} y={points[last].y - 12} textAnchor="end" className="fill-fg text-[12px] font-semibold tabular-nums">
                  {formatInteger(data[last].value)}
                </text>
              ) : null}
            </g>
          ) : null}

          {activePoint && active !== last ? (
            <g>
              <circle cx={activePoint.x} cy={activePoint.y} r={6} className="fill-surface" />
              <circle cx={activePoint.x} cy={activePoint.y} r={4} className="fill-series-1" />
            </g>
          ) : null}

          <rect
            x={MARGIN.left}
            y={MARGIN.top}
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            onPointerMove={(event) => setActive(indexFromPointer(event))}
            onPointerLeave={() => setActive(null)}
          />
        </svg>

        {activePoint && active !== null ? (
          <ChartTooltip visible x={activePoint.x} containerWidth={width} title={data[active].longLabel || data[active].label}>
            <TooltipRow swatchClass="bg-series-1" label={unit[1][0].toUpperCase() + unit[1].slice(1)} value={formatInteger(data[active].value)} />
          </ChartTooltip>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {active !== null ? `${data[active].longLabel || data[active].label}: ${unitLabel(data[active].value)}` : ""}
      </p>
      <SrTable caption={ariaLabel} columns={["Month", unit[1]]} rows={data.map((datum) => [datum.longLabel || datum.label, unitLabel(datum.value)])} />
    </div>
  );
}
