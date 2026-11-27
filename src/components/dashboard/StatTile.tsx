"use client";

import type { ReactNode } from "react";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { Sparkline } from "@/components/charts/Sparkline";
import { formatInteger } from "@/components/charts/format";
import { Icon, type IconName } from "@/components/dashboard/icons";

type Delta = {
  value: number;
  /** e.g. "vs Sep" */
  period: string;
  /** Whether an increase is good news (uploads: yes; overdue requests: no). */
  upIsGood: boolean;
};

type StatTileProps = {
  label: string;
  /** null renders an em dash: "no data" must never be shown as a misleading 0. */
  value: number | null;
  icon: IconName;
  format?: (value: number) => string;
  suffix?: string;
  delta?: Delta;
  footnote?: ReactNode;
  trend?: number[];
  trendLabel?: string;
};

/** Stat tile contract: label · value · optional signed delta vs a named period · optional 12-pt trend. */
export function StatTile({ label, value, icon, format = formatInteger, suffix, delta, footnote, trend, trendLabel }: StatTileProps) {
  const deltaTone =
    !delta || delta.value === 0
      ? "text-fg-subtle bg-surface-3"
      : (delta.value > 0) === delta.upIsGood
        ? "text-success bg-success-soft"
        : "text-danger bg-danger-soft";

  return (
    <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-elev-1 transition-[box-shadow,border-color,transform] duration-300 ease-out-expo hover:-translate-y-0.5 hover:border-line-strong hover:shadow-elev-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-sans text-sm font-medium text-fg-muted">{label}</p>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary transition-transform duration-300 ease-out-expo group-hover:scale-110">
          <Icon name={icon} size={16} />
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-sans text-[2rem] font-semibold leading-none tracking-[-0.03em] text-fg">
            {value === null ? (
              <span aria-label="No data yet">—</span>
            ) : (
              <>
                <AnimatedNumber value={value} format={format} />
                {suffix ? <span className="ml-1 text-base font-medium tracking-normal text-fg-subtle">{suffix}</span> : null}
              </>
            )}
          </p>
          <div className="mt-2.5 flex min-h-[1.25rem] flex-wrap items-center gap-2">
            {delta ? (
              <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-sans text-2xs font-semibold ${deltaTone}`}>
                {delta.value !== 0 ? <Icon name={delta.value > 0 ? "arrowUp" : "arrowDown"} size={11} strokeWidth={2.5} /> : null}
                {delta.value > 0 ? "+" : ""}
                {formatInteger(delta.value)}
                <span className="sr-only"> {delta.period}</span>
              </span>
            ) : null}
            {delta ? <span className="font-sans text-xs text-fg-subtle">{delta.period}</span> : null}
            {footnote ? <span className="font-sans text-xs text-fg-subtle">{footnote}</span> : null}
          </div>
        </div>
        {trend && trend.length > 1 ? <Sparkline values={trend} label={trendLabel || `${label} trend`} /> : null}
      </div>
    </div>
  );
}
