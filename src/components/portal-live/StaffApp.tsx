"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { PIcon, type PIconName } from "@/components/client-portal/icons";
import { Badge, Modal, Panel, SectionHeader, ToastProvider, btn, inputCls, useToast } from "@/components/client-portal/ui";
import { FileBrowser, getJson } from "./Files";
import { Shell, StatCard, greeting, useSection, type NavItem } from "./Shell";

const IDS = ["overview", "clients", "companies", "activity"] as const;
type Section = (typeof IDS)[number];
type Row = { row: number; email: string; company: string; status: string; loginCreated: string; notes: string };
type Access = { companies: string[]; rows: Row[] };
type Activity = { rows: { time: string; email: string; role: string; action: string; item: string }[]; links: { activity: string; access: string; drive: string } };

const TITLES: Record<Section, string> = { overview: "Overview", clients: "Client Access", companies: "Company Files", activity: "Activity Log" };
const STAFF_NAMES: Record<string, string> = { "ceo@brindavanaccounts.com": "Jayasri", "contact@brindavanaccounts.com": "Mazu", "it@brindavanaccounts.com": "IT" };

export function StaffApp({ email }: { email: string }) {
  return (
    <ToastProvider>
      <StaffInner email={email} />
    </ToastProvider>
  );
}

function StaffInner({ email }: { email: string }) {
  const [section, go] = useSection(IDS, "overview");
  const [access, setAccess] = useState<Access | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [company, setCompany] = useState<string | null>(null);
  const toast = useToast();

  const loadAccess = useCallback(
    async (refresh = false) => {
      try {
        setAccess(await getJson<Access>(`/api/portal/admin/access${refresh ? "?refresh=1" : ""}`));
      } catch (err) {
        toast(err instanceof Error ? err.message : "Could not load the access list");
      }
    },
    [toast],
  );
  const loadActivity = useCallback(async () => {
    try {
      setActivity(await getJson<Activity>("/api/portal/admin/activity"));
    } catch {
      /* optional */
    }
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      void loadAccess();
      void loadActivity();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAccess, loadActivity]);

  const stats = useMemo(() => {
    const rows = access?.rows ?? [];
    const active = rows.filter((r) => r.status.toLowerCase() === "active");
    return {
      companies: access?.companies.length ?? 0,
      active: active.length,
      invited: active.filter((r) => r.loginCreated).length,
      pending: active.filter((r) => !r.loginCreated && access?.companies.includes(r.company)).length,
      former: rows.filter((r) => r.status.toLowerCase() === "former").length,
    };
  }, [access]);

  const name = STAFF_NAMES[email] ?? email.split("@")[0];
  const nav: NavItem<Section>[] = [
    { id: "overview", label: "Overview", icon: "home", group: "Workspace" },
    { id: "clients", label: "Client Access", icon: "user", group: "Workspace", badge: stats.active || undefined },
    { id: "companies", label: "Company Files", icon: "folder", group: "Workspace", badge: stats.companies || undefined },
    { id: "activity", label: "Activity Log", icon: "clock", group: "Records" },
  ];

  const openCompany = (c: string) => {
    setCompany(c);
    go("companies");
  };

  return (
    <Shell
      areaLabel="Staff portal"
      nav={nav}
      groups={["Workspace", "Records"]}
      section={section}
      go={go}
      title={TITLES[section]}
      card={{ title: "Brindavan Accounts", subtitle: email, chip: "Staff · Google sign-in" }}
      user={{ name: STAFF_NAMES[email] ? `${STAFF_NAMES[email]}` : email, role: "Brindavan staff" }}
    >
      {section === "overview" && <Overview name={name} stats={stats} activity={activity} go={go} />}
      {section === "clients" && <Clients access={access} reload={loadAccess} openCompany={openCompany} />}
      {section === "companies" && <Companies access={access} company={company} setCompany={setCompany} />}
      {section === "activity" && <ActivityLog activity={activity} reload={loadActivity} />}
    </Shell>
  );
}

function when(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat("en-SG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Singapore" }).format(d);
}

