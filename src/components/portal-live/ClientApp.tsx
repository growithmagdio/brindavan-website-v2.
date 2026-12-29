"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { PIcon, type PIconName } from "@/components/client-portal/icons";
import { FileBadge, Panel, SectionHeader, ToastProvider, btn, formatDate, openAssistant, useToast } from "@/components/client-portal/ui";
import { CONTACT_PAGE_DETAILS } from "@/lib/contact";
import { FileBrowser, Uploader, downloadHref, ext, getJson, size, type DriveItem } from "./Files";
import { Shell, StatCard, signOut, useGreeting, useSection, type NavItem } from "./Shell";

const IDS = ["overview", "files", "uploads", "support", "account"] as const;
type Section = (typeof IDS)[number];
type Summary = { company: string; folders: { id: string; name: string }[]; uploadsFolderId: string | null; uploadsCount: number; uploads: DriveItem[] };

const TITLES: Record<Section, string> = {
  overview: "Overview",
  files: "Company Files",
  uploads: "Send Documents",
  support: "Support",
  account: "Account & Security",
};

export function ClientApp({ company, email }: { company: string; email: string }) {
  return (
    <ToastProvider>
      <ClientInner company={company} email={email} />
    </ToastProvider>
  );
}

function ClientInner({ company, email }: { company: string; email: string }) {
  const [section, go] = useSection(IDS, "overview");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [startFolder, setStartFolder] = useState<string | undefined>();

  const load = useCallback(async () => {
    try {
      const next = await getJson<Summary>("/api/portal/summary");
      // Drive's search can lag a few seconds behind a new upload; never drop files we just sent.
      setSummary((prev) => {
        if (!prev) return next;
        const ids = new Set(next.uploads.map((u) => u.id));
        const recent = prev.uploads.filter((u) => !ids.has(u.id) && Date.now() - new Date(u.modifiedTime).getTime() < 60_000);
        return recent.length ? { ...next, uploadsCount: next.uploadsCount + recent.length, uploads: [...recent, ...next.uploads].slice(0, 20) } : next;
      });
    } catch {
      /* the sections still work without the overview numbers */
    }
  }, []);
  // Fresh numbers whenever the client opens the overview or Send Documents.
  useEffect(() => {
    if (section !== "overview" && section !== "uploads") return;
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load, section]);

  // Show new uploads straight away, then re-check Drive once its search has caught up.
  const uploaded = useCallback(
    (sent: DriveItem[]) => {
      setSummary((s) => {
        if (!s) return s;
        const known = new Set(s.uploads.map((u) => u.id));
        const fresh = sent.filter((f) => !known.has(f.id));
        return { ...s, uploadsCount: s.uploadsCount + fresh.length, uploads: [...fresh.reverse(), ...s.uploads].slice(0, 20) };
      });
      setTimeout(() => void load(), 4000);
    },
    [load],
  );

  const openFolder = (id?: string) => {
    setStartFolder(id);
    go("files");
  };

  const nav: NavItem<Section>[] = [
    { id: "overview", label: "Overview", icon: "home", group: "Workspace" },
    { id: "files", label: "Company Files", icon: "folder", group: "Workspace", badge: summary?.folders.length },
    { id: "uploads", label: "Send Documents", icon: "upload", group: "Workspace", badge: summary?.uploadsCount },
    { id: "support", label: "Support", icon: "chat", group: "Help" },
    { id: "account", label: "Account & Security", icon: "shield", group: "Settings" },
  ];

  return (
    <Shell
      areaLabel="Client portal"
      nav={nav}
      groups={["Workspace", "Help", "Settings"]}
      section={section}
      go={go}
      title={TITLES[section]}
      card={{ title: company, subtitle: email, chip: "Secure · private to you" }}
      user={{ name: email, role: "Client" }}
    >
      {section === "overview" && <Overview company={company} summary={summary} go={go} openFolder={openFolder} />}
      {section === "files" && (
        <div className="space-y-5">
          <SectionHeader eyebrow="Company files" title={company}>
            Everything Brindavan keeps for your company, in the same folders you know. Click a folder to open it and download any file.
          </SectionHeader>
          <FileBrowser key={startFolder || "root"} startFolder={startFolder} />
        </div>
      )}
      {section === "uploads" && <Uploads summary={summary} onUploaded={uploaded} />}
      {section === "support" && <Support />}
      {section === "account" && <Account email={email} company={company} />}
    </Shell>
  );
}

