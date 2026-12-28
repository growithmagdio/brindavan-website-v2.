"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Icon } from "@/components/dashboard/icons";
import { Alert, Badge, buttonSizes, buttonStyles, fieldLabelStyles, inputStyles } from "@/components/dashboard/ui";
import { PortalFiles } from "@/components/portal/PortalFiles";

type Row = { row: number; email: string; company: string; status: string; loginCreated: string; notes: string };

async function call(method: string, url: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) window.location.href = "/portal/login";
  if (!res.ok) throw new Error(json.error || "Something went wrong");
  return json;
}

/** Staff view: who has portal access to which company, invites, and a read-only look at any company's files. */
export function StaffAdmin() {
  const [companies, setCompanies] = useState<string[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [filter, setFilter] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [viewing, setViewing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

  const load = useCallback(async (refresh = false) => {
    try {
      const data = await call("GET", `/api/portal/admin/access${refresh ? "?refresh=1" : ""}`);
      setCompanies(data.companies);
      setRows(data.rows);
    } catch (err) {
      setNotice({ tone: "danger", text: err instanceof Error ? err.message : "Could not load the access list" });
    }
  }, []);
  useEffect(() => {
    // Deferred one tick so the fetch's state updates never run synchronously inside the effect.
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setNotice(null);
    try {
      setNotice({ tone: "success", text: await action() });
      await load();
    } catch (err) {
      setNotice({ tone: "danger", text: err instanceof Error ? err.message : "Something went wrong" });
    } finally {
      setBusy(false);
    }
  }

  function add(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await call("POST", "/api/portal/admin/access", { email, company });
      setEmail("");
      return `Access added for ${email}. They have been emailed a link to set their password.`;
    });
  }

  const pending = rows.filter((r) => r.status.toLowerCase() === "active" && !r.loginCreated && companies.includes(r.company)).length;
  const shown = useMemo(() => {
    const f = filter.trim().toLowerCase();
    return rows.filter((r) => !f || r.email.includes(f) || r.company.toLowerCase().includes(f));
  }, [rows, filter]);

  if (viewing) {
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => setViewing(null)} className={`${buttonStyles.ghost} ${buttonSizes.sm}`}>
          <Icon name="chevronLeft" size={14} /> Back to client access
        </button>
        <h2 className="text-lg font-semibold text-fg">{viewing}</h2>
        <PortalFiles company={viewing} canUpload={false} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-elev-1">
        <h3 className="text-[15px] font-semibold text-fg">Give a client access</h3>
        <p className="mt-1 text-sm text-fg-muted">They get an email to choose their own password. They will only ever see this company&apos;s folder.</p>
        <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block">
            <span className={fieldLabelStyles}>Client email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputStyles} placeholder="name@company.com" required />
          </label>
          <label className="block">
            <span className={fieldLabelStyles}>Company folder</span>
            <select value={company} onChange={(e) => setCompany(e.target.value)} className={inputStyles} required>
              <option value="">Choose a company…</option>
              {companies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={busy} className={`${buttonStyles.primary} ${buttonSizes.md}`}>
            Add &amp; send invite
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-surface shadow-elev-1">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <h3 className="text-[15px] font-semibold text-fg">Client access ({rows.length})</h3>
          <input value={filter} onChange={(e) => setFilter(e.target.value)} className={`${inputStyles} h-9 max-w-xs`} placeholder="Search email or company" />
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => load(true)} className={`${buttonStyles.ghost} ${buttonSizes.sm}`}>
              <Icon name="refresh" size={14} /> Refresh
            </button>
            {pending > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!window.confirm(`Send invite emails to ${pending} client login(s) that haven't been invited yet?`)) return;
                  void run(async () => {
                    const r = await call("POST", "/api/portal/admin/invite", { allPending: true });
                    return `Invites sent: ${r.invited}.${r.failed?.length ? ` Failed: ${r.failed.join(", ")}` : ""}`;
                  });
                }}
                className={`${buttonStyles.primary} ${buttonSizes.sm}`}
              >
                Invite all pending ({pending})
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-fg-subtle">
              <tr>
                <th className="px-5 py-2.5 font-medium">Email</th>
                <th className="px-5 py-2.5 font-medium">Company</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium">Invited</th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((r) => {
                const active = r.status.toLowerCase() === "active";
                const folderExists = companies.includes(r.company);
                return (
                  <tr key={r.row}>
                    <td className="px-5 py-3 text-fg">{r.email}</td>
                    <td className="px-5 py-3">
                      {folderExists ? (
                        <button type="button" onClick={() => setViewing(r.company)} className="text-left font-medium text-primary hover:underline">
                          {r.company}
                        </button>
                      ) : (
                        <span className="text-fg-muted">{r.company}</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={active ? (folderExists ? "success" : "warning") : "neutral"}>{active && !folderExists ? "No folder" : r.status || "—"}</Badge>
                    </td>
                    <td className="px-5 py-3 text-fg-muted">{r.loginCreated || "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      {active && folderExists && (
                        <button type="button" disabled={busy} onClick={() => run(async () => { await call("POST", "/api/portal/admin/invite", { row: r.row }); return `Invite sent to ${r.email}.`; })} className={`${buttonStyles.ghost} ${buttonSizes.sm}`}>
                          {r.loginCreated ? "Resend invite" : "Send invite"}
                        </button>
                      )}
                      {(active || r.status.toLowerCase() === "disabled") && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            const next = active ? "Disabled" : "Active";
                            if (active && !window.confirm(`Turn off portal access for ${r.email}?`)) return;
                            void run(async () => { await call("PATCH", "/api/portal/admin/access", { row: r.row, status: next }); return `${r.email} is now ${next.toLowerCase()}.`; });
                          }}
                          className={`${active ? buttonStyles.danger : buttonStyles.secondary} ${buttonSizes.sm} ml-2`}
                        >
                          {active ? "Turn off" : "Turn on"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!shown.length && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-fg-muted">
                    No client access yet. Add one above, or import the prepared list into the &quot;_Portal access&quot; sheet in the Shared Drive.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
