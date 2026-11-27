"use client";

import { useInView } from "@/hooks/useInView";
import { useAnimatedValue } from "@/hooks/useTween";
import { formatInteger } from "@/components/charts/format";

type AnimatedNumberProps = {
  value: number;
  format?: (value: number) => string;
  className?: string;
  duration?: number;
};

/**
 * Counts up when scrolled into view and glides between values on refresh.
 * Assistive tech reads the final value only, never the intermediate frames.
 */
export function AnimatedNumber({ value, format = formatInteger, className, duration }: AnimatedNumberProps) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  const current = useAnimatedValue(value, inView, duration);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden>{format(current)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
