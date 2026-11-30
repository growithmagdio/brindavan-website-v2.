"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { HOME_HERO } from "@/data/homepage";

const ParticleConstruct = dynamic(
  () => import("@/components/three/ParticleConstruct").then((m) => m.ParticleConstruct),
  { ssr: false },
);

const d = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as CSSProperties;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const disperseRef = useRef(0);

  // As the pinned hero scrolls away, the construct breaks apart and the headline lifts off.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / span));
      disperseRef.current = Math.max(0, (p - 0.1) / 0.9);
      if (copyRef.current) {
        copyRef.current.style.transform = `translate3d(0, ${p * -90}px, 0)`;
        copyRef.current.style.opacity = String(1 - Math.max(0, (p - 0.7) / 0.3) * 0.6);
      }
      if (footRef.current) footRef.current.style.opacity = String(1 - Math.min(1, p / 0.35));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[150svh] bg-white" aria-label="Introduction">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden className="hero-orb right-[-6%] top-[18%] h-[520px] w-[520px] opacity-80 md:h-[760px] md:w-[760px]" />

        <ParticleConstruct
          shapes={["brain"]}
          disperseRef={disperseRef}
          className="enter absolute right-0 top-[33%] h-[38%] w-full md:bottom-0 md:top-auto md:h-full md:w-[62%]"
        />

        <div className="pointer-events-none relative z-[2] mx-auto flex h-full max-w-page flex-col px-6 pb-8 pt-[120px] md:pb-12 md:pt-[150px]">
          <div ref={copyRef} className="will-change-transform">
            <p className="eyebrow enter" style={d(0)}>
              {HOME_HERO.badge}
            </p>
            <h1
              className="mt-6 font-sans font-medium text-ink"
              style={{ fontSize: "clamp(3.1rem, 8.6vw, 8.6rem)", lineHeight: 0.9, letterSpacing: 0 }}
            >
              <span className="line-mask">
                <span style={d(80)}>{HOME_HERO.titlePrefix}</span>
              </span>
              <span className="line-mask">
                <em className="font-serif not-italic text-signal" style={d(170)}>
                  {HOME_HERO.titleEmphasis}
                </em>
              </span>
              {HOME_HERO.titleSuffix.split(" ").map((word, i) => (
                <span key={word} className="line-mask">
                  <span style={d(260 + i * 90)}>{word}</span>
                </span>
              ))}
            </h1>
          </div>

          <div ref={footRef} className="pointer-events-auto mt-auto flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <p
              className="enter max-w-[460px] font-sans text-[clamp(17px,1.6vw,23px)] font-medium leading-[1.25] tracking-[0.01em] text-ink"
              style={d(520)}
            >
              {HOME_HERO.description}
            </p>
            <div className="enter flex flex-wrap items-center gap-3" style={d(620)}>
              <Link href={HOME_HERO.primaryCta.href} className="cta-primary">
                {HOME_HERO.primaryCta.label}
              </Link>
              <Link href={HOME_HERO.secondaryCta.href} className="link-arrow px-2 py-2">
                {HOME_HERO.secondaryCta.label}
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        <div aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 z-[2] hidden -translate-x-1/2 md:block">
          <span className="block h-2 w-2 rounded-full bg-signal" style={{ animation: "pulse-dot 2s ease-out infinite" }} />
        </div>
      </div>
    </section>
  );
}
