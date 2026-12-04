"use client";

import { useState } from "react";
import { DEMO_CLIENT, PORTAL_COPY } from "@/data/portal";
import { GST_QUARTERS, REFERENCE_FYES, SCHEDULE, daysUntil, deadlinesFor, fyeLabel, scheduleLabel } from "@/lib/portal-compliance";
import { PIcon } from "../icons";
import { Badge, Panel, SectionHeader, formatDate } from "../ui";

export function Compliance() {
  const [fye, setFye] = useState(DEMO_CLIENT.financialYearEnd);
  const [gst, setGst] = useState(DEMO_CLIENT.gstRegistered);
  const [open, setOpen] = useState<number>(0);
  const events = deadlinesFor(fye, { gst });
  const upcoming = events.filter((e) => daysUntil(e.date) >= 0);
  const passed = events.filter((e) => daysUntil(e.date) < 0);

  const months = new Map<string, typeof upcoming>();
  for (const e of upcoming) {
    const k = formatDate(e.date, { month: "long", year: "numeric" });
    months.set(k, [...(months.get(k) ?? []), e]);
  }

  return (
    <div className="space-y-5">
      <SectionHeader eyebrow="Important compliance dates" title="Compliance Dates">
        {PORTAL_COPY.complianceNote}
      </SectionHeader>

      <Panel className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
        <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-gradient-to-br from-[#7858C0] to-[#D060D0] text-white">
          <PIcon name="calendar" size={20} />
        </span>
        <div className="mr-auto">
          <p className="text-[13px] font-semibold text-[#9D93B0]">Financial year end</p>
          <p className="text-[18px] font-semibold">{fyeLabel(fye)}</p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Preview another financial year end">
          {REFERENCE_FYES.map((f) => {
            const active = f.month === fye.month;
            return (
              <button
                key={f.month}
                type="button"
                onClick={() => setFye(f)}
                aria-pressed={active}
                className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition ${active ? "bg-[#22113D] text-white" : "bg-[#F4EEFC] text-[#5A3BA8] hover:bg-[#EADFF8]"}`}
              >
                {fyeLabel(f)}
              </button>
            );
          })}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[13.5px] font-semibold text-[#4B3F63]">
          <input type="checkbox" checked={gst} onChange={(e) => setGst(e.target.checked)} className="h-4 w-4 accent-[#6747B3]" />
          GST-registered
        </label>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Panel className="p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold">Your next 12 months</h2>
          <div className="mt-4 space-y-5">
            {[...months.entries()].map(([month, list]) => (
              <div key={month}>
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#9D93B0]">{month}</p>
                <ul className="mt-2 space-y-2">
                  {list.map((e) => {
                    const d = daysUntil(e.date);
                    return (
                      <li key={e.key} className="flex items-center gap-3 rounded-[14px] bg-[#FBF9FE] p-3 ring-1 ring-[#F1ECF7]">
                        <span className="tnum grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-white text-[17px] font-semibold text-[#22113D] ring-1 ring-[#EEE6F8]">
                          {formatDate(e.date, { day: "numeric" })}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-semibold leading-snug">{e.label}</span>
                          <span className="block text-[12.5px] text-[#9D93B0]">
                            {e.authority} · {e.cycle}
                          </span>
                        </span>
                        <Badge tone={d <= 14 ? "red" : d <= 45 ? "amber" : "violet"}>{d === 0 ? "Today" : `in ${d} days`}</Badge>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel className="p-5 sm:p-6">
            <h2 className="text-[17px] font-semibold">Recently passed</h2>
            <ul className="mt-3 space-y-2.5">
              {passed.slice(-4).reverse().map((e) => (
                <li key={e.key} className="flex items-center justify-between gap-3 text-[13.5px]">
                  <span className="min-w-0 truncate text-[#4B3F63]">{e.label}</span>
                  <span className="shrink-0 text-[#9D93B0]">{formatDate(e.date, { day: "numeric", month: "short" })}</span>
                </li>
              ))}
              {passed.length === 0 && <li className="text-[13.5px] text-[#9D93B0]">Nothing in the last six weeks.</li>}
            </ul>
          </Panel>
          <Panel className="bg-gradient-to-br from-[#22113D] to-[#5A3BA8] p-5 text-white ring-0 sm:p-6">
            <p className="text-[15px] font-semibold">Reminders, automatically</p>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-white/80">
              In the live portal you get an email 30, 14 and 7 days before each date, and your accountant sees the same list for every client.
            </p>
          </Panel>
        </div>
      </div>

      <Panel className="overflow-hidden">
        <div className="border-b border-[#F1ECF7] p-5 sm:px-6">
          <h2 className="text-[17px] font-semibold">Brindavan compliance schedule</h2>
          <p className="mt-1 text-[13.5px] text-[#64567A]">The same reference tables as before, for each common financial year end.</p>
        </div>
        {REFERENCE_FYES.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.month} className="border-b border-[#F1ECF7] last:border-0">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                className={`flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-[14.5px] font-semibold transition sm:px-6 ${isOpen ? "bg-[#F7F2FD] text-[#5A3BA8]" : "hover:bg-[#FBF9FE]"}`}
              >
                For companies with financial year ending {fyeLabel(f)}
                <PIcon name="chevron" size={17} className={`shrink-0 transition ${isOpen ? "rotate-90" : ""}`} />
              </button>
              {isOpen && (
                <div className="cp-enter px-5 pb-5 sm:px-6">
                  <table className="w-full text-[13.5px]">
                    <thead>
                      <tr className="text-left text-[11.5px] uppercase tracking-[0.08em] text-[#9D93B0]">
                        <th className="py-2 font-semibold">Description</th>
                        <th className="py-2 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1ECF7]">
                      {SCHEDULE.map((s) => (
                        <tr key={s.key}>
                          <td className="py-2.5 pr-4 text-[#22113D]">
                            {s.label}
                            {s.conditional && <span className="ml-2 text-[12px] text-[#9D93B0]">({s.conditional})</span>}
                          </td>
                          <td className="tnum whitespace-nowrap py-2.5 font-semibold text-[#5A3BA8]">{scheduleLabel(s, f.month)}</td>
                        </tr>
                      ))}
                      {GST_QUARTERS.map((g) => (
                        <tr key={g.label}>
                          <td className="py-2.5 pr-4 text-[#22113D]">
                            {g.label} <span className="ml-1 text-[12px] text-[#9D93B0]">(GST-registered)</span>
                          </td>
                          <td className="tnum whitespace-nowrap py-2.5 font-semibold text-[#5A3BA8]">
                            {g.day} {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][g.month - 1]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </Panel>
    </div>
  );
}
