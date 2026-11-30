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

  const pillItems = PRIMARY_NAVIGATION.filter((item) => item.href !== "/portal");
  const portalItem = PRIMARY_NAVIGATION.find((item) => item.href === "/portal");
  const onDark = pathname === "/" && !scrolled;

  return (
    <>
      {/* Top bar: logo + portal action (Jeton-style). */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          padding: "14px 16px",
          pointerEvents: "none",
        }}
      >
        <div style={{ maxWidth: 1232, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link
            href="/"
            style={{
              pointerEvents: "auto",
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
              padding: "8px 14px",
              borderRadius: 14,
              background: "rgba(255,255,255,0.82)",
              backdropFilter: "blur(16px) saturate(160%)",
              WebkitBackdropFilter: "blur(16px) saturate(160%)",
              boxShadow: scrolled ? "rgba(120,88,192,0.1) 0px 8px 24px 0px" : "none",
              transition: "box-shadow 0.4s",
            }}
          >
            <Image src={LOGO_SRC} alt="Brindavan Accounts" width={120} height={40} style={{ height: 30, width: "auto" }} priority />
          </Link>
          {portalItem && (
            <Link
              href={portalItem.href}
              className="font-sans"
              style={{
                pointerEvents: "auto",
                padding: "11px 18px",
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 500,
                letterSpacing: "0.03em",
                textDecoration: "none",
                color: onDark ? BRAND.accent : "#fff",
                background: onDark ? "#fff" : BRAND.accent,
                boxShadow: onDark ? "none" : "rgba(120,88,192,0.1) 0px 8px 24px 0px",
                transition: "background 0.3s, color 0.3s",
              }}
            >
              {portalItem.label}
            </Link>
          )}
        </div>
      </header>

      {/* Floating bottom pill navigation. */}
      <nav
        aria-label="Primary"
        style={{
          position: "fixed",
          bottom: 18,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 1000,
          maxWidth: "calc(100vw - 24px)",
        }}
      >
        <div
          className="nav-pill"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            padding: 5,
            borderRadius: 84,
            background: "rgba(120,88,192,0.94)",
            backdropFilter: "blur(16px) saturate(160%)",
            WebkitBackdropFilter: "blur(16px) saturate(160%)",
            boxShadow: "rgba(88,56,170,0.28) 0px 10px 30px 0px, inset 0 0 0 1px rgba(255,255,255,0.14)",
          }}
        >
          <Link
            href="/"
            aria-label="Home"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 38,
              height: 38,
              borderRadius: 84,
              background: pathname === "/" ? "rgba(255,255,255,0.22)" : "transparent",
              color: "#fff",
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M4 10.5L12 4l8 6.5V19a1 1 0 01-1 1h-4.5v-5.5h-5V20H5a1 1 0 01-1-1v-8.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </Link>

          <div className="desktop-nav" style={{ display: "flex", alignItems: "center", gap: 0, fontSize: 14, fontWeight: 450, letterSpacing: "0.03em" }}>
            {pillItems
              .filter((item) => item.href !== "/")
              .map((item) => {
                const active = isActivePath(pathname, item);
                const hasChildren = Boolean(item.children?.length);
                const isOpen = desktopOpen === item.label;
                const isServices = item.label === "Services";
                const linkStyle = {
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  color: "#fff",
                  textDecoration: "none",
                  padding: "10px 14px",
                  borderRadius: 84,
                  fontWeight: active ? 500 : 450,
                  background: active || isOpen ? "rgba(255,255,255,0.18)" : "transparent",
                  transition: "background 0.25s",
                } as const;

                if (!hasChildren) {
                  return (
                    <Link key={item.label} href={item.href} className="font-sans" style={linkStyle}>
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
                    <Link href={item.href} className="font-sans" style={linkStyle}>
                      {item.label}
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 12 12"
                        fill="none"
                        style={{ opacity: 0.8, transform: isOpen ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.25s" }}
                      >
                        <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </Link>

                    {isOpen && (
                      <div style={{ position: "absolute", bottom: "100%", left: "50%", transform: "translateX(-50%)", paddingBottom: 14, width: isServices ? 300 : 272 }}>
                        <div
                          className="enter"
                          style={{
                            ["--enter-delay" as string]: "0ms",
                            animationDuration: "0.45s",
                            borderRadius: 16,
                            background: "rgba(255,255,255,0.95)",
                            backdropFilter: "blur(24px) saturate(160%)",
                            WebkitBackdropFilter: "blur(24px) saturate(160%)",
                            boxShadow: "rgba(120,88,192,0.16) 0px 12px 32px 0px, inset 0 0 0 1px rgba(229,220,241,0.8)",
                            padding: 8,
                            maxHeight: isServices ? "62vh" : undefined,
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
                                padding: "10px 14px",
                                borderRadius: 8,
                                color: pathname === child.href ? BRAND.accent : BRAND.ink,
                                textDecoration: "none",
                                fontSize: 14,
                                fontWeight: pathname === child.href ? 500 : 450,
                                letterSpacing: "0.02em",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = "rgba(120,88,192,0.07)";
                                e.currentTarget.style.color = BRAND.accent;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = "transparent";
                                e.currentTarget.style.color = pathname === child.href ? BRAND.accent : BRAND.ink;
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
            className="mobile-hamburger font-sans"
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              display: "none",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "10px 18px 10px 12px",
              color: "#fff",
              fontSize: 14,
              fontWeight: 500,
              letterSpacing: "0.03em",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                {mobileOpen ? (
                  <path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                ) : (
                  <path d="M4 9H20M4 15H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                )}
              </svg>
              Menu
            </span>
          </button>
        </div>

        {mobileOpen && (
          <div
            id="mobile-menu"
            className="mobile-menu font-sans enter"
            style={{
              ["--enter-delay" as string]: "0ms",
              animationDuration: "0.45s",
              position: "fixed",
              bottom: 76,
              left: 12,
              right: 12,
              maxHeight: "calc(100svh - 120px)",
              overflowY: "auto",
              borderRadius: 20,
              background: "rgba(255,255,255,0.97)",
              backdropFilter: "blur(24px) saturate(160%)",
              WebkitBackdropFilter: "blur(24px) saturate(160%)",
              boxShadow: "rgba(120,88,192,0.18) 0px 12px 32px 0px, inset 0 0 0 1px rgba(229,220,241,0.8)",
              padding: "8px 22px 18px",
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
                      color: active ? BRAND.accent : BRAND.ink,
                      textDecoration: "none",
                      fontSize: 24,
                      fontWeight: 500,
                      borderBottom: `1px solid ${BRAND.sand}`,
                    }}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                );
              }

              const expanded = mobileExpanded === item.label;

              return (
                <div key={item.label} style={{ borderBottom: `1px solid ${BRAND.sand}` }}>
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
                      color: active ? BRAND.accent : BRAND.ink,
                      fontSize: 24,
                      fontWeight: 500,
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
                      style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s" }}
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
                            padding: "9px 0 9px 2px",
                            color: pathname === child.href ? BRAND.accent : BRAND.muted,
                            textDecoration: "none",
                            fontSize: 16,
                            fontWeight: pathname === child.href ? 500 : 450,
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
    </>
  );
}
