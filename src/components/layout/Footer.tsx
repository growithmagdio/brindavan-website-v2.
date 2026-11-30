"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BRAND, CONTACT, LOGO_SRC } from "@/lib/constants";
import { CONTACT_PAGE_DETAILS } from "@/lib/contact";
import { FOOTER_NAVIGATION, isAppRoute } from "@/lib/navigation";

export function Footer() {
  const pathname = usePathname();

  if (isAppRoute(pathname)) {
    return null;
  }

  return (
    <footer
      className="font-sans"
      style={{ background: BRAND.white, padding: "0 14px 92px" }}
    >
      <div style={{ maxWidth: 1232, margin: "0 auto", background: BRAND.linen, borderRadius: 24, padding: "72px clamp(24px,5vw,64px) 32px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 40, marginBottom: 48 }}>
          <div>
            <Image src={LOGO_SRC} alt="Brindavan Accounts" width={108} height={36} style={{ height: 36, width: "auto", marginBottom: 16 }} />
            <p style={{ fontSize: 14, color: BRAND.muted, lineHeight: 1.65 }}>
              Your trusted partner for accounting, tax, and corporate services in Singapore since 2008.
            </p>
          </div>
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.08em]" style={{ color: BRAND.muted, marginBottom: 16 }}>
              Services
            </p>
            {FOOTER_NAVIGATION.services.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="block text-sm transition-colors hover:text-brand-accent"
                style={{ color: BRAND.dark, textDecoration: "none", marginBottom: 10 }}
              >
                {s.label}
              </Link>
            ))}
          </div>
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.08em]" style={{ color: BRAND.muted, marginBottom: 16 }}>
              Company
            </p>
            {FOOTER_NAVIGATION.company.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="block text-sm transition-colors hover:text-brand-accent"
                style={{ color: BRAND.dark, textDecoration: "none", marginBottom: 10 }}
              >
                {s.label}
              </Link>
            ))}
          </div>
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.08em]" style={{ color: BRAND.muted, marginBottom: 16 }}>
              Resources
            </p>
            {FOOTER_NAVIGATION.resources.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="block text-sm transition-colors hover:text-brand-accent"
                style={{ color: BRAND.dark, textDecoration: "none", marginBottom: 10 }}
              >
                {s.label}
              </Link>
            ))}
          </div>
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.08em]" style={{ color: BRAND.muted, marginBottom: 16 }}>
              Portfolio
            </p>
            {FOOTER_NAVIGATION.portfolio.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="block text-sm transition-colors hover:text-brand-accent"
                style={{ color: BRAND.dark, textDecoration: "none", marginBottom: 10 }}
              >
                {s.label}
              </Link>
            ))}
          </div>
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.08em]" style={{ color: BRAND.muted, marginBottom: 16 }}>
              Contact
            </p>
            <p className="text-sm" style={{ color: BRAND.dark, lineHeight: 1.8 }}>
              {CONTACT_PAGE_DETAILS.officePhone}
              <br />
              {CONTACT_PAGE_DETAILS.email}
              <br />
              {CONTACT_PAGE_DETAILS.addressLines.join(", ")}
            </p>
            <a
              href={CONTACT.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                marginTop: 16,
                padding: "10px 20px",
                borderRadius: 100,
                background: BRAND.accent,
                color: "white",
                fontSize: 13,
                textDecoration: "none",
                transition: "transform 0.3s cubic-bezier(0.34,1.56,0.64,1)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px) scale(1.04)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0) scale(1)";
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.555 4.121 1.523 5.855L0 24l6.335-1.652A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.782 9.782 0 01-5.282-1.545l-.38-.225-3.937 1.027 1.054-3.84-.248-.394A9.762 9.762 0 012.182 12c0-5.41 4.408-9.818 9.818-9.818S21.818 6.59 21.818 12s-4.408 9.818-9.818 9.818z" />
              </svg>
              WhatsApp Us
            </a>
          </div>
        </div>
        <div
          style={{
            borderTop: `1px solid ${BRAND.sand}`,
            paddingTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <p className="text-[13px]" style={{ color: BRAND.muted }}>
            &copy; 2026 Brindavan Accounts. All rights reserved.
          </p>
          <p className="text-[13px]" style={{ color: BRAND.muted, maxWidth: 420, textAlign: "right" }}>
            Brindavan Lian Meng Pte Ltd, Singapore.
          </p>
        </div>
      </div>
    </footer>
  );
}
