import type { CSSProperties } from "react";

/* Labels fade out immediately on collapse, and fade in only once the rail has opened
   far enough to hold them, so text never wraps or squeezes mid-animation. */
export function labelStyle(collapsed: boolean): CSSProperties {
  return {
    opacity: collapsed ? 0 : 1,
    transform: collapsed ? "translateX(-6px)" : "translateX(0)",
    transitionDelay: collapsed ? "0ms" : "110ms",
  };
}

export const LABEL_TRANSITION = "transition-[opacity,transform] duration-200 ease-out";

export const RAIL_ITEM =
  "focus-ring group/item relative flex h-10 w-full items-center rounded-xl px-3 font-sans text-sm font-medium transition-colors duration-200";

/** Hover/focus label for collapsed rail items. Pure CSS, so it costs nothing at rest. */
export function RailTooltip({ label, show }: { label: string; show: boolean }) {
  if (!show) return null;
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-fg px-2.5 py-1.5 font-sans text-xs font-medium text-canvas opacity-0 shadow-elev-3 transition-[opacity,transform] duration-150 group-hover/item:translate-x-0 group-hover/item:opacity-100 group-focus-visible/item:translate-x-0 group-focus-visible/item:opacity-100"
    >
      {label}
    </span>
  );
}
