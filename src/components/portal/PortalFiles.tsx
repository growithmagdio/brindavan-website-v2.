"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/dashboard/icons";
import { Alert, buttonSizes, buttonStyles } from "@/components/dashboard/ui";

type Item = { id: string; name: string; mimeType: string; size: number; modifiedTime: string; isFolder: boolean };
type Listing = { folder: { id: string; name: string }; trail: { id: string; name: string }[]; items: Item[]; uploadsFolderName: string };
type UploadState = { name: string; progress: number; status: "uploading" | "done" | "error"; message?: string };

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.zip";

function formatSize(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
function formatDate(iso: string) {
  return iso ? new Date(iso).toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" }) : "";
}

/** Browse one company's folders and files. Clients can also upload into "<Company>/Client Uploads". */
export function PortalFiles({ company, canUpload }: { company?: string; canUpload: boolean }) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [folder, setFolder] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const query = company ? `&company=${encodeURIComponent(company)}` : "";

  const load = useCallback(
    async (folderId: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/portal/files?folder=${encodeURIComponent(folderId)}${query}`, { cache: "no-store" });
        if (res.status === 401) {
          window.location.href = "/portal/login";
          return;
        }
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || "Could not open this folder");
        setListing(body);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not open this folder");
      } finally {
        setLoading(false);
      }
    },
    [query],
  );

  useEffect(() => {
    // Deferred one tick so the fetch's state updates never run synchronously inside the effect.
    const timer = setTimeout(() => void load(folder), 0);
    return () => clearTimeout(timer);
  }, [folder, load]);

  async function uploadOne(file: File, index: number) {
    const set = (patch: Partial<UploadState>) => setUploads((list) => list.map((u, i) => (i === index ? { ...u, ...patch } : u)));
    try {
      const res = await fetch("/api/portal/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, size: file.size, mimeType: file.type }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Upload refused");
      const result = await new Promise<{ id: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", body.uploadUrl);
        xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
        xhr.upload.onprogress = (e) => e.lengthComputable && set({ progress: Math.round((e.loaded / e.total) * 100) });
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(JSON.parse(xhr.responseText)) : reject(new Error("Upload failed, please try again")));
        xhr.onerror = () => reject(new Error("Upload failed, check your connection"));
        xhr.send(file);
      });
      await fetch("/api/portal/upload/complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileId: result.id }) });
      set({ status: "done", progress: 100 });
    } catch (err) {
      set({ status: "error", message: err instanceof Error ? err.message : "Upload failed" });
    }
  }

  async function onPick(files: FileList | null) {
    if (!files?.length) return;
    const start = uploads.length;
    const picked = Array.from(files);
    setUploads((list) => [...list, ...picked.map((f) => ({ name: f.name, progress: 0, status: "uploading" as const }))]);
    for (let i = 0; i < picked.length; i++) await uploadOne(picked[i], start + i);
    if (inputRef.current) inputRef.current.value = "";
    void load(folder);
  }

  const folders = listing?.items.filter((i) => i.isFolder) ?? [];
  const files = listing?.items.filter((i) => !i.isFolder) ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="min-w-0 rounded-2xl border border-line bg-surface shadow-elev-1">
        <div className="flex flex-wrap items-center gap-1 border-b border-line px-5 py-4 text-sm">
          {(listing?.trail ?? []).map((crumb, i, all) => (
            <span key={crumb.id} className="flex items-center gap-1">
              {i > 0 && <Icon name="chevronRight" size={14} className="text-fg-subtle" />}
              {i === all.length - 1 ? (
                <span className="font-semibold text-fg">{crumb.name}</span>
              ) : (
                <button type="button" onClick={() => setFolder(crumb.id)} className="focus-ring rounded font-medium text-primary hover:underline">
                  {crumb.name}
                </button>
              )}
            </span>
          ))}
          <button type="button" onClick={() => load(folder)} className={`${buttonStyles.ghost} ${buttonSizes.sm} ml-auto`} aria-label="Refresh">
            <Icon name="refresh" size={14} /> Refresh
          </button>
        </div>

        {error ? (
          <div className="p-5">
            <Alert tone="danger">{error}</Alert>
          </div>
        ) : loading && !listing ? (
          <div className="p-10 text-center text-sm text-fg-muted">Opening your documents…</div>
        ) : (
          <ul className={`divide-y divide-line ${loading ? "opacity-60" : ""}`}>
            {folders.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => setFolder(item.id)} className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-surface-2">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon name="documents" size={17} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{item.name}</span>
                  <Icon name="chevronRight" size={16} className="text-fg-subtle" />
                </button>
              </li>
            ))}
            {files.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-5 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-fg-muted">
                  <Icon name="file" size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-fg">{item.name}</span>
                  <span className="block text-xs text-fg-subtle">
                    {[formatDate(item.modifiedTime), formatSize(item.size)].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <a href={`/api/portal/download/${item.id}${company ? `?company=${encodeURIComponent(company)}` : ""}`} className={`${buttonStyles.secondary} ${buttonSizes.sm}`}>
                  <Icon name="download" size={14} /> Download
                </a>
              </li>
            ))}
            {!folders.length && !files.length && <li className="p-10 text-center text-sm text-fg-muted">This folder is empty.</li>}
          </ul>
        )}
      </section>

      {canUpload && (
        <aside className="rounded-2xl border border-line bg-surface p-5 shadow-elev-1">
          <h3 className="text-[15px] font-semibold text-fg">Send documents to Brindavan</h3>
          <p className="mt-1 text-sm leading-6 text-fg-muted">
            Files go straight into your <strong>{listing?.uploadsFolderName ?? "Client Uploads"}</strong> folder. Up to 100 MB each: PDF, Word, Excel, images, CSV or ZIP.
          </p>
          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong px-4 py-8 text-center hover:border-primary/50 hover:bg-surface-2">
            <Icon name="upload" size={22} className="text-primary" />
            <span className="text-sm font-semibold text-fg">Choose files to upload</span>
            <input ref={inputRef} type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => onPick(e.target.files)} />
          </label>
          {uploads.length > 0 && (
            <ul className="mt-4 space-y-2">
              {uploads.map((u, i) => (
                <li key={`${u.name}-${i}`} className="rounded-lg bg-surface-2 px-3 py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-fg">{u.name}</span>
                    <span className={u.status === "error" ? "text-danger" : u.status === "done" ? "text-success" : "text-fg-muted"}>
                      {u.status === "done" ? "Uploaded" : u.status === "error" ? "Failed" : `${u.progress}%`}
                    </span>
                  </div>
                  {u.status === "uploading" && (
                    <div className="mt-1.5 h-1 overflow-hidden rounded bg-line">
                      <div className="h-full bg-primary-solid transition-[width]" style={{ width: `${u.progress}%` }} />
                    </div>
                  )}
                  {u.message && <p className="mt-1 text-danger">{u.message}</p>}
                </li>
              ))}
            </ul>
          )}
        </aside>
      )}
    </div>
  );
}
