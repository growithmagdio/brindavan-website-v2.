"use client";

import { useCallback, useRef } from "react";
import { useViewportProgress } from "@/hooks/useViewportProgress";
import { SERVICE_DETAILS } from "@/data/services";

const TITLES = SERVICE_DETAILS.map((s) => s.title);

function Row({ reverse = false, rowRef }: { reverse?: boolean; rowRef: React.RefObject<HTMLDivElement | null> }) {
  const items = reverse ? [...TITLES].reverse() : TITLES;
  return (
    <div ref={rowRef} className="flex w-max will-change-transform">
      {[0, 1].map((copy) => (
        <div key={copy} className="flex shrink-0 items-center">
          {items.map((title) => (
            <span key={`${copy}-${title}`} className="flex items-center">
              <span
                className="whitespace-nowrap font-sans font-medium leading-none text-ink"
                style={{ fontSize: "clamp(2.5rem, 6.4vw, 6.6rem)" }}
              >
                {title}
              </span>
              <span className="mx-[0.45em] inline-block h-[0.32em] w-[0.32em] rounded-full bg-signal" style={{ fontSize: "clamp(2.5rem, 6.4vw, 6.6rem)" }} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Editorial ticker of the twelve service names (from the existing service data),
 * driven by scroll: two rows glide in opposite directions as the page moves.
 */
export function ServiceMarquee() {
  const rowA = useRef<HTMLDivElement>(null);
  const rowB = useRef<HTMLDivElement>(null);
  const ref = useViewportProgress<HTMLDivElement>(
    useCallback((p: number) => {
      if (rowA.current) rowA.current.style.transform = `translate3d(${-12 - p * 30}%, 0, 0)`;
      if (rowB.current) rowB.current.style.transform = `translate3d(${-38 + p * 30}%, 0, 0)`;
    }, []),
  );

  return (
    <div ref={ref} aria-hidden className="relative overflow-hidden bg-white py-10 md:py-16">
      <div className="space-y-2 md:space-y-4">
        <Row rowRef={rowA} />
        <div className="opacity-[0.18]">
          <Row rowRef={rowB} reverse />
        </div>
      </div>
    </div>
  );
}