function Overview({ company, summary, go, openFolder }: { company: string; summary: Summary | null; go: (s: Section) => void; openFolder: (id?: string) => void }) {
  const hello = useGreeting();
  const month = new Intl.DateTimeFormat("en-SG", { month: "long", year: "numeric", timeZone: "Asia/Singapore" }).format(new Date());
  const last = summary?.uploads[0];
  const stats: { label: string; value: string; note: string; icon: PIconName; onClick: () => void }[] = [
    { label: "Document folders", value: summary ? String(summary.folders.length) : "–", note: "shared with you", icon: "folder", onClick: () => go("files") },
    { label: "Your uploads", value: summary ? String(summary.uploadsCount) : "–", note: "sent to Brindavan", icon: "upload", onClick: () => go("uploads") },
    { label: "Last upload", value: last ? formatDate(last.modifiedTime, { day: "numeric", month: "short" }) : "–", note: last ? "most recent file" : "nothing sent yet", icon: "clock", onClick: () => go("uploads") },
    { label: "Need help?", value: "Vani", note: "chat or book a call", icon: "chat", onClick: () => openAssistant("support") },
  ];

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[26px] bg-[#F4EEFC] ring-1 ring-[#EEE6F8]">
        <Image src="/media/portal/workspace-1920.webp" alt="" fill priority sizes="(min-width:1024px) 1180px, 100vw" className="object-cover object-right opacity-95 max-md:opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F4EEFC] via-[#F4EEFC]/85 to-transparent md:via-[#F4EEFC]/60" />
        <div className="relative max-w-[580px] px-6 py-8 sm:px-9 sm:py-10">
          <p className="eyebrow !text-[13px]">{month}</p>
          <h1 className="mt-3 text-[clamp(1.9rem,3.4vw,3rem)] font-medium leading-[1.02] tracking-[-0.015em] text-[#22113D]">
            {hello}, <span className="text-gradient-brand">welcome back</span>
          </h1>
          <p className="mt-3 text-[15.5px] leading-[1.55] text-[#4B3F63]">
            Everything for <strong className="font-semibold text-[#22113D]">{company}</strong> in one secure place: your company documents and the files you send to Brindavan.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button type="button" className={btn.primary} onClick={() => go("uploads")}>
              <PIcon name="upload" size={17} /> Send documents
            </button>
            <button type="button" className={btn.secondary} onClick={() => go("files")}>
              <PIcon name="folder" size={17} /> Open company files
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-semibold">Your folders</h2>
            <button type="button" className={btn.ghost} onClick={() => go("files")}>
              View all <PIcon name="arrowRight" size={15} />
            </button>
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {(summary?.folders ?? []).slice(0, 8).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => openFolder(f.id)}
                className="group flex items-center gap-3 rounded-[14px] bg-[#FBF9FE] px-3 py-2.5 text-left ring-1 ring-[#EEE6F8] transition hover:bg-white hover:ring-[#D8C8F2]"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-gradient-to-br from-[#EDE3FB] to-[#F8E8F8] text-[#6747B3]">
                  <PIcon name="folder" size={17} />
                </span>
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{f.name}</span>
              </button>
            ))}
            {!summary && [0, 1, 2, 3].map((i) => <div key={i} className="cp-shimmer h-[58px] rounded-[14px] bg-[#F4EEFC]" />)}
          </div>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-semibold">Recently sent</h2>
            <button type="button" className={btn.ghost} onClick={() => go("uploads")}>
              Send more <PIcon name="arrowRight" size={15} />
            </button>
          </div>
          <ul className="mt-3 divide-y divide-[#F1EBF8]">
            {(summary?.uploads ?? []).slice(0, 5).map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-2.5">
                <FileBadge type={ext(u.name)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold">{u.name}</span>
                  <span className="block text-[12px] text-[#9D93B0]">{formatDate(u.modifiedTime)}</span>
                </span>
              </li>
            ))}
          </ul>
          {summary && summary.uploads.length === 0 && <p className="mt-3 rounded-[14px] bg-[#FBF9FE] px-4 py-6 text-center text-[13.5px] text-[#64567A]">Nothing sent yet. Use “Send documents” to share files with your accountant.</p>}
        </Panel>
      </div>
    </div>
  );
}

