"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/dashboard/icons";
import { splitHref, type DashboardNavGroup, type DashboardNavItem } from "@/components/dashboard/navigation";
import { SignOutButton } from "@/components/portal/SignOutButton";
import { LABEL_TRANSITION, RAIL_ITEM, RailTooltip as Tooltip, labelStyle } from "@/components/dashboard/sidebar-parts";
import { LOGO_SRC } from "@/lib/constants";

export const SIDEBAR_EXPANDED = 264;
export const SIDEBAR_COLLAPSED = 72;

export type SidebarUser = {
  name: string;
  email: string | null;
  roleLabel: string;
};

type SidebarProps = {
  groups: DashboardNavGroup[];
  collapsed: boolean;
  pathname: string;
  activeSection: string | null;
  homeHref: string;
  user: SidebarUser;
  variant: "rail" | "drawer";
  onToggle?: () => void;
  onClose?: () => void;
  onNavigate?: () => void;
};

function isItemActive(item: DashboardNavItem, pathname: string, activeSection: string | null) {
  const { path } = splitHref(item.href);
  if (item.activePrefixes?.some((prefix) => pathname.startsWith(prefix))) return true;
  if (item.section) return pathname === path && activeSection === item.section;
  if (path === "/") return false;
  return pathname === path || pathname.startsWith(`${path}/`);
}

function initials(name: string) {
  const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "B";
}

export function Sidebar({ groups, collapsed, pathname, activeSection, homeHref, user, variant, onToggle, onClose, onNavigate }: SidebarProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ top: number; height: number; visible: boolean }>({ top: 0, height: 40, visible: false });
  const [indicatorReady, setIndicatorReady] = useState(false);
  const activeKey = groups.flatMap((group) => group.items).find((item) => isItemActive(item, pathname, activeSection))?.href ?? null;

  // The active pill is one element that glides between items instead of each item
  // toggling its own background — that glide is most of what makes the rail feel alive.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const measure = () => {
      const target = activeKey ? nav.querySelector<HTMLElement>(`[data-nav-key="${CSS.escape(activeKey)}"]`) : null;
      if (!target || nav.offsetHeight === 0) {
        setIndicator((current) => ({ ...current, visible: false }));
        return;
      }
      setIndicator({ top: target.offsetTop, height: target.offsetHeight, visible: true });
    };

    measure();
    // Re-measure when the nav appears or resizes (e.g. the drawer was display:none at
    // desktop width and becomes visible on mobile), otherwise the pill sits at 0.
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    // Skip the glide on first placement so the pill doesn't fly in from the top.
    const frame = requestAnimationFrame(() => setIndicatorReady(true));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [activeKey]);

  return (
    <div className="flex h-full w-full flex-col">
      {/* Brand. The logo is clipped from the left, so the collapsed rail shows the
          emblem and expanding reveals the wordmark as the width grows. */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-[14px]">
        <Link
          href={homeHref}
          onClick={onNavigate}
          aria-label="Brindavan Accounts portal home"
          className="focus-ring ml-[5px] block h-9 min-w-0 flex-1 overflow-hidden rounded-lg transition-[max-width] duration-300 ease-drawer"
          // 34px is exactly the emblem; the wordmark starts just past it.
          style={{ maxWidth: collapsed ? 34 : 220 }}
        >
          <Image src={LOGO_SRC} alt="" width={135} height={36} priority className="h-9 w-auto max-w-none" style={{ width: "auto", height: 36 }} />
        </Link>
        {variant === "drawer" ? (
          <button type="button" onClick={onClose} data-drawer-close className="focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-xl text-fg-muted transition-colors hover:bg-surface-3 hover:text-fg" aria-label="Close navigation">
            <Icon name="close" size={18} />
          </button>
        ) : null}
      </div>

      <nav ref={navRef} aria-label="Portal" className="relative mt-2 flex-1 px-[14px]">
        <span
          aria-hidden
          className={`absolute left-[14px] right-[14px] rounded-xl bg-primary-soft ${indicatorReady ? "transition-[transform,height,opacity] duration-300 ease-drawer" : ""}`}
          style={{ transform: `translateY(${indicator.top}px)`, height: indicator.height, top: 0, opacity: indicator.visible ? 1 : 0 }}
        >
          <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
        </span>

        {groups.map((group, groupIndex) => (
          <div key={group.label} className={groupIndex > 0 ? "mt-4" : ""}>
            <div className="relative flex h-8 items-center px-3">
              <span className={`font-sans text-2xs font-semibold uppercase tracking-[0.14em] text-fg-subtle ${LABEL_TRANSITION}`} style={labelStyle(collapsed)}>
                {group.label}
              </span>
              <span
                aria-hidden
                className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 bg-line-strong transition-opacity duration-200"
                style={{ opacity: collapsed ? 1 : 0 }}
              />
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === activeKey;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      data-nav-key={item.href}
                      aria-current={active ? "page" : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      onClick={onNavigate}
                      className={`${RAIL_ITEM} ${
                        active ? "text-primary-soft-fg dark:text-fg" : "text-fg-muted hover:bg-surface-3/70 hover:text-fg"
                      }`}
                    >
                      <Icon name={item.icon} className={`shrink-0 transition-colors duration-200 ${active ? "text-primary" : ""}`} />
                      <span className="min-w-0 flex-1 overflow-hidden">
                        <span className={`block whitespace-nowrap pl-3 ${LABEL_TRANSITION}`} style={labelStyle(collapsed)}>
                          {item.label}
                        </span>
                      </span>
                      <Tooltip label={item.label} show={collapsed} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-0.5 border-t border-line px-[14px] py-3">
        {variant === "rail" && onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!collapsed}
            aria-controls="dashboard-sidebar"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`${RAIL_ITEM} text-fg-muted hover:bg-surface-3/70 hover:text-fg`}
          >
            <Icon name="panel" className="shrink-0" />
            <span className="min-w-0 flex-1 overflow-hidden text-left">
              <span className={`flex items-center justify-between whitespace-nowrap pl-3 ${LABEL_TRANSITION}`} style={labelStyle(collapsed)}>
                Collapse
                <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-2xs font-medium text-fg-subtle">⌘B</kbd>
              </span>
            </span>
            <Tooltip label="Expand sidebar  ⌘B" show={collapsed} />
          </button>
        ) : null}

        <SignOutButton collapsed={collapsed} />

        <div className="group/item relative mt-2 flex items-center rounded-xl p-1.5" title={collapsed ? `${user.name} · ${user.roleLabel}` : undefined}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-solid font-sans text-xs font-semibold text-white">
            {initials(user.name)}
          </span>
          <span className="min-w-0 flex-1 overflow-hidden">
            <span className={`block whitespace-nowrap pl-3 ${LABEL_TRANSITION}`} style={labelStyle(collapsed)}>
              <span className="block truncate font-sans text-sm font-semibold text-fg">{user.name}</span>
              <span className="block truncate font-sans text-xs capitalize text-fg-subtle">{user.roleLabel}</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
