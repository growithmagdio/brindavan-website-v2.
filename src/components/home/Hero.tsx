"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useParallax } from "@/hooks/useParallax";
import { DotGrid } from "@/components/ui/DotGrid";
import { BRAND } from "@/lib/constants";
import { HOME_HERO } from "@/data/homepage";

/** Stagger helper: each block enters 90ms after the previous one. */
const delay = (step: number) => ({ "--enter-delay": `${120 + step * 90}ms` }) as CSSProperties;

export function Hero() {
  // Parallax moves only the decorative background, never the text, so the headline
  // is readable and paints from the server HTML without waiting for JavaScript.
  const { ref, offset } = useParallax(0.12);
  const titleWords = HOME_HERO.titlePrefix.split(" ");

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-white px-6 pb-20 pt-[140px] text-center"
    >
      <div aria-hidden className="absolute inset-0" style={{ transform: `translate3d(0, ${offset * -0.6}px, 0)` }}>
        <DotGrid opacity={0.7} color="#CCCCCC" size={26} />
      </div>

      <div className="relative z-[1]">
        <div
          className="enter mb-10 inline-flex items-center gap-2 rounded-full border-[1.5px] bg-white/85 px-5 py-2 backdrop-blur-md"
          style={{ borderColor: BRAND.accentBorder, ...delay(0) }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill={BRAND.accent} aria-hidden>
            <path d="M8 0L9.8 5.2L15.2 5.6L11.2 9.2L12.4 14.4L8 11.6L3.6 14.4L4.8 9.2L0.8 5.6L6.2 5.2Z" />
          </svg>
          <span className="font-sans text-sm font-medium" style={{ color: BRAND.accent }}>
            {HOME_HERO.badge}
          </span>
        </div>

        <h1
          className="mx-auto max-w-[920px] font-sans font-bold text-balance"
          style={{ fontSize: "clamp(38px,6.5vw,76px)", lineHeight: 1.06, color: BRAND.dark, letterSpacing: "-0.025em" }}
        >
          {titleWords.map((word, index) => (
            <span key={`${word}-${index}`} className="enter inline-block" style={delay(1 + index * 0.6)}>
              {word}&nbsp;
            </span>
          ))}
          <em className="enter inline-block font-serif font-normal italic" style={{ color: BRAND.accent, ...delay(1 + titleWords.length * 0.6) }}>
            {HOME_HERO.titleEmphasis}
          </em>
          <br />
          <span className="enter inline-block" style={delay(2 + titleWords.length * 0.6)}>
            {HOME_HERO.titleSuffix}
          </span>
        </h1>

        <p
          className="enter mx-auto mt-7 max-w-[620px] font-sans"
          style={{ fontSize: "clamp(16px,2vw,20px)", color: BRAND.muted, lineHeight: 1.65, ...delay(4) }}
        >
          {HOME_HERO.description}
        </p>

        <div className="enter mt-11 flex flex-wrap justify-center gap-4" style={delay(5)}>
          <Link href={HOME_HERO.primaryCta.href} className="cta-primary px-10 py-4 text-base hover:scale-[1.03]">
            {HOME_HERO.primaryCta.label}
          </Link>
          <Link href={HOME_HERO.secondaryCta.href} className="cta-secondary px-10 py-4 text-base hover:scale-[1.03]">
            {HOME_HERO.secondaryCta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
