"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { LOGO_SRC } from "@/lib/constants";
import { PIcon, type PIconName } from "@/components/client-portal/icons";
import { btn, openAssistant } from "@/components/client-portal/ui";

export type NavItem<S extends string> = { id: S; label: string; icon: PIconName; group: string; badge?: string | number };

export function initials(text: string) {
  return text
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export async function signOut() {
  await fetch("/api/portal/session", { method: "DELETE" }).catch(() => null);
  window.location.assign("/portal/login");
}

/** Hash-based section routing (#files, #uploads …) so the browser back button and Vani links work. */
export function useSection<S extends string>(ids: readonly S[], fallback: S) {
  const [section, setSection] = useState<S>(fallback);
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.replace("#", "").split("/")[0] as S;
      setSection(ids.includes(id) ? id : fallback);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [ids, fallback]);
  const go = useCallback((id: S) => {
    window.history.pushState(null, "", `#${id}`);
    setSection(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  return [section, go] as const;
}

type ShellProps<S extends string> = {
  areaLabel: string;
  nav: NavItem<S>[];
  groups: string[];
  section: S;
  go: (id: S) => void;
  title: string;
  card: { title: string; subtitle: string; chip: string };
  user: { name: string; role: string };
  children: ReactNode;
};

export function Shell<S extends string>({ areaLabel, nav, groups, section, go, title, card, user, children }: ShellProps<S>) {
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);

  const sidebar = (
    <nav aria-label={areaLabel} className="flex min-h-full flex-col">
      <Link href="/" className="mx-1 inline-flex w-fit items-center rounded-[12px] bg-white px-3 py-2 ring-1 ring-[#EEE6F8]">
        <Image src={LOGO_SRC} alt="Brindavan Accounts" width={130} height={34} className="h-7 w-auto" style={{ width: "auto" }} priority />
      </Link>

      <div className="mt-5 rounded-[16px] bg-gradient-to-br from-[#6747B3] to-[#8A58D0] p-3.5 text-white short:mt-3 short:p-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-white/15 text-[14px] font-bold ring-1 ring-white/25">{initials(card.title)}</span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold leading-tight" title={card.title}>
              {card.title}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] text-white/70 short:hidden">{card.subtitle}</p>
          </div>
        </div>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold short:mt-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7CF0B0]" /> {card.chip}
        </p>
      </div>

      <div className="mt-5 flex-1 space-y-5 short:mt-3 short:space-y-2.5">
        {groups.map((group) => (
          <div key={group}>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9D93B0]">{group}</p>
            <ul className="mt-1.5 space-y-0.5">
              {nav
                .filter((n) => n.group === group)
                .map((n) => {
                  const active = section === n.id;
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setDrawer(false);
                          go(n.id);
                        }}
                        aria-current={active ? "page" : undefined}
                        className={`group flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left text-[14px] font-semibold transition short:py-1.5 ${
                          active ? "bg-[#F1EAFD] text-[#5A3BA8]" : "text-[#4B3F63] hover:bg-[#F8F4FD] hover:text-[#5A3BA8]"
                        }`}
                      >
                        <span
                          className={`grid h-8 w-8 place-items-center rounded-[10px] transition short:h-7 short:w-7 ${
                            active ? "bg-[#6747B3] text-white shadow-[0_6px_14px_-6px_rgba(103,71,179,0.8)]" : "bg-[#F4EEFC] text-[#6747B3]"
                          }`}
                        >
                          <PIcon name={n.icon} size={17} />
                        </span>
                        <span className="flex-1">{n.label}</span>
                        {n.badge !== undefined && n.badge !== 0 && n.badge !== "" && <span className="text-[12px] font-semibold text-[#9D93B0]">{n.badge}</span>}
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-[16px] bg-[#F7F2FD] p-3.5 ring-1 ring-[#EEE6F8] short:mt-3 short:p-3">
        <div className="flex items-center gap-2.5 short:hidden">
          <Image src="/media/portal/assistant-128.webp" alt="" width={40} height={40} className="h-10 w-10" />
          <div>
            <p className="text-[13.5px] font-semibold text-[#22113D]">Need help?</p>
            <p className="text-[12px] text-[#64567A]">Ask Vani, the Brindavan assistant</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 short:mt-0">
          <button type="button" className={`${btn.primary} !px-2 !py-2 !text-[12.5px]`} onClick={() => openAssistant("support")}>
            Chat with us
          </button>
          <button type="button" className={`${btn.secondary} !px-2 !py-2 !text-[12.5px]`} onClick={() => openAssistant("booking")}>
            Book a call
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="cp-root min-h-dvh bg-[#F6F2FC] font-sans text-[#22113D]">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#D060D0]/10 blur-[90px]" />
        <div className="absolute -left-32 bottom-0 h-[460px] w-[460px] rounded-full bg-[#7858C0]/10 blur-[90px]" />
      </div>

      <aside className="scrollbar-thin fixed inset-y-3 left-3 z-30 hidden w-[264px] overflow-y-auto rounded-[24px] bg-white/80 p-4 shadow-[0_20px_50px_-30px_rgba(103,71,179,0.45)] ring-1 ring-[#EEE6F8] backdrop-blur-xl lg:block">
        {sidebar}
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-[1050] bg-[#22113D]/40 backdrop-blur-[2px] lg:hidden" onClick={() => setDrawer(false)}>
          <aside className="cp-slide h-full w-[290px] max-w-[86vw] overflow-y-auto bg-white p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="relative lg:pl-[284px]">
        <header className="sticky top-0 z-20 px-3 pt-3 sm:px-5">
          <div className="flex items-center gap-2 rounded-[18px] bg-white/75 px-3 py-2.5 shadow-[0_10px_30px_-24px_rgba(103,71,179,0.6)] ring-1 ring-[#EEE6F8] backdrop-blur-xl sm:px-4">
            <button type="button" className={`${btn.icon} lg:hidden`} onClick={() => setDrawer(true)} aria-label="Open menu">
              <PIcon name="menu" />
            </button>
            <div className="min-w-0">
              <p className="hidden text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#9D93B0] sm:block">{areaLabel}</p>
              <p className="truncate text-[15px] font-semibold leading-tight text-[#22113D]">{title}</p>
            </div>

            <div className="relative ml-auto">
              <button type="button" onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-[12px] py-1 pl-1 pr-2 transition hover:bg-[#F4EEFC]" aria-label="Account menu" aria-expanded={menu}>
                <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#22113D] text-[13px] font-bold text-white">{initials(user.name) || "B"}</span>
                <span className="hidden max-w-[220px] text-left sm:block">
                  <span className="block truncate text-[13.5px] font-semibold leading-tight">{user.name}</span>
                  <span className="block text-[11.5px] text-[#9D93B0]">{user.role}</span>
                </span>
              </button>
              {menu && (
                <div className="cp-pop absolute right-0 top-[calc(100%+8px)] w-[230px] rounded-[16px] bg-white p-1.5 shadow-xl ring-1 ring-[#EEE6F8]">
                  <Link href="/" className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13.5px] font-semibold hover:bg-[#F8F4FD]">
                    <PIcon name="globe" size={17} className="text-[#7858C0]" /> Back to website
                  </Link>
                  <button type="button" onClick={signOut} className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13.5px] font-semibold text-[#B42318] hover:bg-[#FDECEC]">
                    <PIcon name="logout" size={17} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="relative mx-auto max-w-[1180px] px-3 pb-28 pt-6 sm:px-5 lg:pb-16" key={section}>
          <div className="cp-enter">{children}</div>
        </main>
      </div>
    </div>
  );
}

/** Greeting by Singapore time (SGT), whatever the viewer's own time zone: morning before 12, afternoon 12–6 pm, evening after 6 pm. */
export function greeting(now = new Date()) {
  const h = Number(new Intl.DateTimeFormat("en-SG", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Singapore" }).format(now)) % 24;
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Same greeting, re-checked every minute so it changes by itself while the page stays open. */
export function useGreeting() {
  const [text, setText] = useState(() => greeting());
  useEffect(() => {
    const t = setInterval(() => setText(greeting()), 60_000);
    return () => clearInterval(t);
  }, []);
  return text;
}

export function StatCard({ label, value, note, icon, onClick }: { label: string; value: string; note: string; icon: PIconName; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group rounded-[20px] bg-white p-4 text-left shadow-[0_1px_0_rgba(34,17,61,0.04),0_12px_32px_-18px_rgba(103,71,179,0.28)] ring-1 ring-[#EEE6F8] transition hover:-translate-y-0.5 hover:ring-[#D8C8F2] sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[13px] font-semibold text-[#64567A]">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-[#F4EEFC] text-[#6747B3] transition group-hover:bg-[#6747B3] group-hover:text-white">
          <PIcon name={icon} size={17} />
        </span>
      </div>
      <p className="mt-3 text-[30px] font-semibold leading-none tracking-[-0.02em] text-[#22113D]">{value}</p>
      <p className="mt-1.5 text-[12.5px] text-[#9D93B0]">{note}</p>
    </button>
  );
}
