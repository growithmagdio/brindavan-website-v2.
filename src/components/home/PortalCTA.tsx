"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { useStickyProgress } from "@/hooks/useStickyProgress";
import { LOGO_SRC } from "@/lib/constants";
import { HOME_DOCUMENT_FLOW } from "@/data/homepage";

// Document types named in the portal description, shown as the phone's file list.
const DOCS = ["Statements", "Receipts", "Payroll inputs", "Filing records"];

function DocIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
      <path d="M14 3v5h5" />
    </svg>
  );
}

/** A phone running the client portal — pure HTML/CSS so it stays crisp at any size. */
function PortalPhone({ screenRef, barRefs }: { screenRef: React.RefObject<HTMLDivElement | null>; barRefs: React.RefObject<(HTMLDivElement | null)[]> }) {
  return (
    <div
      aria-hidden
      className="relative mx-auto"
      style={{
        // Never taller than the stage: height = width × 620/300.
        width: "min(clamp(230px, 22vw, 300px), calc((100svh - 150px) * 0.484))",
        aspectRatio: "300 / 620",
        borderRadius: "clamp(36px, 3.4vw, 48px)",
        padding: 10,
        background: "linear-gradient(160deg, #3b2a5c, #160c2a)",
        boxShadow: "0 40px 80px rgba(22,12,42,0.45), inset 0 0 0 1.5px rgba(255,255,255,0.18)",
      }}
    >
      <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: "clamp(28px, 2.8vw, 38px)", background: "linear-gradient(180deg, #F4EEFC 0%, #FBEAF8 100%)" }}>
        <div className="absolute left-1/2 top-2.5 z-[2] h-[22px] w-[34%] -translate-x-1/2 rounded-full bg-[#160c2a]" />
        <div ref={screenRef} className="px-4 pt-12 will-change-transform">
          <Image src={LOGO_SRC} alt="" width={120} height={40} style={{ height: 22, width: "auto" }} />
          <div className="mt-5 rounded-[18px] p-4 text-white" style={{ background: "linear-gradient(135deg, #7858C0, #D060D0)" }}>
            <div className="h-2 w-16 rounded-full bg-white/50" />
            <div className="mt-3 h-3.5 w-28 rounded-full bg-white/90" />
            <div className="mt-6 flex gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-1.5 flex-1 rounded-full bg-white/35" />
              ))}
            </div>
          </div>
          <div className="mt-4 space-y-2.5">
            {[...DOCS, ...DOCS].map((label, i) => (
              <div key={i} className="flex items-center gap-3 rounded-[14px] bg-white p-3" style={{ boxShadow: "rgba(0,0,0,0.05) 0px -4px 16px 0px" }}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-linen text-signal-ink">
                  <DocIcon />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-sans text-[12px] font-medium text-ink">{label}</div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand">
                    <div
                      ref={(el) => {
                        barRefs.current[i] = el;
                      }}
                      className="h-full origin-left rounded-full"
                      style={{ background: "linear-gradient(90deg, #7858C0, #D060D0)", transform: "scaleX(0.15)" }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Jeton's "All your finances, in one app" moment: the Higgsfield ring tunnel
 * fills the screen and the portal phone rises into its centre, its document
 * list scrolling and filling as the visitor scrolls.
 */
export function PortalCTA() {
  const phoneRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRef = useRef<HTMLDivElement>(null);

  const ref = useStickyProgress<HTMLElement>(
    useCallback((p: number) => {
      const rise = Math.min(1, p / 0.35);
      const e = 1 - Math.pow(1 - rise, 3);
      if (phoneRef.current) phoneRef.current.style.transform = `translate3d(0, ${(1 - e) * 70}vh, 0) rotate(${(1 - e) * 8}deg)`;
      if (copyRef.current) {
        copyRef.current.style.opacity = String(Math.min(1, p / 0.2));
        copyRef.current.style.transform = `translate3d(0, ${(1 - Math.min(1, p / 0.2)) * 30}px, 0)`;
      }
      const scroll = Math.max(0, (p - 0.35) / 0.65);
      if (screenRef.current) screenRef.current.style.transform = `translate3d(0, ${-scroll * 260}px, 0)`;
      barRefs.current.forEach((el, i) => {
        if (!el) return;
        const t = Math.min(1, Math.max(0.15, (p - 0.3 - i * 0.06) / 0.25));
        el.style.transform = `scaleX(${t})`;
      });
    }, []),
  );

  return (
    <section ref={ref} className="relative h-[260svh] bg-white">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-plum">
        <LoopVideo src="/media/portal-ring" poster="/media/portal-ring-2560.webp" className="absolute inset-0 h-full w-full" />
        <div
          aria-hidden
          className="absolute inset-0 hidden lg:block"
          style={{ background: "linear-gradient(90deg, rgba(34,17,61,0.82) 0%, rgba(34,17,61,0.45) 38%, rgba(34,17,61,0) 62%)" }}
        />
        <div aria-hidden className="absolute inset-0 bg-[rgba(34,17,61,0.55)] lg:hidden" />

        <div className="relative z-[2] mx-auto grid h-full max-w-page items-center gap-8 px-6 pb-[96px] pt-[92px] lg:grid-cols-[1fr_1fr]">
          <div ref={copyRef} className="max-w-[520px] text-white">
            <p className="font-sans text-[14px] font-medium tracking-[0.03em] text-white/80">{HOME_DOCUMENT_FLOW.eyebrow}</p>
            <h2 className="mt-5 font-sans font-medium short:mt-3" style={{ fontSize: "clamp(2.2rem, min(5.6vw, 8.6svh), 5.2rem)", lineHeight: 0.95 }}>
              {HOME_DOCUMENT_FLOW.titlePrefix} <em className="font-serif not-italic" style={{ color: "#F6C6F2" }}>{HOME_DOCUMENT_FLOW.titleEmphasis}</em>
            </h2>
            <p className="mt-6 font-sans text-[16px] leading-[1.5] tracking-[0.01em] text-white/80 short:mt-4 short:text-[15px]">{HOME_DOCUMENT_FLOW.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3 short:mt-5">
              <Link href={HOME_DOCUMENT_FLOW.primaryCta.href} className="cta-light">
                {HOME_DOCUMENT_FLOW.primaryCta.label}
              </Link>
              <Link href={HOME_DOCUMENT_FLOW.secondaryCta.href} className="cta-glass">
                {HOME_DOCUMENT_FLOW.secondaryCta.label}
              </Link>
            </div>
          </div>
          <div ref={phoneRef} className="hidden will-change-transform lg:block">
            <PortalPhone screenRef={screenRef} barRefs={barRefs} />
          </div>
        </div>
      </div>
    </section>
  );
}
