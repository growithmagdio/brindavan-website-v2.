"use client";

import { useInView } from "@/hooks/useInView";
import { easeOutCubic, useTween } from "@/hooks/useTween";
import { formatInteger } from "@/components/charts/format";

export type BarListItem = { key: string; label: string; value: number };

type BarListProps = {
  items: BarListItem[];
  ariaLabel: string;
  /** Appended to the screen-reader value, e.g. "documents". */
  unit: string;
};

/**
 * Ranked horizontal bars in a single hue (one series → slot 1). Better than a donut
 * here: six categories with close values are compared by length, not angle.
 */
export function BarList({ items, ariaLabel, unit }: BarListProps) {
  const { ref, inView } = useInView<HTMLUListElement>(0.3);
  const progress = useTween(inView, { duration: 1000, easing: easeOutCubic });
  const max = Math.max(...items.map((item) => item.value), 1);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <ul ref={ref} aria-label={ariaLabel} className="space-y-3.5">
      {items.map((item, index) => {
        const local = Math.min(Math.max((progress - index * 0.06) / 0.7, 0), 1);
        const share = total > 0 ? Math.round((item.value / total) * 100) : 0;
        return (
          <li key={item.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5">
            <span className="truncate text-sm text-fg-muted">{item.label}</span>
            <span className="text-sm font-semibold tabular-nums text-fg">
              {formatInteger(item.value)}
              <span className="ml-1.5 text-xs font-medium text-fg-subtle">{share}%</span>
              <span className="sr-only"> {unit}</span>
            </span>
            <span className="col-span-2 block h-2 overflow-hidden rounded-full bg-primary-soft">
              <span
                className="block h-full rounded-full bg-series-1"
                style={{ width: `${(item.value / max) * 100 * local}%`, minWidth: item.value > 0 && local > 0 ? 4 : 0 }}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
