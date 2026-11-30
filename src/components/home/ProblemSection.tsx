"use client";

import { useCallback, useRef } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { useStickyProgress } from "@/hooks/useStickyProgress";
import { ScrubWords } from "@/components/ui/ScrubWords";
import { TiltCard } from "@/components/ui/TiltCard";
import { BRAND } from "@/lib/constants";
import { HOME_PROBLEMS } from "@/data/homepage";

const icons = [
  <svg key="clipboard" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="6" y="4" width="12" height="16" rx="2" />
    <path d="M9 4.5h6M9 9h6M9 13h6" />
  </svg>,
  <svg key="clock" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>,
  <svg key="stack" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 3L3 8l9 5 9-5-9-5Z" />
    <path d="M3 12l9 5 9-5" />
    <path d="M3 16l9 5 9-5" />
  </svg>,
];

// Category-coded cards: the only place secondary accents appear (coral / cobalt / emerald).
const CATEGORY = [
  { color: BRAND.orchid, wash: "rgba(208,96,208,0.09)" },
  { color: BRAND.cobalt, wash: "rgba(91,108,224,0.08)" },
  { color: BRAND.signal, wash: "rgba(120,88,192,0.09)" },
];

/**
 * Jeton "Contactless payments? Sure." moment: the statement lights up word by
 * word while the Higgsfield tile film grows from a small frame to fill the
 * stage, then the three problem cards follow.
 */
export function ProblemSection() {
  const headingStyle = { fontSize: "clamp(1.8rem, min(4.4vw, 7svh), 4rem)", lineHeight: 1, letterSpacing: 0 } as const;
  const filmRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  const ref = useStickyProgress<HTMLElement>(
    useCallback((p: number) => {
      const k = Math.min(1, Math.max(0, (p - 0.15) / 0.65));
      const e = k * k * (3 - 2 * k);
      if (filmRef.current) {
        filmRef.current.style.width = `calc(${38 + e * 58}vw)`;
        filmRef.current.style.borderRadius = `${24 - e * 8}px`;
      }
      if (textRef.current) {
        textRef.current.style.transform = `translate3d(0, ${-e * 40}px, 0)`;
        textRef.current.style.opacity = String(1 - Math.max(0, (p - 0.55) / 0.3) * 0.9);
      }
    }, []),
  );

  return (
    <>
      <section ref={ref} className="relative h-[230svh] bg-white">
        <div className="sticky top-0 flex h-[100svh] flex-col items-center overflow-hidden px-6 pb-[96px] pt-[100px]">
          <div ref={textRef} className="relative z-[2] max-w-[1000px] text-center will-change-transform">
            <ScrubWords as="h2" dim={0.16} className="font-sans font-medium text-ink" style={headingStyle} segments={[{ text: "Running a business in Singapore" }]} />
            <ScrubWords
              as="h2"
              dim={0.16}
              className="font-sans font-medium text-ink"
              style={headingStyle}
              segments={[{ text: "shouldn't mean drowning", emphasis: true }, { text: "in paperwork" }]}
            />
          </div>
          {/* The film takes whatever height is left between the statement and the nav, so it is never cut off. */}
          <div className="mt-8 flex min-h-0 w-full flex-1 justify-center short:mt-5">
            <div
              ref={filmRef}
              className="relative aspect-[4/3] max-h-full self-start overflow-hidden will-change-[width] md:aspect-[16/9]"
              style={{ width: "38vw", minWidth: 260, borderRadius: 24, boxShadow: "rgba(120,88,192,0.18) 0px 24px 60px 0px" }}
            >
              <LoopVideo src="/media/tile-pedestals" poster="/media/tile-pedestals-1600.webp" className="absolute inset-0 h-full w-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-white px-6 pb-[100px] md:pb-[160px]">
        <div className="mx-auto grid max-w-page gap-4 md:grid-cols-3">
          {HOME_PROBLEMS.map((item, i) => (
            <ScrollReveal key={i} dir="flip" delay={i * 0.12} stiff={58} damp={11} style={{ height: "100%" }}>
              <TiltCard className="overflow-hidden rounded-card" style={{ background: CATEGORY[i % 3].wash }} max={6}>
                <div className="flex h-full flex-col p-7 md:p-9">
                  <div
                    className="mb-14 flex h-14 w-14 items-center justify-center rounded-full bg-white"
                    style={{ color: CATEGORY[i % 3].color, boxShadow: "rgba(0,0,0,0.05) 0px -4px 16px 0px" }}
                  >
                    {icons[i]}
                  </div>
                  <h3 className="font-sans text-[clamp(1.6rem,2.4vw,2.06rem)] font-medium leading-[1.15] text-ink">{item.title}</h3>
                  <p className="mt-4 font-sans text-[16px] leading-[1.5] tracking-[0.01em] text-ink-soft">{item.description}</p>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </>
  );
}
