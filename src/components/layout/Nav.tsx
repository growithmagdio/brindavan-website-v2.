"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BRAND, LOGO_SRC } from "@/lib/constants";
import { PRIMARY_NAVIGATION, isAppRoute, type NavigationLink } from "@/lib/navigation";

function isActivePath(pathname: string, item: NavigationLink): boolean {
  if (item.href === "/") {
    return pathname === "/";
  }

  if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
    return true;
  }

  return item.children?.some((child) => pathname === child.href) ?? false;
}

export function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDesktopOpen(null);
    setMobileExpanded(null);
  }, [pathname]);

  // The portal and auth callback render their own app chrome (see DashboardShell).
  if (isAppRoute(pathname)) {
    return null;
  }

  function toggleAccordion(label: string) {
    setMobileExpanded((current) => (current === label ? null : label));
  }

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        padding: scrolled ? "10px 0" : "18px 0",
        background: scrolled ? "rgba(255,255,255,0.97)" : "rgba(255,255,255,0.5)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: scrolled ? "1px solid #e8e8e8" : "1px solid transparent",
        transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
          <Image src={LOGO_SRC} alt="Brindavan Accounts" width={120} height={40} style={{ height: 40, width: "auto" }} priority />
        </Link>
        <div
          className="desktop-nav"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 15,
            fontWeight: 500,
            color: BRAND.dark,
          }}
        >
          {PRIMARY_NAVIGATION.map((item) => {
            const active = isActivePath(pathname, item);
            const hasChildren = Boolean(item.children?.length);
            const isOpen = desktopOpen === item.label;
            const isPortal = item.href === "/portal";
            const isServices = item.label === "Services";

            if (!hasChildren) {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="font-sans"
                  style={{
                    color: isPortal ? "white" : active ? BRAND.accent : BRAND.dark,
                    textDecoration: "none",
                    padding: isPortal ? "10px 22px" : "8px 14px",
                    borderRadius: 999,
                    background: isPortal ? BRAND.accent : active ? BRAND.accentBg : "transparent",
                    boxShadow: isPortal ? `0 4px 24px ${BRAND.accent}33` : "none",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    if (isPortal) {
                      e.currentTarget.style.background = BRAND.accentLight;
                      e.currentTarget.style.transform = "translateY(-1px)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (isPortal) {
                      e.currentTarget.style.background = BRAND.accent;
                      e.currentTarget.style.transform = "translateY(0)";
                    }
                  }}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <div
                key={item.label}
                style={{ position: "relative" }}
                onMouseEnter={() => setDesktopOpen(item.label)}
                onMouseLeave={() => setDesktopOpen(null)}
              >
                <Link
                  href={item.href}
                  className="font-sans"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    color: active ? BRAND.accent : BRAND.dark,
                    textDecoration: "none",
                    padding: "8px 14px",
                    borderRadius: 999,
                    background: active ? BRAND.accentBg : "transparent",
                  }}
                >
                  {item.label}
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    style={{
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}
                  >
                    <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </Link>

                {isOpen && (
                  <div style={{ position: "absolute", top: "100%", left: 0, paddingTop: 12, width: isServices ? 300 : 280 }}>
                    <div
                      style={{
                        borderRadius: 18,
                        border: `1px solid ${BRAND.accentBorder}`,
                        background: "rgba(255,255,255,0.98)",
                        padding: "10px 0",
                        boxShadow: "0 18px 48px rgba(21,16,32,0.12)",
                        backdropFilter: "blur(16px)",
                        maxHeight: isServices ? "70vh" : undefined,
                        overflowY: isServices ? "auto" : undefined,
                      }}
                    >
                      {item.children?.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="font-sans"
                          style={{
                            display: "block",
                            padding: "12px 18px",
                            color: pathname === child.href ? BRAND.accent : BRAND.dark,
                            textDecoration: "none",
                            fontSize: 14,
                            fontWeight: pathname === child.href ? 600 : 500,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = BRAND.accentBg;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "transparent";
                          }}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button
          className="mobile-hamburger"
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ display: "none", background: "none", border: "none", cursor: "pointer", padding: 8, color: BRAND.dark }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
            {mobileOpen ? (
              <path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="mobile-menu font-sans"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            background: "white",
            borderBottom: "1px solid #eee",
            padding: "20px 32px",
          }}
        >
          {PRIMARY_NAVIGATION.map((item) => {
            const active = isActivePath(pathname, item);

            if (!item.children?.length) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: "block",
                    padding: "14px 0",
                    color: active ? BRAND.accent : BRAND.dark,
                    textDecoration: "none",
                    fontSize: 16,
                    fontWeight: 600,
                    borderBottom: "1px solid #f0f0f0",
                  }}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              );
            }

            const expanded = mobileExpanded === item.label;

            return (
              <div key={item.label} style={{ borderBottom: "1px solid #f0f0f0" }}>
                <button
                  type="button"
                  onClick={() => toggleAccordion(item.label)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 0",
                    background: "none",
                    border: "none",
                    color: active ? BRAND.accent : BRAND.dark,
                    fontSize: 16,
                    fontWeight: 600,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span>{item.label}</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    style={{
                      transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}
                  >
                    <path d="M3.5 5.25L7 8.75L10.5 5.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
                {expanded && (
                  <div style={{ paddingBottom: 12 }}>
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        style={{
                          display: "block",
                          padding: "10px 0 10px 14px",
                          color: pathname === child.href ? BRAND.accent : BRAND.muted,
                          textDecoration: "none",
                          fontSize: 15,
                          fontWeight: pathname === child.href ? 600 : 500,
                        }}
                        onClick={() => setMobileOpen(false)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </nav>
  );
}
