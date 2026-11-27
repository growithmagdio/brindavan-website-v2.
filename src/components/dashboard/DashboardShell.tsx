"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/dashboard/icons";
import { getBreadcrumbs, splitHref, type DashboardNavGroup } from "@/components/dashboard/navigation";
import { SIDEBAR_COLLAPSED, SIDEBAR_EXPANDED, Sidebar, type SidebarUser } from "@/components/dashboard/Sidebar";
import { ThemeToggle } from "@/components/dashboard/ThemeToggle";
import { SIDEBAR_COOKIE } from "@/components/dashboard/shell-config";
import { useActiveSection } from "@/hooks/useActiveSection";


type DashboardShellProps = {
  groups: DashboardNavGroup[];
  user: SidebarUser;
  isStaff: boolean;
  homeHref: string;
  initialCollapsed: boolean;
  children: ReactNode;
};

function isTypingTarget(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  return Boolean(element && (element.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName)));
}

export function DashboardShell({ groups, user, isStaff, homeHref, initialCollapsed, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const sectionIds = useMemo(
    () =>
      groups
        .flatMap((group) => group.items)
        .filter((item) => item.section && splitHref(item.href).path === pathname)
        .map((item) => item.section as string),
    [groups, pathname],
  );
  const activeSection = useActiveSection(sectionIds, sectionIds.length > 0);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      document.cookie = `${SIDEBAR_COOKIE}=${next ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`;
      return next;
    });
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // ⌘B / Ctrl+B toggles the rail on desktop and the drawer on smaller screens.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b" && !isTypingTarget(event.target)) {
        event.preventDefault();
        if (window.matchMedia("(min-width: 1024px)").matches) toggleCollapsed();
        else setDrawerOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleCollapsed]);

  // Close the drawer when the route changes (adjusting state during render, not in an effect).
  const [drawerPath, setDrawerPath] = useState(pathname);
  if (drawerPath !== pathname) {
    setDrawerPath(pathname);
    setDrawerOpen(false);
  }

  // Crossing into desktop width while the drawer is open would leave the body
  // scroll-locked behind a display:none drawer, so close it on that transition.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setDrawerOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  // Drawer: lock page scroll, move focus inside, close on Escape, keep Tab inside.
  useEffect(() => {
    if (!drawerOpen) return;
    const drawer = drawerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawer?.querySelector<HTMLElement>("[data-drawer-close]")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDrawer();
        return;
      }
      if (event.key !== "Tab" || !drawer) return;
      const focusable = Array.from(drawer.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeDrawer, drawerOpen]);

  const breadcrumbs = getBreadcrumbs(pathname, isStaff);
  const shellStyle = { "--sidebar-w": `${collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED}px` } as CSSProperties;

  return (
    <div style={shellStyle} className="min-h-dvh bg-canvas font-sans text-fg">
      <a
        href="#main"
        className="focus-ring fixed left-3 top-3 z-[60] -translate-y-20 rounded-lg bg-primary-solid px-3 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* Desktop rail. Width animates; the content column's padding animates in lockstep. */}
      <aside
        id="dashboard-sidebar"
        aria-label="Sidebar"
        className="fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-w)] border-r border-line bg-surface-2 transition-[width] duration-300 ease-drawer dark:bg-canvas lg:block"
      >
        <Sidebar
          groups={groups}
          collapsed={collapsed}
          pathname={pathname}
          activeSection={activeSection}
          homeHref={homeHref}
          user={user}
          variant="rail"
          onToggle={toggleCollapsed}
        />
      </aside>

      {/* Mobile drawer: always mounted so it can slide both ways; `invisible` takes it
          out of the tab order once the slide-out finishes. */}
      <div className="lg:hidden">
        <div
          aria-hidden
          onClick={closeDrawer}
          className={`fixed inset-0 z-40 bg-[rgb(10_8_16/0.45)] backdrop-blur-[2px] transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          className={`fixed inset-y-0 left-0 z-50 w-[min(19rem,86vw)] border-r border-line bg-surface shadow-elev-3 transition-[transform,visibility] duration-300 ease-drawer ${
            drawerOpen ? "visible translate-x-0" : "invisible -translate-x-full"
          }`}
        >
          <Sidebar
            groups={groups}
            collapsed={false}
            pathname={pathname}
            activeSection={activeSection}
            homeHref={homeHref}
            user={user}
            variant="drawer"
            onClose={closeDrawer}
            onNavigate={() => {
              setDrawerOpen(false);
              // The clicked link becomes invisible; hand focus to the content instead of <body>.
              requestAnimationFrame(() => document.getElementById("main")?.focus({ preventScroll: true }));
            }}
          />
        </div>
      </div>

      <div className="transition-[padding] duration-300 ease-drawer lg:pl-[var(--sidebar-w)]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-canvas/80 px-4 backdrop-blur-xl backdrop-saturate-150 sm:px-6 lg:px-8">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
            className="focus-ring -ml-1 grid h-9 w-9 place-items-center rounded-xl text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg lg:hidden"
          >
            <Icon name="menu" />
          </button>

          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="flex items-center gap-1.5 text-sm">
              {breadcrumbs.map((crumb, index) => {
                const last = index === breadcrumbs.length - 1;
                return (
                  <li key={crumb} className={`flex min-w-0 items-center gap-1.5 ${last ? "" : "hidden sm:flex"}`}>
                    {index > 0 ? <Icon name="chevronRight" size={14} className="hidden shrink-0 text-fg-subtle sm:block" /> : null}
                    <span aria-current={last ? "page" : undefined} className={`truncate ${last ? "font-semibold text-fg" : "text-fg-subtle"}`}>
                      {crumb}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-fg-muted md:inline-flex">
              <Icon name="lock" size={13} className="text-success" />
              Encrypted session
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main id="main" tabIndex={-1} className="outline-none">
          <div className="mx-auto w-full max-w-[1360px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
            <div className="xl:[--portal-workspace-height:min(44rem,calc(100dvh-11rem))]">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