function Uploads({ summary, onUploaded }: { summary: Summary | null; onUploaded: (sent: DriveItem[]) => void }) {
  return (
    <div className="space-y-5">
      <SectionHeader eyebrow="Send documents" title="Send files to Brindavan">
        Bank statements, invoices, receipts or anything your accountant asked for. Files go straight into your company&apos;s secure <strong>Client Uploads</strong> folder.
      </SectionHeader>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel className="p-5 sm:p-6">
          <Uploader onDone={onUploaded} />
          <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-5 text-[#64567A]">
            <PIcon name="lock" size={15} className="mt-0.5 shrink-0 text-[#7858C0]" /> Uploads are private to your company and Brindavan staff. Google Drive scans every file for viruses.
          </p>
        </Panel>
        <Panel className="p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold">Your uploads</h2>
          <ul className="mt-3 divide-y divide-[#F1EBF8]">
            {(summary?.uploads ?? []).map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-2.5">
                <FileBadge type={ext(u.name)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold">{u.name}</span>
                  <span className="block text-[12px] text-[#9D93B0]">{[formatDate(u.modifiedTime), size(u.size)].filter(Boolean).join(" · ")}</span>
                </span>
                <a href={downloadHref(u.id)} className={btn.icon} aria-label={`Download ${u.name}`}>
                  <PIcon name="download" size={16} />
                </a>
              </li>
            ))}
          </ul>
          {summary && summary.uploads.length === 0 && <p className="mt-3 rounded-[14px] bg-[#FBF9FE] px-4 py-6 text-center text-[13.5px] text-[#64567A]">Nothing sent yet.</p>}
        </Panel>
      </div>
    </div>
  );
}

function Support() {
  const cards: { icon: PIconName; title: string; body: string; action: string; href?: string; onClick?: () => void }[] = [
    { icon: "chat", title: "Chat with Vani", body: "Quick answers about the portal and our services, any time.", action: "Start chat", onClick: () => openAssistant("support") },
    { icon: "calendar", title: "Book a call", body: "Pick a time to speak with your accountant.", action: "Book now", onClick: () => openAssistant("booking") },
    { icon: "mail", title: "Email us", body: "contact@brindavanaccounts.com", action: "Write an email", href: "mailto:contact@brindavanaccounts.com" },
    { icon: "whatsapp", title: "WhatsApp", body: CONTACT_PAGE_DETAILS.whatsappPhone, action: "Open WhatsApp", href: CONTACT_PAGE_DETAILS.whatsappHref },
    { icon: "phone", title: "Call the office", body: CONTACT_PAGE_DETAILS.officePhone, action: "Call", href: `tel:${CONTACT_PAGE_DETAILS.officePhone.replace(/\s/g, "")}` },
  ];
  return (
    <div className="space-y-5">
      <SectionHeader eyebrow="Support" title="We're here to help">
        Questions about a document, a deadline or the portal? Reach the Brindavan team the way that suits you.
      </SectionHeader>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Panel key={c.title} className="flex flex-col p-5">
            <span className="grid h-11 w-11 place-items-center rounded-[13px] bg-gradient-to-br from-[#EDE3FB] to-[#F8E8F8] text-[#6747B3]">
              <PIcon name={c.icon} size={20} />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold">{c.title}</h3>
            <p className="mt-1 flex-1 text-[13.5px] text-[#64567A]">{c.body}</p>
            {c.href ? (
              <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={`${btn.secondary} mt-4`}>
                {c.action}
              </a>
            ) : (
              <button type="button" onClick={c.onClick} className={`${btn.primary} mt-4`}>
                {c.action}
              </button>
            )}
          </Panel>
        ))}
      </div>
    </div>
  );
}

function Account({ email, company }: { email: string; company: string }) {
  const toast = useToast();
  const [sending, setSending] = useState(false);
  return (
    <div className="space-y-5">
      <SectionHeader eyebrow="Account & security" title="Your portal account" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel className="p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold">Signed in as</h2>
          <dl className="mt-4 space-y-3 text-[14px]">
            <div>
              <dt className="text-[12.5px] text-[#9D93B0]">Email</dt>
              <dd className="font-semibold">{email}</dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-[#9D93B0]">Company</dt>
              <dd className="font-semibold">{company}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={sending}
              className={btn.primary}
              onClick={async () => {
                setSending(true);
                await fetch("/api/portal/password-reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
                setSending(false);
                toast("We've emailed you a link to set a new password.", "success");
              }}
            >
              <PIcon name="lock" size={16} /> Change password
            </button>
            <button type="button" className={btn.secondary} onClick={signOut}>
              <PIcon name="logout" size={16} /> Sign out
            </button>
          </div>
        </Panel>
        <Panel className="p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold">How your documents are protected</h2>
          <ul className="mt-4 space-y-3 text-[14px] text-[#4B3F63]">
            {[
              "Only you and the Brindavan team can see your company's files.",
              "Every sign-in, download and upload is recorded.",
              "You are signed out automatically after 8 hours.",
              "Never share your password. Brindavan staff will never ask for it.",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#E7F6EE] text-[#1F7A4D]">
                  <PIcon name="check" size={12} strokeWidth={2.4} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
