"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DEMO_CLIENT, DEMO_TICKETS, DEMO_UPLOADS, MASTER_FOLDERS, type PortalTicket, type PortalUpload } from "@/data/portal";
import { LOGO_SRC } from "@/lib/constants";
import { PIcon, type PIconName } from "./icons";
import { ToastProvider, btn, openAssistant, useToast } from "./ui";
import { Overview } from "./sections/Overview";
import { MasterFiles } from "./sections/MasterFiles";
import { ClientUploads } from "./sections/ClientUploads";
import { Support } from "./sections/Support";
import { Compliance } from "./sections/Compliance";
import { Account } from "./sections/Account";

export type SectionId = "overview" | "files" | "uploads" | "support" | "compliance" | "account";

const NAV: { id: SectionId; label: string; icon: PIconName; group: string }[] = [
  { id: "overview", label: "Overview", icon: "home", group: "Workspace" },
  { id: "files", label: "Master Files", icon: "folder", group: "Workspace" },
  { id: "uploads", label: "Client Uploads", icon: "upload", group: "Workspace" },
  { id: "support", label: "Support", icon: "ticket", group: "Help" },
  { id: "compliance", label: "Compliance Dates", icon: "calendar", group: "Help" },
  { id: "account", label: "Account & Security", icon: "shield", group: "Settings" },
];

const TITLES: Record<SectionId, string> = {
  overview: "Overview",
  files: "Master Files",
  uploads: "Client Uploads",
  support: "Support",
  compliance: "Compliance Dates",
  account: "Account & Security",
};