function Overview({ name, stats, activity, go }: { name: string; stats: { companies: number; active: number; invited: number; pending: number; former: number }; activity: Activity | null; go: (s: Section) => void }) {
  const cards: { label: string; value: string; note: string; icon: PIconName; onClick: () => void }[] = [
    { label: "Active companies", value: String(stats.companies), note: "folders in the Shared Drive", icon: "folder", onClick: () => go("companies") },
    { label: "Client logins", value: String(stats.active), note: `${stats.invited} invited`, icon: "user", onClick: () => go("clients") },
    { label: "Waiting for invite", value: String(stats.pending), note: "not emailed yet", icon: "mail", onClick: () => go("clients") },
    { label: "Former clients", value: String(stats.former), note: "no portal access", icon: "shield", onClick: () => go("clients") },
  ];
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[26px] bg-[#22113D] text-white ring-1 ring-[#3A2560]">
        <Image src="/media/portal/vault-1120.webp" alt="" fill priority sizes="(min-width:1024px) 1180px, 100vw" className="object-cover object-[70%_60%] opacity-80 max-md:opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#22113D] via-[#22113D]/85 to-transparent" />
        <div className="relative max-w-[600px] px-6 py-8 sm:px-9 sm:py-10">
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#E5B8F2]">Staff portal</p>
          <h1 className="mt-3 text-[clamp(1.9rem,3.4vw,3rem)] font-medium leading-[1.02] tracking-[-0.015em]">
            {greeting()}, <span className="text-[#E9C8F7]">{name}</span>
          </h1>
          <p className="mt-3 text-[15.5px] leading-[1.55] text-white/75">Manage which clients can sign in, look at any company&apos;s files, and see everything that happened in the portal.</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button type="button" className={btn.primary} onClick={() => go("clients")}>
              <PIcon name="plus" size={17} /> Give a client access
            </button>
            <button type="button" className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-white/10 px-4 py-2.5 text-[14px] font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20" onClick={() => go("companies")}>
              <PIcon name="folder" size={17} /> Browse company files
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <StatCard key={c.label} {...c} />
        ))}
      </div>

      <Panel className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-semibold">Latest activity</h2>
          <button type="button" className={btn.ghost} onClick={() => go("activity")}>
            Full log <PIcon name="arrowRight" size={15} />
          </button>
        </div>
        <ul className="mt-3 divide-y divide-[#F1EBF8]">
          {(activity?.rows ?? []).slice(0, 6).map((r, i) => (
            <li key={i} className="flex items-center gap-3 py-2.5 text-[13.5px]">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[10px] ${r.role === "staff" ? "bg-[#F4EEFC] text-[#6747B3]" : "bg-[#E7F6EE] text-[#1F7A4D]"}`}>
                <PIcon name={r.action.includes("upload") ? "upload" : r.action.includes("download") ? "download" : r.action.includes("login") ? "lock" : "user"} size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  {r.email} <span className="font-normal text-[#64567A]">· {r.action}</span>
                </span>
                <span className="block truncate text-[12px] text-[#9D93B0]">{r.item || "—"}</span>
              </span>
              <span className="shrink-0 text-[12px] text-[#9D93B0]">{when(r.time)}</span>
            </li>
          ))}
        </ul>
        {!activity && <div className="cp-shimmer mt-3 h-24 rounded-[14px] bg-[#F4EEFC]" />}
      </Panel>
    </div>
  );
}

function Clients({ access, reload, openCompany }: { access: Access | null; reload: (refresh?: boolean) => Promise<void>; openCompany: (c: string) => void }) {
  const toast = useToast();
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState<"All" | "Active" | "Former" | "Disabled">("All");
  const [adding, setAdding] = useState(false);
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<string>) {
    setBusy(true);
    try {
      toast(await fn(), "success");
      await reload();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  function add(e: FormEvent) {
    e.preventDefault();
    void run(async () => {
      await getJson("/api/portal/admin/access", { method: "POST", body: JSON.stringify({ email, company }) });
      setAdding(false);
      const sent = email;
      setEmail("");
      setCompany("");
      return `Access added for ${sent}. They've been emailed a link to set their password.`;
    });
  }

  const rows = access?.rows ?? [];
  const companies = access?.companies ?? [];
  const pending = rows.filter((r) => r.status.toLowerCase() === "active" && !r.loginCreated && companies.includes(r.company)).length;
  const f = filter.trim().toLowerCase();
  const shown = rows.filter((r) => (status === "All" || r.status.toLowerCase() === status.toLowerCase()) && (!f || r.email.includes(f) || r.company.toLowerCase().includes(f)));

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Client access"
        title="Who can sign in"
        actions={
          <>
            <button type="button" className={btn.secondary} onClick={() => reload(true)}>
              <PIcon name="clock" size={16} /> Refresh
            </button>
            {pending > 0 && (
              <button
                type="button"
                disabled={busy}
                className={btn.secondary}
                onClick={() => {
                  if (!window.confirm(`Send invite emails to ${pending} client login(s) that haven't been invited yet?`)) return;
                  void run(async () => {
                    const r = await getJson<{ invited: number; failed: string[] }>("/api/portal/admin/invite", { method: "POST", body: JSON.stringify({ allPending: true }) });
                    return `Invites sent: ${r.invited}.${r.failed?.length ? ` Failed: ${r.failed.join(", ")}` : ""}`;
                  });
                }}
              >
                <PIcon name="send" size={16} /> Invite all pending ({pending})
              </button>
            )}
            <button type="button" className={btn.primary} onClick={() => setAdding(true)}>
              <PIcon name="plus" size={16} /> Give a client access
            </button>
          </>
        }
      >
        Each client sees only their own company folder. Changes here are saved to the “_Portal access” sheet in the Shared Drive.
      </SectionHeader>

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#F1EBF8] px-4 py-3.5 sm:px-5">
          <div className="relative w-full sm:w-[280px]">
            <PIcon name="search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9D93B0]" />
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search email or company" className="w-full rounded-[11px] bg-[#F6F2FC] py-2 pl-8 pr-3 text-[13.5px] placeholder:text-[#9D93B0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7858C0]" />
          </div>
          <div className="flex flex-wrap gap-1">
            {(["All", "Active", "Former", "Disabled"] as const).map((s) => (
              <button key={s} type="button" onClick={() => setStatus(s)} className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition ${status === s ? "bg-[#6747B3] text-white" : "bg-[#F4EEFC] text-[#5A3BA8] hover:bg-[#EDE3FB]"}`}>
                {s}
              </button>
            ))}
          </div>
          <span className="ml-auto text-[12.5px] text-[#9D93B0]">{shown.length} shown</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead className="text-[11.5px] uppercase tracking-[0.08em] text-[#9D93B0]">
              <tr>
                <th className="px-5 py-3 font-semibold">Email</th>
                <th className="px-5 py-3 font-semibold">Company</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Invited</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EBF8]">
              {shown.map((r) => {
                const active = r.status.toLowerCase() === "active";
                const disabled = r.status.toLowerCase() === "disabled";
                const hasFolder = companies.includes(r.company);
                return (
                  <tr key={r.row} className="transition hover:bg-[#FBF9FE]">
                    <td className="px-5 py-3 font-semibold">{r.email}</td>
                    <td className="px-5 py-3">
                      {hasFolder ? (
                        <button type="button" onClick={() => openCompany(r.company)} className="text-left font-semibold text-[#6747B3] hover:underline">
                          {r.company}
                        </button>
                      ) : (
                        <span className="text-[#64567A]">{r.company}</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={active ? (hasFolder ? "green" : "amber") : disabled ? "red" : "grey"} dot>
                        {active && !hasFolder ? "No folder" : r.status || "—"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-[#64567A]">{r.loginCreated || "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      {active && hasFolder && (
                        <button
                          type="button"
                          disabled={busy}
                          className={btn.ghost}
                          onClick={() =>
                            run(async () => {
                              await getJson("/api/portal/admin/invite", { method: "POST", body: JSON.stringify({ row: r.row }) });
                              return `Invite sent to ${r.email}.`;
                            })
                          }
                        >
                          <PIcon name="send" size={14} /> {r.loginCreated ? "Resend" : "Invite"}
                        </button>
                      )}
                      {(active || disabled) && (
                        <button
                          type="button"
                          disabled={busy}
                          className={`${btn.ghost} ${active ? "!text-[#B42318] hover:!bg-[#FDECEC]" : ""}`}
                          onClick={() => {
                            const next = active ? "Disabled" : "Active";
                            if (active && !window.confirm(`Turn off portal access for ${r.email}?`)) return;
                            void run(async () => {
                              await getJson("/api/portal/admin/access", { method: "PATCH", body: JSON.stringify({ row: r.row, status: next }) });
                              return `${r.email} is now ${next.toLowerCase()}.`;
                            });
                          }}
                        >
                          {active ? "Turn off" : "Turn on"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!access && <div className="cp-shimmer m-5 h-40 rounded-[14px] bg-[#F4EEFC]" />}
          {access && !shown.length && <p className="px-5 py-12 text-center text-[14px] text-[#64567A]">No clients match.</p>}
        </div>
      </Panel>

      <Modal open={adding} onClose={() => setAdding(false)} title="Give a client access">
        <form onSubmit={add} className="space-y-4">
          <p className="text-[14px] text-[#64567A]">They get an email from contact@brindavanaccounts.com to choose their own password. They will only ever see this company&apos;s folder.</p>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#4B3F63]">Client email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="name@company.com" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#4B3F63]">Company folder</span>
            <select required value={company} onChange={(e) => setCompany(e.target.value)} className={inputCls}>
              <option value="">Choose a company…</option>
              {companies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btn.secondary} onClick={() => setAdding(false)}>
              Cancel
            </button>
            <button type="submit" disabled={busy} className={btn.primary}>
              <PIcon name="send" size={16} /> Add &amp; send invite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function Companies({ access, company, setCompany }: { access: Access | null; company: string | null; setCompany: (c: string | null) => void }) {
  const [filter, setFilter] = useState("");
  if (company) {
    return (
      <div className="space-y-5">
        <button type="button" className={btn.ghost} onClick={() => setCompany(null)}>
          <PIcon name="arrowLeft" size={15} /> All companies
        </button>
        <SectionHeader eyebrow="Company files" title={company}>
          This is exactly what the client sees. To add or change files, use the Shared Drive in Google Drive.
        </SectionHeader>
        <FileBrowser key={company} company={company} />
      </div>
    );
  }
  const f = filter.trim().toLowerCase();
  const list = (access?.companies ?? []).filter((c) => !f || c.toLowerCase().includes(f));
  return (
    <div className="space-y-5">
      <SectionHeader eyebrow="Company files" title="Active companies">
        Open any company to see its folders the way the client sees them.
      </SectionHeader>
      <div className="relative max-w-[360px]">
        <PIcon name="search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9D93B0]" />
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search companies" className={`${inputCls} !pl-8`} />
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCompany(c)}
            className="group flex items-center gap-3 rounded-[16px] bg-white px-3.5 py-3 text-left shadow-[0_12px_32px_-22px_rgba(103,71,179,0.35)] ring-1 ring-[#EEE6F8] transition hover:-translate-y-0.5 hover:ring-[#D8C8F2]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-gradient-to-br from-[#6747B3] to-[#8A58D0] text-[12px] font-bold text-white">
              {c
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{c}</span>
            <PIcon name="chevron" size={15} className="text-[#C9BEDB] group-hover:text-[#6747B3]" />
          </button>
        ))}
        {!access && [0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="cp-shimmer h-[64px] rounded-[16px] bg-[#F4EEFC]" />)}
      </div>
    </div>
  );
}

function ActivityLog({ activity, reload }: { activity: Activity | null; reload: () => void }) {
  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Activity log"
        title="Everything that happened"
        actions={
          <>
            <button type="button" className={btn.secondary} onClick={reload}>
              <PIcon name="clock" size={16} /> Refresh
            </button>
            {activity && (
              <>
                <a className={btn.secondary} href={activity.links.activity} target="_blank" rel="noreferrer">
                  <PIcon name="file" size={16} /> Open full log
                </a>
                <a className={btn.primary} href={activity.links.drive} target="_blank" rel="noreferrer">
                  <PIcon name="folder" size={16} /> Open Shared Drive
                </a>
              </>
            )}
          </>
        }
      >
        The latest 60 sign-ins, downloads, uploads and access changes. The complete history is in the “_Portal activity log” sheet.
      </SectionHeader>
      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <thead className="text-[11.5px] uppercase tracking-[0.08em] text-[#9D93B0]">
              <tr>
                <th className="px-5 py-3 font-semibold">When (SGT)</th>
                <th className="px-5 py-3 font-semibold">Who</th>
                <th className="px-5 py-3 font-semibold">Action</th>
                <th className="px-5 py-3 font-semibold">Item</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EBF8]">
              {(activity?.rows ?? []).map((r, i) => (
                <tr key={i} className="hover:bg-[#FBF9FE]">
                  <td className="whitespace-nowrap px-5 py-3 text-[#64567A]">{when(r.time)}</td>
                  <td className="px-5 py-3">
                    <span className="font-semibold">{r.email}</span> <Badge tone={r.role === "staff" ? "violet" : r.role === "client" ? "green" : "grey"}>{r.role}</Badge>
                  </td>
                  <td className="px-5 py-3 font-semibold capitalize">{r.action}</td>
                  <td className="max-w-[360px] truncate px-5 py-3 text-[#64567A]">{r.item || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!activity && <div className="cp-shimmer m-5 h-40 rounded-[14px] bg-[#F4EEFC]" />}
        </div>
      </Panel>
    </div>
  );
}
