"use client";

import { useEffect, useRef, type CSSProperties, type ElementType } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface ScrubSegment {
  text: string;
  /** Render this segment as the brand emphasis (gradient) once lit. */
  emphasis?: boolean;
}

interface ScrubWordsProps {
  segments: ScrubSegment[];
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  /** Opacity of words that have not been reached yet. */
  dim?: number;
}

/**
 * Apple-style scroll-scrubbed statement: words light up one by one as the
 * heading travels up the viewport. Text is fully present in the HTML; only
 * opacity changes, and reduced-motion visitors see it fully lit.
 */
export function ScrubWords({ segments, as: Tag = "p", className, style, dim = 0.16 }: ScrubWordsProps) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"));
    if (reducedMotion) {
      words.forEach((w) => (w.style.opacity = "1"));
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the block's top reaches 85% of the viewport, 1 when its bottom passes 45%.
      const start = vh * 0.85;
      const end = vh * 0.45;
      const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height)));
      const lit = p * words.length;
      words.forEach((w, i) => {
        const o = Math.min(1, Math.max(0, lit - i));
        w.style.opacity = String(dim + (1 - dim) * o);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion, dim]);

  return (
    <Tag ref={ref} className={className} style={style}>
      {segments.map((segment, si) => {
        const words = segment.text.split(" ").filter(Boolean);
        const Wrap = segment.emphasis ? "em" : "span";
        return (
          <Wrap key={si} className={segment.emphasis ? "font-serif not-italic" : undefined}>
            {words.map((word, wi) => (
              <span
                key={wi}
                data-w
                className={segment.emphasis ? "text-gradient-brand" : undefined}
                style={{ opacity: dim, transition: "opacity 0.25s linear" }}
              >
                {word}
                {wi < words.length - 1 || si < segments.length - 1 ? " " : ""}
              </span>
            ))}
          </Wrap>
        );
      })}
    </Tag>
  );
}
