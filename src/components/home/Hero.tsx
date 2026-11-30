"use client";

import { useCallback, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { useStickyProgress } from "@/hooks/useStickyProgress";
import { HOME_HERO } from "@/data/homepage";

const d = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as CSSProperties;

/**
 * Full-bleed cinematic hero: a Higgsfield-rendered loop of violet and orchid
 * discs. As the visitor scrolls, the film pulls back into a rounded frame and
 * the headline lifts away.
 */
export function Hero() {
  const frameRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  const ref = useStickyProgress<HTMLElement>(
    useCallback((p: number) => {
      const e = 1 - Math.pow(1 - p, 2);
      if (frameRef.current) {
        const inset = e * 5;
        frameRef.current.style.clipPath = `inset(${inset * 1.4}% ${inset}% ${inset * 1.4}% ${inset}% round ${e * 32}px)`;
        frameRef.current.style.transform = `scale(${1 - e * 0.04})`;
      }
      if (copyRef.current) {
        copyRef.current.style.transform = `translate3d(0, ${p * -80}px, 0)`;
        copyRef.current.style.opacity = String(1 - Math.min(1, p * 1.6));
      }
    }, []),
  );

  return (
    <section ref={ref} className="relative h-[170svh] bg-white" aria-label="Introduction">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={frameRef} className="absolute inset-0 will-change-transform" style={{ clipPath: "inset(0% round 0px)" }}>
          <LoopVideo src="/media/hero-helix" poster="/media/hero-helix-2560.webp" className="absolute inset-0 h-full w-full" />
          {/* Violet wash keeps white type legible over the pastel render. */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(34,17,61,0.18) 0%, rgba(34,17,61,0) 30%), linear-gradient(25deg, rgba(88,56,170,0.62) 0%, rgba(120,88,192,0.28) 38%, rgba(120,88,192,0) 62%)",
            }}
          />

          <div ref={copyRef} className="absolute inset-x-0 bottom-0 z-[2] px-6 pb-28 md:pb-24">
            <div className="mx-auto flex max-w-page flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="enter font-sans text-[14px] font-medium tracking-[0.03em] text-white/85" style={d(0)}>
                  {HOME_HERO.badge}
                </p>
                <h1
                  className="mt-4 font-sans font-medium text-white"
                  style={{ fontSize: "clamp(2.8rem, min(7.6vw, 13.5svh), 7.4rem)", lineHeight: 0.92, letterSpacing: 0 }}
                >
                  <span className="line-mask">
                    <span style={d(80)}>
                      {HOME_HERO.titlePrefix} <em className="font-serif not-italic">{HOME_HERO.titleEmphasis}</em>
                    </span>
                  </span>
                  <span className="line-mask">
                    <span style={d(200)}>{HOME_HERO.titleSuffix}</span>
                  </span>
                </h1>
              </div>
              <div className="enter max-w-[360px]" style={d(420)}>
                <p className="font-sans text-[16px] font-medium leading-[1.4] tracking-[0.01em] text-white/90">{HOME_HERO.description}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link href={HOME_HERO.primaryCta.href} className="cta-light">
                    {HOME_HERO.primaryCta.label}
                  </Link>
                  <Link href={HOME_HERO.secondaryCta.href} className="cta-glass">
                    {HOME_HERO.secondaryCta.label}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
