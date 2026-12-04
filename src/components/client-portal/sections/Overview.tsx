"use client";

import Image from "next/image";
import { DEMO_ACTIVITY, DEMO_CLIENT, MASTER_FOLDERS, PORTAL_COPY } from "@/data/portal";
import { CONTACT_PAGE_DETAILS } from "@/lib/contact";
import { daysUntil, deadlinesFor } from "@/lib/portal-compliance";
import { PIcon, type PIconName } from "../icons";
import { Badge, Panel, SGT, btn, formatDate, openAssistant } from "../ui";
import type { PortalState } from "../PortalApp";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-SG", { hour: "numeric", hour12: false, timeZone: SGT }).format(new Date()));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function Overview({ state }: { state: PortalState }) {
  const { go, uploads, tickets } = state;
  const upcoming = deadlinesFor(DEMO_CLIENT.financialYearEnd, { gst: DEMO_CLIENT.gstRegistered }).filter((e) => daysUntil(e.date) >= 0);
  const next = upcoming[0];
  const files = MASTER_FOLDERS.reduce((n, f) => n + f.files.length, 0);
  const month = new Intl.DateTimeFormat("en-SG", { month: "long", year: "numeric", timeZone: SGT }).format(new Date());
  const openTickets = tickets.filter((t) => t.status === "Open").length;

  const stats: { label: string; value: string; note: string; icon: PIconName; onClick: () => void }[] = [
    { label: "Documents shared", value: String(files), note: `in ${MASTER_FOLDERS.length} folders`, icon: "folder", onClick: () => go("files") },
    { label: "Your uploads", value: String(uploads.length), note: `${uploads.filter((u) => u.status !== "Filed").length} being processed`, icon: "upload", onClick: () => go("uploads") },
    { label: "Open tickets", value: String(openTickets), note: openTickets ? "awaiting replies" : "all resolved", icon: "ticket", onClick: () => go("support") },
    { label: "Next deadline", value: next ? `${daysUntil(next.date)}d` : "-", note: next ? next.label.replace("GST submission - ", "GST ") : "nothing due", icon: "calendar", onClick: () => go("compliance") },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-[26px] bg-[#F4EEFC] ring-1 ring-[#EEE6F8]">
        <Image src="/media/portal/workspace-1920.webp" alt="" fill priority sizes="(min-width:1024px) 1180px, 100vw" className="object-cover object-right opacity-95 max-md:opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F4EEFC] via-[#F4EEFC]/85 to-transparent md:via-[#F4EEFC]/60" />
        <div className="relative max-w-[560px] px-6 py-8 sm:px-9 sm:py-10">
          <p className="eyebrow !text-[13px]">{month}</p>
          <h1 className="mt-3 text-[clamp(1.9rem,3.4vw,3rem)] font-medium leading-[1.02] tracking-[-0.015em] text-[#22113D]">
            {greeting()}, <span className="text-gradient-brand">{DEMO_CLIENT.contact.split(" ")[0]}</span>
          </h1>
          <p className="mt-3 text-[15.5px] leading-[1.55] text-[#4B3F63]">
            Everything for <strong className="font-semibold text-[#22113D]">{DEMO_CLIENT.company}</strong> in one secure place: your company documents, your uploads, your tickets and your
            filing dates.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button type="button" className={btn.primary} onClick={() => go("uploads")}>
              <PIcon name="upload" size={17} /> Upload documents
            </button>
            <button type="button" className={btn.secondary} onClick={() => go("files")}>
              <PIcon name="folder" size={17} /> Open Master Files
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={s.onClick}
            className="cp-enter group rounded-[20px] bg-white p-4 text-left ring-1 ring-[#EEE6F8] transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-22px_rgba(103,71,179,0.55)] sm:p-5"
            style={{ animationDelay: `${80 + i * 60}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#64567A]">{s.label}</span>
              <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-[#F4EEFC] text-[#6747B3] transition group-hover:bg-[#6747B3] group-hover:text-white">
                <PIcon name={s.icon} size={17} />
              </span>
            </div>
            <p className="tnum mt-3 text-[30px] font-semibold leading-none tracking-[-0.02em] text-[#22113D]">{s.value}</p>
            <p className="mt-1.5 truncate text-[12.5px] text-[#9D93B0]">{s.note}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <Panel className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold">Coming up</h2>
            <button type="button" className={btn.ghost} onClick={() => go("compliance")}>
              All dates <PIcon name="arrowRight" size={15} />
            </button>
          </div>
          <ul className="mt-3 divide-y divide-[#F1ECF7]">
            {upcoming.slice(0, 5).map((e) => {
              const d = daysUntil(e.date);
              return (
                <li key={e.key} className="flex items-center gap-3.5 py-3">
                  <span className="grid w-12 shrink-0 place-items-center rounded-[12px] bg-[#F4EEFC] py-1.5 text-center">
                    <span className="text-[10.5px] font-bold uppercase text-[#7858C0]">{formatDate(e.date, { month: "short" })}</span>
                    <span className="tnum text-[18px] font-semibold leading-none text-[#22113D]">{formatDate(e.date, { day: "numeric" })}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold">{e.label}</span>
                    <span className="block text-[12.5px] text-[#9D93B0]">
                      {e.authority} · {e.cycle}
                    </span>
                  </span>
                  <Badge tone={d <= 30 ? "amber" : "violet"}>{d === 0 ? "Today" : `${d} days`}</Badge>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold">Recent activity</h2>
          <ol className="relative mt-4 space-y-4 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-[#EEE6F8]">
            {DEMO_ACTIVITY.map((a) => (
              <li key={a.text} className="relative flex gap-3.5 pl-0">
                <span className="relative z-[1] mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-[3px] border-white bg-[#7858C0] shadow-[0_0_0_1px_#E5DCF1]" />
                <span>
                  <span className="block text-[14px] font-medium leading-snug">{a.text}</span>
                  <span className="block text-[12.5px] text-[#9D93B0]">{formatDate(a.at)}</span>
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      {/* Greetings from Brindavan (WordPress portal copy) */}
      <Panel className="overflow-hidden">
        <div className="grid gap-0 md:grid-cols-[1.4fr_1fr]">
          <div className="p-6 sm:p-7">
            <p className="eyebrow !text-[13px]">{PORTAL_COPY.greetingTitle}</p>
            <p className="mt-3 text-[15px] font-semibold leading-[1.5] text-[#22113D]">{PORTAL_COPY.greetingLead}</p>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#64567A]">{PORTAL_COPY.greetingBody}</p>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#64567A]">{PORTAL_COPY.greetingContact}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={CONTACT_PAGE_DETAILS.whatsappHref} target="_blank" rel="noreferrer" className={btn.secondary}>
                <PIcon name="whatsapp" size={17} /> WhatsApp
              </a>
              <button type="button" className={btn.secondary} onClick={() => openAssistant("booking")}>
                <PIcon name="calendar" size={17} /> Book a meeting
              </button>
            </div>
          </div>
          <div className="bg-gradient-to-br from-[#22113D] to-[#5A3BA8] p-6 text-white sm:p-7">
            <p className="text-[15px] font-semibold">{PORTAL_COPY.firmName}</p>
            <p className="mt-1 text-[13px] text-white/70">{PORTAL_COPY.officeLabel}</p>
            <p className="mt-4 text-[14px] leading-[1.6] text-white/85">{CONTACT_PAGE_DETAILS.addressLines.join(", ")}</p>
            <ul className="mt-4 space-y-2 text-[14px]">
              <li className="flex items-center gap-2.5">
                <PIcon name="phone" size={16} className="text-[#E5B8F2]" />
                <a className="hover:underline" href={`tel:${CONTACT_PAGE_DETAILS.officePhone.replace(/\s/g, "")}`}>
                  {CONTACT_PAGE_DETAILS.officePhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <PIcon name="phone" size={16} className="text-[#E5B8F2]" />
                <a className="hover:underline" href={`tel:${CONTACT_PAGE_DETAILS.whatsappPhone.replace(/\s/g, "")}`}>
                  {CONTACT_PAGE_DETAILS.whatsappPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <PIcon name="mail" size={16} className="text-[#E5B8F2]" />
                <a className="hover:underline" href={`mailto:${CONTACT_PAGE_DETAILS.email}`}>
                  {CONTACT_PAGE_DETAILS.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Panel>
    </div>
  );
}
