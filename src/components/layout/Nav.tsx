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

  const linkColor = (active: boolean) => (active ? BRAND.ink : "rgba(54,8,2,0.72)");

  return (
    <nav
      aria-label="Primary"
      style={{
        position: "fixed",
        top: scrolled ? 10 : 18,
        left: 0,
        right: 0,
        zIndex: 1000,
        padding: "0 14px",
        transition: "top 0.5s cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      <div
        style={{
          maxWidth: 1232,
          margin: "0 auto",
          padding: "8px 8px 8px 22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderRadius: mobileOpen ? 24 : 84,
          background: scrolled || mobileOpen ? "rgba(255,255,255,0.78)" : "rgba(255,255,255,0.5)",
          backdropFilter: "blur(20px) saturate(160%)",
          WebkitBackdropFilter: "blur(20px) saturate(160%)",
          boxShadow: scrolled ? "rgba(0,0,0,0.05) 0px -4px 16px 0px, inset 0 0 0 1px rgba(231,220,219,0.7)" : "inset 0 0 0 1px rgba(231,220,219,0.55)",
          transition: "background 0.5s cubic-bezier(0.22,1,0.36,1), box-shadow 0.5s, border-radius 0.3s ease",
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
          <Image src={LOGO_SRC} alt="Brindavan Accounts" width={120} height={40} style={{ height: 34, width: "auto" }} priority />
        </Link>
        <div
          className="desktop-nav"
          style={{ display: "flex", alignItems: "center", gap: 2, fontSize: 14, fontWeight: 450, letterSpacing: "0.03em" }}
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
                    position: "relative",
                    color: isPortal ? "white" : linkColor(active),
                    textDecoration: "none",
                    padding: isPortal ? "11px 18px" : "9px 12px",
                    marginLeft: isPortal ? 10 : 0,
                    borderRadius: isPortal ? 84 : 8,
                    fontWeight: isPortal || active ? 500 : 450,
                    background: isPortal ? BRAND.accent : "transparent",
                    transition: "background 0.25s, color 0.25s, box-shadow 0.4s",
                  }}
                  onMouseEnter={(e) => {
                    if (isPortal) {
                      e.currentTarget.style.background = BRAND.signal;
                      e.currentTarget.style.boxShadow = "rgba(247,59,32,0.1) 0px 8px 24px 0px, rgba(247,59,32,0.05) 0px 2px 8px 0px";
                    } else {
                      e.currentTarget.style.color = BRAND.accent;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (isPortal) {
                      e.currentTarget.style.background = BRAND.accent;
                      e.currentTarget.style.boxShadow = "none";
                    } else {
                      e.currentTarget.style.color = linkColor(active);
                    }
                  }}
                >
                  {item.label}
                  {active && !isPortal && <span aria-hidden className="nav-dot" />}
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
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    color: active || isOpen ? BRAND.ink : "rgba(54,8,2,0.72)",
                    textDecoration: "none",
                    padding: "9px 12px",
                    borderRadius: 8,
                    fontWeight: active ? 500 : 450,
                    transition: "color 0.2s",
                  }}
                >
                  {item.label}
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 12 12"
                    fill="none"
                    style={{ opacity: 0.6, transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s" }}
                  >
                    <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  {active && <span aria-hidden className="nav-dot" />}
                </Link>

                {isOpen && (
                  <div style={{ position: "absolute", top: "100%", left: -8, paddingTop: 14, width: isServices ? 300 : 272 }}>
                    <div
                      className="enter"
                      style={{
                        ["--enter-delay" as string]: "0ms",
                        animationDuration: "0.45s",
                        borderRadius: 16,
                        background: "rgba(255,255,255,0.92)",
                        backdropFilter: "blur(24px) saturate(160%)",
                        WebkitBackdropFilter: "blur(24px) saturate(160%)",
                        boxShadow: "rgba(247,59,32,0.1) 0px 8px 24px 0px, rgba(247,59,32,0.05) 0px 2px 8px 0px, inset 0 0 0 1px rgba(231,220,219,0.7)",
                        padding: 8,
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
                            padding: "10px 14px",
                            borderRadius: 8,
                            color: pathname === child.href ? BRAND.accent : BRAND.ink,
                            textDecoration: "none",
                            fontSize: 14,
                            fontWeight: pathname === child.href ? 500 : 450,
                            letterSpacing: "0.02em",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "rgba(247,59,32,0.05)";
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
          className="mobile-hamburger"
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ display: "none", background: "none", border: "none", cursor: "pointer", padding: 10, color: BRAND.ink }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            {mobileOpen ? (
              <path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            ) : (
              <path d="M4 9H20M4 15H20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="mobile-menu font-sans enter"
          style={{
            ["--enter-delay" as string]: "0ms",
            animationDuration: "0.45s",
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 14,
            right: 14,
            maxHeight: "calc(100svh - 100px)",
            overflowY: "auto",
            borderRadius: 16,
            background: "rgba(255,255,255,0.96)",
            backdropFilter: "blur(24px) saturate(160%)",
            WebkitBackdropFilter: "blur(24px) saturate(160%)",
            boxShadow: "rgba(247,59,32,0.1) 0px 8px 24px 0px, inset 0 0 0 1px rgba(231,220,219,0.7)",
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
  );
}