export type PortalState = {
  uploads: PortalUpload[];
  setUploads: React.Dispatch<React.SetStateAction<PortalUpload[]>>;
  tickets: PortalTicket[];
  setTickets: React.Dispatch<React.SetStateAction<PortalTicket[]>>;
  go: (id: SectionId, extra?: string) => void;
  folderId: string | null;
  setFolderId: (id: string | null) => void;
  query: string;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function PortalApp() {
  return (
    <ToastProvider>
      <PortalInner />
    </ToastProvider>
  );
}

function PortalInner() {
  const toast = useToast();
  const [section, setSection] = useState<SectionId>("overview");
  const [folderId, setFolderId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const [query, setQuery] = useState("");
  const [uploads, setUploads] = useState(DEMO_UPLOADS);
  const [tickets, setTickets] = useState(DEMO_TICKETS);

  useEffect(() => {
    const fromHash = () => {
      const [id, extra] = window.location.hash.replace("#", "").split("/");
      if (NAV.some((n) => n.id === id)) {
        setSection(id as SectionId);
        setFolderId(id === "files" && extra ? extra : null);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const go = useCallback((id: SectionId, extra?: string) => {
    setSection(id);
    setFolderId(id === "files" ? (extra ?? null) : null);
    setDrawer(false);
    setMenu(false);
    window.history.replaceState(null, "", `#${id}${extra ? `/${extra}` : ""}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openTickets = tickets.filter((t) => t.status === "Open").length;
  const fileCount = MASTER_FOLDERS.reduce((n, f) => n + f.files.length, 0);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return MASTER_FOLDERS.flatMap((f) => f.files.filter((x) => x.name.toLowerCase().includes(q)).map((x) => ({ folder: f, file: x }))).slice(0, 6);
  }, [query]);

  const state: PortalState = { uploads, setUploads, tickets, setTickets, go, folderId, setFolderId: (id) => go("files", id ?? undefined), query };

  const sidebar = (
    <nav aria-label="Portal" className="flex min-h-full flex-col">
      <Link href="/" className="mx-1 inline-flex w-fit items-center rounded-[12px] bg-white px-3 py-2 ring-1 ring-[#EEE6F8]">
        <Image src={LOGO_SRC} alt="Brindavan Accounts" width={130} height={34} className="h-7 w-auto" style={{ width: "auto" }} priority />
      </Link>

      <div className="mt-5 rounded-[16px] bg-gradient-to-br from-[#6747B3] to-[#8A58D0] p-3.5 text-white short:mt-3 short:p-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-white/15 text-[14px] font-bold ring-1 ring-white/25">{initials(DEMO_CLIENT.company)}</span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold leading-tight">{DEMO_CLIENT.company}</p>
            <p className="mt-0.5 text-[11.5px] text-white/70 short:hidden">UEN {DEMO_CLIENT.uen}</p>
          </div>
        </div>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold short:mt-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7CF0B0]" /> Demo data · preview only
        </p>
      </div>

      <div className="mt-5 flex-1 space-y-5 short:mt-3 short:space-y-2.5">
        {["Workspace", "Help", "Settings"].map((group) => (
          <div key={group}>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9D93B0]">{group}</p>
            <ul className="mt-1.5 space-y-0.5">
              {NAV.filter((n) => n.group === group).map((n) => {
                const active = section === n.id;
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => go(n.id)}
                      aria-current={active ? "page" : undefined}
                      className={`group flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left text-[14px] font-semibold transition short:py-1.5 ${
                        active ? "bg-[#F1EAFD] text-[#5A3BA8]" : "text-[#4B3F63] hover:bg-[#F8F4FD] hover:text-[#5A3BA8]"
                      }`}
                    >
                      <span className={`grid h-8 w-8 place-items-center rounded-[10px] transition short:h-7 short:w-7 ${active ? "bg-[#6747B3] text-white shadow-[0_6px_14px_-6px_rgba(103,71,179,0.8)]" : "bg-[#F4EEFC] text-[#6747B3]"}`}>
                        <PIcon name={n.icon} size={17} />
                      </span>
                      <span className="flex-1">{n.label}</span>
                      {n.id === "support" && openTickets > 0 && <span className="rounded-full bg-[#D060D0] px-2 py-0.5 text-[11px] font-bold text-white">{openTickets}</span>}
                      {n.id === "files" && <span className="text-[12px] font-semibold text-[#9D93B0]">{fileCount}</span>}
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
            <p className="text-[12px] text-[#64567A]">Ask the Brindavan assistant</p>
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

      {/* Desktop sidebar */}
      <aside className="scrollbar-thin fixed inset-y-3 left-3 z-30 hidden w-[264px] overflow-y-auto rounded-[24px] bg-white/80 p-4 shadow-[0_20px_50px_-30px_rgba(103,71,179,0.45)] ring-1 ring-[#EEE6F8] backdrop-blur-xl lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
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
              <p className="hidden text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#9D93B0] sm:block">Client portal</p>
              <p className="truncate text-[15px] font-semibold leading-tight text-[#22113D]">{TITLES[section]}</p>
            </div>

            <div className="relative ml-auto hidden w-full max-w-[340px] md:block">
              <PIcon name="search" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9D93B0]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your documents"
                aria-label="Search your documents"
                className="w-full rounded-[12px] bg-[#F6F2FC] py-2 pl-9 pr-3 text-[14px] text-[#22113D] ring-1 ring-transparent placeholder:text-[#9D93B0] focus:bg-white focus:outline-none focus:ring-[#7858C0]"
              />
              {query.trim().length >= 2 && (
                <div className="cp-pop absolute left-0 right-0 top-[calc(100%+6px)] overflow-hidden rounded-[14px] bg-white shadow-xl ring-1 ring-[#EEE6F8]">
                  {searchResults.length === 0 ? (
                    <p className="px-4 py-3 text-[13px] text-[#64567A]">No documents match &ldquo;{query}&rdquo;.</p>
                  ) : (
                    searchResults.map(({ folder, file }) => (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => {
                          setQuery("");
                          go("files", folder.id);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-[#F8F4FD]"
                      >
                        <PIcon name="file" size={16} className="text-[#7858C0]" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-semibold">{file.name}</span>
                          <span className="block text-[12px] text-[#9D93B0]">{folder.name}</span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="relative ml-auto md:ml-2">
              <button type="button" className={`${btn.icon} relative`} aria-label="Notifications" onClick={() => setBell((b) => !b)}>
                <PIcon name="bell" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#D060D0] ring-2 ring-white" />
              </button>
              {bell && (
                <div className="cp-pop absolute right-0 top-[calc(100%+8px)] w-[300px] rounded-[16px] bg-white p-2 shadow-xl ring-1 ring-[#EEE6F8]">
                  {[
                    { t: "New reply on BR-1042", s: "Brindavan · 3 Dec", go: () => go("support") },
                    { t: "Form C-S YA2026 added", s: "Tax Master · 21 Nov", go: () => go("files", "tax") },
                    { t: "GST F5 due 31 Jan", s: "Compliance · in 58 days", go: () => go("compliance") },
                  ].map((n) => (
                    <button key={n.t} type="button" onClick={() => { setBell(false); n.go(); }} className="flex w-full flex-col rounded-[10px] px-3 py-2.5 text-left hover:bg-[#F8F4FD]">
                      <span className="text-[13.5px] font-semibold">{n.t}</span>
                      <span className="text-[12px] text-[#9D93B0]">{n.s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button type="button" onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-[12px] py-1 pl-1 pr-2 transition hover:bg-[#F4EEFC]" aria-label="Account menu" aria-expanded={menu}>
                <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#22113D] text-[13px] font-bold text-white">{initials(DEMO_CLIENT.contact)}</span>
                <span className="hidden text-left sm:block">
                  <span className="block text-[13.5px] font-semibold leading-tight">{DEMO_CLIENT.contact}</span>
                  <span className="block text-[11.5px] text-[#9D93B0]">Client</span>
                </span>
              </button>
              {menu && (
                <div className="cp-pop absolute right-0 top-[calc(100%+8px)] w-[220px] rounded-[16px] bg-white p-1.5 shadow-xl ring-1 ring-[#EEE6F8]">
                  <button type="button" onClick={() => go("account")} className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13.5px] font-semibold hover:bg-[#F8F4FD]">
                    <PIcon name="user" size={17} className="text-[#7858C0]" /> Account & security
                  </button>
                  <Link href="/" className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13.5px] font-semibold hover:bg-[#F8F4FD]">
                    <PIcon name="globe" size={17} className="text-[#7858C0]" /> Back to website
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      toast("Demo: signing out would end your session here.");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13.5px] font-semibold text-[#B42318] hover:bg-[#FDECEC]"
                  >
                    <PIcon name="logout" size={17} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="relative mx-auto max-w-[1180px] px-3 pb-28 pt-6 sm:px-5 lg:pb-16" key={section + (folderId ?? "")}>
          <div className="cp-enter">
            {section === "overview" && <Overview state={state} />}
            {section === "files" && <MasterFiles state={state} />}
            {section === "uploads" && <ClientUploads state={state} />}
            {section === "support" && <Support state={state} />}
            {section === "compliance" && <Compliance />}
            {section === "account" && <Account />}
          </div>
        </main>
      </div>
    </div>
  );
}
