import type { ReactNode } from "react";

type ChartTooltipProps = {
  visible: boolean;
  /** Anchor x in px relative to the chart container. */
  x: number;
  containerWidth: number;
  title: string;
  children: ReactNode;
};

const TOOLTIP_WIDTH = 168;

export function ChartTooltip({ visible, x, containerWidth, title, children }: ChartTooltipProps) {
  const left = Math.min(Math.max(x - TOOLTIP_WIDTH / 2, 0), Math.max(containerWidth - TOOLTIP_WIDTH, 0));

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 z-10 rounded-xl border border-line bg-surface px-3 py-2.5 shadow-elev-3 transition-[opacity,transform] duration-150 ease-out"
      style={{
        left,
        width: TOOLTIP_WIDTH,
        opacity: visible ? 1 : 0,
        transform: `translate3d(0, ${visible ? 0 : 4}px, 0)`,
      }}
    >
      <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-fg-subtle">{title}</p>
      <div className="mt-1.5 space-y-1 text-xs text-fg-muted">{children}</div>
    </div>
  );
}

export function TooltipRow({ swatchClass, label, value }: { swatchClass?: string; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2">
        {swatchClass ? <span className={`h-2 w-2 rounded-full ${swatchClass}`} /> : null}
        {label}
      </span>
      <span className="font-semibold tabular-nums text-fg">{value}</span>
    </div>
  );
}
