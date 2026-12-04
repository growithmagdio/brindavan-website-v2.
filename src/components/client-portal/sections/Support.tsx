"use client";

import { useMemo, useRef, useState } from "react";
import { DEMO_CLIENT, PORTAL_COPY, TICKET_TOPICS, type PortalTicket } from "@/data/portal";
import { PIcon } from "../icons";
import { Badge, Modal, Panel, SectionHeader, btn, formatDate, inputCls, useToast } from "../ui";
import type { PortalState } from "../PortalApp";

export function Support({ state }: { state: PortalState }) {
  const toast = useToast();
  const { tickets, setTickets } = state;
  const [filter, setFilter] = useState<"All" | "Open" | "Closed">("All");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [reply, setReply] = useState("");
  const [form, setForm] = useState({ topic: TICKET_TOPICS[0] as string, subject: "", message: "", files: [] as string[] });
  const fileInput = useRef<HTMLInputElement>(null);

  const counts = { All: tickets.length, Open: tickets.filter((t) => t.status === "Open").length, Closed: tickets.filter((t) => t.status === "Closed").length };
  const shown = useMemo(
    () => tickets.filter((t) => (filter === "All" || t.status === filter) && `${t.id} ${t.subject} ${t.topic}`.toLowerCase().includes(q.trim().toLowerCase())),
    [tickets, filter, q],
  );
  const ticket = tickets.find((t) => t.id === openId) ?? null;

  function create() {
    if (form.subject.trim().length < 4 || form.message.trim().length < 10) {
      toast("Add a short subject and a message of at least 10 characters.");
      return;
    }
    const id = `BR-${1043 + tickets.length}`;
    const now = new Date().toISOString();
    const t: PortalTicket = {
      id,
      subject: form.subject.trim(),
      topic: form.topic,
      status: "Open",
      updated: now.slice(0, 10),
      messages: [{ from: "client", author: DEMO_CLIENT.contact, at: now, body: form.message.trim(), attachment: form.files[0] }],
    };
    setTickets((all) => [t, ...all]);
    setCreating(false);
    setForm({ topic: TICKET_TOPICS[0], subject: "", message: "", files: [] });
    setOpenId(id);
    toast(`Ticket ${id} created. Your accountant usually replies within one business day.`, "success");
  }

  function send() {
    if (!ticket || reply.trim().length === 0) return;
    const now = new Date().toISOString();
    setTickets((all) => all.map((t) => (t.id === ticket.id ? { ...t, status: "Open", updated: now.slice(0, 10), messages: [...t.messages, { from: "client", author: DEMO_CLIENT.contact, at: now, body: reply.trim() }] } : t)));
    setReply("");
    window.setTimeout(() => {
      setTickets((all) =>
        all.map((t) =>
          t.id === ticket.id
            ? { ...t, messages: [...t.messages, { from: "brindavan", author: "Brindavan Accounts", at: new Date().toISOString(), body: "Thanks, we've received your message. Your accountant will reply here shortly." }] }
            : t,
        ),
      );
    }, 1600);
  }

  if (ticket) {
    return (
      <div className="space-y-5">
        <button type="button" className={btn.ghost} onClick={() => setOpenId(null)}>
          <PIcon name="arrowLeft" size={15} /> All tickets
        </button>
        <Panel className="overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1ECF7] p-5 sm:p-6">
            <div>
              <p className="text-[12.5px] font-semibold text-[#9D93B0]">
                {ticket.id} · {ticket.topic}
              </p>
              <h1 className="mt-1 text-[22px] font-semibold leading-tight">{ticket.subject}</h1>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={ticket.status === "Open" ? "amber" : "green"} dot>
                {ticket.status}
              </Badge>
              {ticket.status === "Open" && (
                <button
                  type="button"
                  className={btn.secondary}
                  onClick={() => {
                    setTickets((all) => all.map((t) => (t.id === ticket.id ? { ...t, status: "Closed" } : t)));
                    toast(`${ticket.id} marked as resolved.`, "success");
                  }}
                >
                  <PIcon name="check" size={16} /> Mark resolved
                </button>
              )}
            </div>
          </div>
          <div className="space-y-4 bg-[#FBF9FE] p-4 sm:p-6">
            {ticket.messages.map((m, i) => {
              const mine = m.from === "client";
              return (
                <div key={i} className={`cp-enter flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[min(560px,88%)] rounded-[18px] px-4 py-3 ${mine ? "rounded-br-[6px] bg-[#6747B3] text-white" : "rounded-bl-[6px] bg-white text-[#22113D] ring-1 ring-[#EEE6F8]"}`}>
                    <p className={`text-[12px] font-semibold ${mine ? "text-white/70" : "text-[#7858C0]"}`}>
                      {m.author} · {formatDate(m.at, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-[14px] leading-[1.55]">{m.body}</p>
                    {m.attachment && (
                      <p className={`mt-2 inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[12.5px] font-semibold ${mine ? "bg-white/15" : "bg-[#F4EEFC] text-[#5A3BA8]"}`}>
                        <PIcon name="clip" size={14} /> {m.attachment}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <form
            className="flex items-end gap-2 border-t border-[#F1ECF7] p-3 sm:p-4"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <button type="button" className={btn.icon} aria-label="Attach a file" onClick={() => toast("Demo: attachments upload through the same scanned, private storage as Client Uploads.")}>
              <PIcon name="clip" size={18} />
            </button>
            <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={1} placeholder="Write a reply…" className={`${inputCls} min-h-[44px] resize-none`} aria-label="Reply" />
            <button type="submit" className={`${btn.primary} !h-11 !w-11 !p-0`} aria-label="Send reply" disabled={!reply.trim()}>
              <PIcon name="send" size={18} />
            </button>
          </form>
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Section 3"
        title="Support"
        actions={
          <button type="button" className={btn.primary} onClick={() => setCreating(true)}>
            <PIcon name="plus" size={16} /> Create a new ticket
          </button>
        }
      >
        {PORTAL_COPY.supportNote}
      </SectionHeader>

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#F1ECF7] p-4 sm:px-5">
          <div className="flex gap-1.5">
            {(["All", "Open", "Closed"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${filter === f ? "bg-[#22113D] text-white" : "bg-[#F4EEFC] text-[#5A3BA8] hover:bg-[#EADFF8]"}`}
              >
                {f} <span className="opacity-60">{counts[f]}</span>
              </button>
            ))}
          </div>
          <div className="relative ml-auto w-full sm:w-[260px]">
            <PIcon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9D93B0]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tickets" className={`${inputCls} pl-9`} aria-label="Search tickets" />
          </div>
        </div>
        <div className="hidden grid-cols-[1fr_170px_120px_100px] gap-3 px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#9D93B0] md:grid">
          <span>Conversation</span>
          <span>Topic</span>
          <span>Updated</span>
          <span>Status</span>
        </div>
        <ul className="divide-y divide-[#F1ECF7]">
          {shown.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => setOpenId(t.id)} className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5 text-left hover:bg-[#FBF9FE] md:grid-cols-[1fr_170px_120px_100px] md:px-5">
                <span className="min-w-0">
                  <span className="block truncate text-[14.5px] font-semibold">{t.subject}</span>
                  <span className="block truncate text-[12.5px] text-[#9D93B0]">
                    {t.id} · {t.messages[t.messages.length - 1].body}
                  </span>
                </span>
                <span className="hidden text-[13.5px] text-[#64567A] md:block">{t.topic}</span>
                <span className="hidden text-[13.5px] text-[#64567A] md:block">{formatDate(t.updated, { day: "numeric", month: "short" })}</span>
                <span>
                  <Badge tone={t.status === "Open" ? "amber" : "green"} dot>
                    {t.status}
                  </Badge>
                </span>
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="px-5 py-10 text-center text-[14px] text-[#9D93B0]">No tickets found.</li>}
        </ul>
      </Panel>

      <Modal open={creating} onClose={() => setCreating(false)} title="Create a new ticket">
        <form
          className="space-y-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
        >
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#4B3F63]">Topic</span>
            <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className={inputCls}>
              {TICKET_TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#4B3F63]">Subject</span>
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Documents for Q4 GST" className={inputCls} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#4B3F63]">Ticket details</span>
            <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} placeholder="Tell us what you need, or what the attached documents are for." className={inputCls} />
          </label>
          <div>
            <button type="button" className={btn.secondary} onClick={() => fileInput.current?.click()}>
              <PIcon name="clip" size={16} /> Attach files
            </button>
            <input ref={fileInput} type="file" multiple hidden onChange={(e) => setForm({ ...form, files: Array.from(e.target.files ?? []).map((f) => f.name) })} />
            {form.files.length > 0 && <p className="mt-2 text-[13px] text-[#64567A]">{form.files.join(", ")}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btn.secondary} onClick={() => setCreating(false)}>
              Cancel
            </button>
            <button type="submit" className={btn.primary}>
              Submit ticket
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
