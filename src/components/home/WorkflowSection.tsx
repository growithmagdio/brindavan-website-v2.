"use client";

import { useCallback, useRef, useState } from "react";
import { useStickyProgress } from "@/hooks/useStickyProgress";
import { HOME_WORKFLOW } from "@/data/homepage";

const STEPS = HOME_WORKFLOW.steps;

// Logo-family colours per step (violet, orchid, periwinkle, deep violet).
const TONES = ["#7858C0", "#C24FC2", "#5B6CE0", "#5A3BA8"];

const ICONS = [
  <path key="0" d="M12 5v14M5 12h14" />,
  <path key="1" d="M4 7h16M4 12h10M4 17h7" />,
  <path key="2" d="M5 12l4 4 10-10" />,
  <path key="3" d="M5 19V11M12 19V6M19 19v-9" />,
];

/**
 * Pinned word reel (Jeton "Add · Send · Exchange"): the four steps roll
 * through the centre of the screen one at a time, each in its own colour with
 * its description beneath.
 */
export function WorkflowSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const lastActive = useRef(0);

  const ref = useStickyProgress<HTMLElement>(
    useCallback((p: number) => {
      const n = STEPS.length - 1;
      // Dwell on each word, then roll to the next.
      const raw = p * n;
      const i = Math.min(n - 1, Math.floor(raw));
      const frac = Math.min(1, Math.max(0, (raw - i - 0.3) / 0.5));
      const f = i + frac * frac * (3 - 2 * frac);
      const row = rowRefs.current[0]?.offsetHeight ?? 160;
      if (listRef.current) listRef.current.style.transform = `translate3d(0, ${-f * row}px, 0)`;
      rowRefs.current.forEach((el, k) => {
        if (!el) return;
        const dist = Math.abs(k - f);
        el.style.opacity = String(Math.max(0.08, 1 - dist * 0.85));
        el.style.transform = `perspective(900px) rotateX(${(k - f) * -28}deg) scale(${1 - Math.min(1, dist) * 0.12})`;
      });
      const idx = Math.round(f);
      if (idx !== lastActive.current) {
        lastActive.current = idx;
        setActive(idx);
      }
    }, []),
  );

  return (
    <section ref={ref} className="relative h-[400svh] bg-white" aria-label={HOME_WORKFLOW.eyebrow}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-6 pb-28 pt-[96px]">
        <div className="mx-auto w-full max-w-page">
          <p className="eyebrow">{HOME_WORKFLOW.eyebrow}</p>
          <h2 className="mt-4 font-sans text-[clamp(1.5rem,2.6vw,2.06rem)] font-medium leading-[1.15] text-ink">
            {HOME_WORKFLOW.titlePrefix} <em className="font-serif not-italic text-signal">{HOME_WORKFLOW.titleEmphasis}</em>{" "}
            {HOME_WORKFLOW.titleSuffix}
          </h2>
        </div>

        <div className="relative flex flex-1 items-center justify-center">
          <div className="relative h-[clamp(96px,min(14vw,26svh),190px)] w-full overflow-visible">
            <div ref={listRef} className="absolute inset-x-0 top-0 will-change-transform">
              {STEPS.map((s, i) => (
                <div
                  key={s.num}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  className="flex h-[clamp(96px,min(14vw,26svh),190px)] items-center justify-center gap-[0.25em] will-change-transform"
                  style={{ color: TONES[i], fontSize: "clamp(3.4rem, min(11vw, 20svh), 10rem)" }}
                >
                  <span
                    aria-hidden
                    className="flex h-[0.62em] w-[0.62em] shrink-0 items-center justify-center rounded-[0.16em] text-white"
                    style={{ background: TONES[i] }}
                  >
                    <svg width="55%" height="55%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      {ICONS[i]}
                    </svg>
                  </span>
                  <span className="font-sans font-medium leading-none">{s.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto grid w-full max-w-[560px] text-center">
          {STEPS.map((s, i) => (
            <p
              key={s.num}
              className="font-sans text-[clamp(16px,1.6vw,20px)] font-medium leading-[1.4] tracking-[0.01em] text-ink transition-all duration-500"
              style={{
                gridArea: "1 / 1",
                opacity: i === active ? 1 : 0,
                transform: i === active ? "none" : "translateY(12px)",
              }}
              aria-hidden={i !== active}
            >
              <span className="tnum mr-2 text-[14px] tracking-[0.03em]" style={{ color: TONES[i] }}>
                {s.num}
              </span>
              {s.desc}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
