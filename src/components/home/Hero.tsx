"use client";

import { useCallback, useRef, type CSSProperties } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useStickyProgress } from "@/hooks/useStickyProgress";
import { HOME_HERO } from "@/data/homepage";

// three.js loads in the browser only, after the headline has painted.
const DiscCascade = dynamic(() => import("@/components/three/DiscCascade").then((m) => m.DiscCascade), { ssr: false });

const d = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as CSSProperties;

/**
 * Full-bleed cinematic hero: a real-time column of violet-to-orchid discs
 * flipping in a cascade (after Jeton's hero). As the visitor scrolls, the
 * stage pulls back into a rounded frame, the discs fan out and the headline
 * lifts away.
 */
export function Hero() {
  const frameRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const spreadRef = useRef(0);

  const ref = useStickyProgress<HTMLElement>(
    useCallback((p: number) => {
      const e = 1 - Math.pow(1 - p, 2);
      spreadRef.current = p;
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
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ background: "radial-gradient(120% 90% at 78% 20%, #E9C9F2 0%, rgba(233,201,242,0) 60%), linear-gradient(155deg, #C3A6EE 0%, #CFA2E6 48%, #E6ADDD 100%)" }}
          />
          {/* Violet wash keeps white type legible over the pastel render. */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(34,17,61,0.12) 0%, rgba(34,17,61,0) 25%), linear-gradient(25deg, rgba(88,56,170,0.55) 0%, rgba(120,88,192,0.22) 35%, rgba(120,88,192,0) 55%)",
            }}
          />
          <DiscCascade progressRef={spreadRef} className="enter absolute inset-0" />

          <div ref={copyRef} className="absolute inset-x-0 bottom-0 z-[2] px-6 pb-28 md:pb-24">
            <div className="mx-auto flex max-w-page flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="enter font-sans text-[14px] font-medium tracking-[0.03em] text-white/85" style={d(0)}>
                  {HOME_HERO.badge}
                </p>
                <h1
                  className="mt-4 font-sans font-medium text-white"
                  style={{ fontSize: "clamp(3rem, 7.6vw, 7.4rem)", lineHeight: 0.92, letterSpacing: 0 }}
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
