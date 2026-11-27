"use client";

import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DotGrid } from "@/components/ui/DotGrid";
import { BRAND } from "@/lib/constants";
import { HOME_DOCUMENT_FLOW } from "@/data/homepage";

export function PortalCTA() {
  return (
    <section style={{ padding: "100px 24px", background: BRAND.white, position: "relative" }}>
      <DotGrid opacity={0.3} color="#D5D5D5" size={28} />
      <ScrollReveal dir="scale" stiff={75} damp={11}>
        <div
          style={{
            maxWidth: 1000,
            margin: "0 auto",
            background: `linear-gradient(135deg,${BRAND.accent} 0%,#4A2580 100%)`,
            borderRadius: 24,
            padding: "clamp(40px,6vw,80px)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "radial-gradient(circle,rgba(255,255,255,0.08) 1.2px,transparent 1.2px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
            <div
              className="font-sans text-[13px] font-medium"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(255,255,255,0.15)",
                borderRadius: 100,
                padding: "6px 16px",
                marginBottom: 28,
                color: "rgba(255,255,255,0.9)",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="white">
                <path d="M7 0a7 7 0 100 14A7 7 0 007 0zm1 10H6V6h2v4zm0-5H6V3h2v2z" />
              </svg>
              {HOME_DOCUMENT_FLOW.eyebrow}
            </div>
            <h2
              className="font-sans font-bold"
              style={{ fontSize: "clamp(26px,4vw,42px)", color: "white", lineHeight: 1.15, marginBottom: 16 }}
            >
              {HOME_DOCUMENT_FLOW.titlePrefix}{" "}
              <em className="font-serif italic font-normal">{HOME_DOCUMENT_FLOW.titleEmphasis}</em>
            </h2>
            <p
              className="font-sans"
              style={{ fontSize: 17, color: "rgba(255,255,255,0.75)", maxWidth: 520, margin: "0 auto 36px", lineHeight: 1.6 }}
            >
              {HOME_DOCUMENT_FLOW.description}
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link
                href={HOME_DOCUMENT_FLOW.primaryCta.href}
                className="font-sans font-semibold transition-all duration-300"
                style={{
                  background: "white",
                  color: BRAND.accent,
                  padding: "14px 32px",
                  borderRadius: 100,
                  textDecoration: "none",
                  fontSize: 15,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px) scale(1.03)";
                  e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0) scale(1)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {HOME_DOCUMENT_FLOW.primaryCta.label}
              </Link>
              <Link
                href={HOME_DOCUMENT_FLOW.secondaryCta.href}
                className="font-sans font-semibold transition-all duration-200"
                style={{
                  background: "transparent",
                  color: "white",
                  padding: "14px 32px",
                  borderRadius: 100,
                  textDecoration: "none",
                  fontSize: 15,
                  border: "1.5px solid rgba(255,255,255,0.35)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.7)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)";
                }}
              >
                {HOME_DOCUMENT_FLOW.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
