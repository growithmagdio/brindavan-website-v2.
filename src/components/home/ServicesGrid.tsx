"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { TiltCard } from "@/components/ui/TiltCard";
import type { ReactNode } from "react";
import { HOME_SERVICES } from "@/data/homepage";
import type { ServiceDetail } from "@/data/services";

interface Service {
  service: ServiceDetail;
  icon: ReactNode;
}

const serviceCards: Service[] = [
  {
    service: HOME_SERVICES.featuredServices[0],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[1],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M3 21h18M5 21V7l8-4v18M13 21V7l6 3v11" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[2],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        <path d="M9 14l2 2 4-4" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[3],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[4],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    ),
  },
  {
    service: HOME_SERVICES.featuredServices[5],
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
];

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Pinned horizontal gallery: vertical scroll drives the service cards sideways
 * across the stage, each card turning slightly in 3D as it travels.
 */
export function ServicesGrid() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    let raf = 0;
    let distance = 0;

    const measure = () => {
      distance = Math.max(0, track.scrollWidth - window.innerWidth + 48);
      section.style.height = `${window.innerHeight + distance}px`;
    };

    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const p = distance ? Math.min(1, Math.max(0, -rect.top / distance)) : 0;
      // Colour wipe: the violet stage rises and squares off as it reaches the top.
      const enter = Math.min(1, Math.max(0, 1 - rect.top / window.innerHeight));
      if (panelRef.current) {
        const k = 1 - Math.pow(1 - enter, 3);
        panelRef.current.style.transform = `translate3d(0, ${(1 - k) * 12}vh, 0) scale(${0.92 + k * 0.08})`;
        panelRef.current.style.borderRadius = `${(1 - k) * 48}px`;
      }
      track.style.transform = `translate3d(${-p * distance}px, 0, 0)`;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
      const mid = window.innerWidth / 2;
      track.querySelectorAll<HTMLElement>("[data-card]").forEach((card) => {
        const r = card.getBoundingClientRect();
        const off = (r.left + r.width / 2 - mid) / window.innerWidth;
        card.style.transform = `perspective(1400px) rotateY(${off * -14}deg) translateZ(${-Math.abs(off) * 80}px)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative bg-white" style={{ height: "300vh" }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-[88px] pt-[84px]">
        <div
          ref={panelRef}
          aria-hidden
          className="absolute inset-0 origin-bottom will-change-transform"
          style={{ background: "linear-gradient(160deg, #8A68D2 0%, #7858C0 45%, #6747B3 100%)" }}
        />
        <div className="relative mx-auto mb-6 flex w-full max-w-page flex-col gap-6 px-6 md:mb-14 md:flex-row md:items-end md:justify-between short:mb-6">
          <h2 className="max-w-[760px] font-sans font-medium text-white" style={{ fontSize: "clamp(2rem, min(5.4vw, 7.5svh), 4.5rem)", lineHeight: 1 }}>
            {HOME_SERVICES.titlePrefix}{" "}
            <em className="font-serif not-italic" style={{ color: "#F6C6F2" }}>{HOME_SERVICES.titleEmphasis}</em>
          </h2>
          <p className="max-w-[380px] font-sans text-[16px] leading-[1.5] tracking-[0.01em] text-white/80 short:text-[15px]">{HOME_SERVICES.description}</p>
        </div>

        <div ref={trackRef} className="relative flex w-max gap-4 px-6 will-change-transform md:gap-5 md:pl-[max(24px,calc((100vw-1200px)/2))]">
          {serviceCards.map((s, i) => (
            <div key={s.service.slug} data-card className="w-[78vw] shrink-0 sm:w-[360px] md:w-[400px]" style={{ transformStyle: "preserve-3d" }}>
              <TiltCard className="card-lift h-full overflow-hidden" max={5}>
                <Link href={`/services/${s.service.slug}`} className="group flex h-full min-h-[300px] flex-col p-6 md:p-7 no-underline md:min-h-[440px] md:p-9 short:min-h-0 short:p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-linen text-signal-ink transition-transform duration-500 group-hover:scale-110 short:h-11 short:w-11">
                      {s.icon}
                    </div>
                    <span className="tnum font-sans text-[14px] font-medium tracking-[0.03em] text-ash">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-auto pt-6 font-sans text-[clamp(1.5rem,2.4vw,2.06rem)] font-medium leading-[1.12] text-ink short:pt-6 short:text-[1.5rem]">{s.service.title}</h3>
                  <p className="mt-4 font-sans text-[15px] leading-[1.5] tracking-[0.01em] text-ink-soft short:mt-3 short:text-[14px]">{s.service.shortDescription}</p>
                  <span className="link-arrow mt-7 short:mt-5">
                    Explore service
                    <Arrow />
                  </span>
                </Link>
              </TiltCard>
            </div>
          ))}
          <div data-card className="flex w-[78vw] shrink-0 sm:w-[360px] md:w-[400px]">
            <Link
              href={HOME_SERVICES.cta.href}
              className="group flex min-h-[300px] w-full flex-col justify-between rounded-card bg-white/10 p-7 text-white no-underline backdrop-blur-xl transition-colors duration-500 hover:bg-white/20 md:min-h-[440px] md:p-9 short:min-h-0 short:p-6"
              style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.35)" }}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
                <Arrow />
              </span>
              <span className="font-sans text-[clamp(2rem,3vw,2.75rem)] font-medium leading-[1.05]">{HOME_SERVICES.cta.label}</span>
            </Link>
          </div>
        </div>

        <div className="relative mx-auto mt-6 h-px w-full max-w-page bg-white/25 md:mt-14 short:mt-6">
          <div ref={progressRef} className="h-px origin-left bg-white" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </section>
  );
}
