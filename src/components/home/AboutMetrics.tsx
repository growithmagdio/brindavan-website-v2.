"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { useStickyProgress } from "@/hooks/useStickyProgress";
import { DIRECTOR } from "@/data/about";
import { HOME_ABOUT, HOME_STATS } from "@/data/homepage";

/** Where each floating card starts (left %, top as viewport fraction) and how fast it rises. */
const FLOAT = [
  { left: "6%", top: 0.95, speed: 1.15, rot: -4, w: "clamp(190px, 19vw, 260px)" }, // director
  { left: "72%", top: 0.75, speed: 0.95, rot: 5, w: "clamp(140px, 13vw, 190px)" },
  { left: "78%", top: 1.25, speed: 1.35, rot: -3, w: "clamp(140px, 13vw, 190px)" },
  { left: "12%", top: 1.6, speed: 1.05, rot: 3, w: "clamp(140px, 13vw, 190px)" },
  { left: "58%", top: 1.85, speed: 1.25, rot: -5, w: "clamp(140px, 13vw, 190px)" },
];

/**
 * Pinned collage (Jeton "Unify your finances"): an oversized gradient headline
 * holds the centre while the director card and the four stats float up past it
 * at different speeds, like cards drifting through space.
 */
export function AboutMetrics() {
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const titleRef = useRef<HTMLDivElement>(null);

  const ref = useStickyProgress<HTMLElement>(
    useCallback((p: number) => {
      const vh = window.innerHeight;
      cards.current.forEach((el, i) => {
        if (!el) return;
        const f = FLOAT[i];
        const y = f.top * vh - p * f.speed * vh * 1.9;
        el.style.transform = `translate3d(0, ${y}px, 0) rotate(${f.rot * (1 - p)}deg)`;
      });
      if (titleRef.current) {
        const k = Math.min(1, p / 0.25);
        titleRef.current.style.transform = `scale(${0.88 + k * 0.12})`;
        titleRef.current.style.opacity = String(0.25 + k * 0.75);
      }
    }, []),
  );

  return (
    <section ref={ref} className="relative h-[300svh] bg-white">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={titleRef} className="absolute inset-0 z-[2] flex flex-col items-center justify-center px-6 text-center will-change-transform">
          <p className="eyebrow">{HOME_ABOUT.eyebrow}</p>
          <h2
            className="text-gradient-brand mt-6 max-w-[1100px] font-sans font-medium"
            style={{ fontSize: "clamp(2.8rem, min(9.6vw, 15svh), 9.4rem)", lineHeight: 0.92 }}
          >
            {HOME_ABOUT.titlePrefix} <em className="whitespace-nowrap font-serif not-italic">{HOME_ABOUT.titleEmphasis}</em> {HOME_ABOUT.titleSuffix}
          </h2>
        </div>

        {/* Director card */}
        <div ref={(el) => {
            cards.current[0] = el;
          }} className="absolute top-0 z-[3] will-change-transform" style={{ left: `min(${FLOAT[0].left}, calc(100% - ${FLOAT[0].w} - 12px))`, width: FLOAT[0].w }}>
          <figure className="card-lift overflow-hidden p-2 shadow-glow">
            <Image
              src={DIRECTOR.photo}
              alt={`${DIRECTOR.name} — Director of Brindavan Accounts`}
              width={420}
              height={520}
              sizes="260px"
              className="block h-auto w-full rounded-[12px] object-cover"
              style={{ aspectRatio: "4 / 4.4", objectPosition: "center 20%" }}
            />
            <figcaption className="px-2.5 pb-2 pt-3">
              <p className="font-sans text-[17px] font-medium leading-tight text-ink">{HOME_ABOUT.directorName}</p>
              <p className="mt-1 font-sans text-[12px] leading-[1.4] tracking-[0.02em] text-ink-soft">
                {HOME_ABOUT.directorTitle} · {HOME_ABOUT.directorSummary}
              </p>
              <p className="mt-2 inline-flex rounded-full bg-linen px-2.5 py-1 font-sans text-[11px] font-medium tracking-[0.03em] text-signal-ink">
                {HOME_ABOUT.directorAward}
              </p>
            </figcaption>
          </figure>
        </div>

        {/* Stats */}
        {HOME_STATS.map((stat, i) => (
          <div
            key={stat.label}
            ref={(el) => {
              cards.current[i + 1] = el;
            }}
            className="absolute top-0 z-[1] will-change-transform"
            style={{ left: `min(${FLOAT[i + 1].left}, calc(100% - ${FLOAT[i + 1].w} - 12px))`, width: FLOAT[i + 1].w }}
          >
            <div className={`rounded-card p-5 ${stat.filled ? "bg-signal text-white shadow-glow" : "bg-white shadow-lift"}`}>
              <div className="tnum font-sans font-medium leading-none" style={{ fontSize: "clamp(2.4rem, 3.6vw, 3.4rem)" }}>
                <AnimatedNumber value={stat.end} duration={1600} />
                {stat.suffix}
              </div>
              <p className={`mt-3 whitespace-pre-line font-sans text-[13px] font-medium leading-[1.35] tracking-[0.03em] ${stat.filled ? "text-white/85" : "text-ink-soft"}`}>
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
