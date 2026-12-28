"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PIcon } from "@/components/client-portal/icons";
import { FileBadge, Panel, btn, formatDate, useToast } from "@/components/client-portal/ui";

export type DriveItem = { id: string; name: string; mimeType: string; size: number; modifiedTime: string; isFolder: boolean };
type Listing = { folder: { id: string; name: string }; trail: { id: string; name: string }[]; items: DriveItem[]; uploadsFolderName: string };

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.zip";
const ALLOWED = ACCEPT.replace(/\./g, "").split(",");
const MAX_MB = 100;

export function ext(name: string) {
  const e = name.split(".").pop()?.toLowerCase() || "file";
  return e === "xls" ? "xlsx" : e === "doc" ? "docx" : e === "jpeg" || e === "png" || e === "heic" ? "jpg" : e.length > 4 ? "file" : e;
}
export function size(bytes: number) {
  if (!bytes) return "";
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
export const downloadHref = (id: string, company?: string) => `/api/portal/download/${id}${company ? `?company=${encodeURIComponent(company)}` : ""}`;

export async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { cache: "no-store", ...init, headers: { "Content-Type": "application/json", ...(init?.headers || {}) } });
  if (res.status === 401) {
    window.location.assign("/portal/login");
    throw new Error("Please sign in again.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "Something went wrong");
  return body as T;
}

/** One company's folders and files, styled like the client portal design. */
export function FileBrowser({ company, startFolder, onFolder }: { company?: string; startFolder?: string; onFolder?: (id: string) => void }) {
  const [folder, setFolder] = useState(startFolder || "");
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const query = company ? `&company=${encodeURIComponent(company)}` : "";

  const load = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        setListing(await getJson<Listing>(`/api/portal/files?folder=${encodeURIComponent(id)}${query}`));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not open this folder");
      } finally {
        setLoading(false);
      }
    },
    [query],
  );

  useEffect(() => {
    const t = setTimeout(() => void load(folder), 0);
    return () => clearTimeout(t);
  }, [folder, load]);

  const open = (id: string) => {
    setFilter("");
    setFolder(id);
    onFolder?.(id);
  };

  const f = filter.trim().toLowerCase();
  const items = (listing?.items ?? []).filter((i) => !f || i.name.toLowerCase().includes(f));
  const folders = items.filter((i) => i.isFolder);
  const files = items.filter((i) => !i.isFolder);

  return (
    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#F1EBF8] px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1 text-[14px]">
          {(listing?.trail ?? []).map((crumb, i, all) => (
            <span key={crumb.id} className="flex items-center gap-1">
              {i > 0 && <PIcon name="chevron" size={14} className="text-[#C9BEDB]" />}
              {i === all.length - 1 ? (
                <span className="font-semibold text-[#22113D]">{crumb.name}</span>
              ) : (
                <button type="button" onClick={() => open(crumb.id)} className="rounded font-semibold text-[#6747B3] hover:underline">
                  {crumb.name}
                </button>
              )}
            </span>
          ))}
        </div>
        <div className="relative w-full sm:w-[220px]">
          <PIcon name="search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9D93B0]" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter this folder"
            aria-label="Filter this folder"
            className="w-full rounded-[11px] bg-[#F6F2FC] py-2 pl-8 pr-3 text-[13.5px] placeholder:text-[#9D93B0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7858C0]"
          />
        </div>
        <button type="button" onClick={() => load(folder)} className={btn.ghost} aria-label="Refresh">
          <PIcon name="clock" size={15} /> Refresh
        </button>
      </div>

      {error ? (
        <p className="m-5 rounded-[12px] bg-[#FDECEC] px-4 py-3 text-[14px] text-[#B42318]">{error}</p>
      ) : loading && !listing ? (
        <div className="space-y-2 p-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="cp-shimmer h-14 rounded-[14px] bg-[#F4EEFC]" />
          ))}
        </div>
      ) : (
        <div className={loading ? "opacity-60 transition" : "transition"}>
          {folders.length > 0 && (
            <div className="grid gap-2.5 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
              {folders.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => open(item.id)}
                  className="group flex items-center gap-3 rounded-[16px] bg-[#FBF9FE] px-3.5 py-3 text-left ring-1 ring-[#EEE6F8] transition hover:-translate-y-0.5 hover:bg-white hover:ring-[#D8C8F2] hover:shadow-[0_12px_28px_-18px_rgba(103,71,179,0.5)]"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-gradient-to-br from-[#EDE3FB] to-[#F8E8F8] text-[#6747B3]">
                    <PIcon name="folder" size={19} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#22113D]">{item.name}</span>
                  <PIcon name="chevron" size={15} className="text-[#C9BEDB] transition group-hover:translate-x-0.5 group-hover:text-[#6747B3]" />
                </button>
              ))}
            </div>
          )}
          {files.length > 0 && (
            <ul className="divide-y divide-[#F1EBF8] border-t border-[#F1EBF8]">
              {files.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <FileBadge type={ext(item.name)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-[#22113D]">{item.name}</span>
                    <span className="block text-[12.5px] text-[#9D93B0]">{[item.modifiedTime ? formatDate(item.modifiedTime) : "", size(item.size)].filter(Boolean).join(" · ")}</span>
                  </span>
                  <a href={downloadHref(item.id, company)} className={`${btn.secondary} !px-3 !py-2 !text-[13px]`}>
                    <PIcon name="download" size={15} /> <span className="hidden sm:inline">Download</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {!folders.length && !files.length && (
            <div className="grid place-items-center px-6 py-14 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-[#F4EEFC] text-[#7858C0]">
                <PIcon name="folder" size={24} />
              </span>
              <p className="mt-3 text-[15px] font-semibold text-[#22113D]">{f ? "Nothing matches that filter" : "This folder is empty"}</p>
              <p className="mt-1 text-[13.5px] text-[#64567A]">{f ? "Try another word." : "Brindavan will add documents here when they are ready."}</p>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

type UploadState = { name: string; progress: number; status: "uploading" | "done" | "error"; message?: string };

/** Drag-and-drop uploader. Files go straight from the browser into "<Company>/Client Uploads" in Google Drive. */
export function Uploader({ onDone }: { onDone?: (sent: DriveItem[]) => void }) {
  const toast = useToast();
  const [drag, setDrag] = useState(false);
  const [items, setItems] = useState<UploadState[]>([]);
  const input = useRef<HTMLInputElement>(null);

  async function uploadOne(file: File, index: number): Promise<DriveItem | null> {
    const set = (patch: Partial<UploadState>) => setItems((list) => list.map((u, i) => (i === index ? { ...u, ...patch } : u)));
    try {
      const { uploadUrl } = await getJson<{ uploadUrl: string }>("/api/portal/upload", {
        method: "POST",
        body: JSON.stringify({ name: file.name, size: file.size, mimeType: file.type }),
      });
      const result = await new Promise<{ id: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl);
        xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
        xhr.upload.onprogress = (e) => e.lengthComputable && set({ progress: Math.round((e.loaded / e.total) * 100) });
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(JSON.parse(xhr.responseText)) : reject(new Error("Upload failed, please try again")));
        xhr.onerror = () => reject(new Error("Upload failed, check your connection"));
        xhr.send(file);
      });
      // The file is already in Drive; this only records it in the activity log, so a failure here is not an upload failure.
      await fetch("/api/portal/upload/complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileId: result.id }) }).catch(() => null);
      set({ status: "done", progress: 100 });
      return { id: result.id, name: file.name, mimeType: file.type, size: file.size, modifiedTime: new Date().toISOString(), isFolder: false };
    } catch (err) {
      set({ status: "error", message: err instanceof Error ? err.message : "Upload failed" });
      return null;
    }
  }

  async function add(list: FileList | null) {
    if (!list?.length) return;
    const picked: File[] = [];
    for (const file of Array.from(list)) {
      const e = file.name.split(".").pop()?.toLowerCase() || "";
      if (!ALLOWED.includes(e)) toast(`“${file.name}” can't be uploaded. Use PDF, Word, Excel, images, CSV or ZIP.`);
      else if (file.size > MAX_MB * 1024 * 1024) toast(`“${file.name}” is over ${MAX_MB} MB. Split it or zip it first.`);
      else picked.push(file);
    }
    if (!picked.length) return;
    const start = items.length;
    setItems((l) => [...l, ...picked.map((f) => ({ name: f.name, progress: 0, status: "uploading" as const }))]);
    const done: DriveItem[] = [];
    for (let i = 0; i < picked.length; i++) {
      const item = await uploadOne(picked[i], start + i);
      if (item) done.push(item);
    }
    const sent = done.length;
    if (input.current) input.current.value = "";
    const failed = picked.length - sent;
    if (sent) toast(sent === 1 ? "Your file was sent to Brindavan." : `${sent} files were sent to Brindavan.`, "success");
    if (failed) toast(failed === 1 ? "One file could not be sent. Please try it again." : `${failed} files could not be sent. Please try them again.`);
    if (sent) onDone?.(done);
  }

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void add(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[20px] border-2 border-dashed px-6 py-10 text-center transition ${
          drag ? "border-[#7858C0] bg-[#F4EEFC]" : "border-[#E2D6F3] bg-[#FBF9FE] hover:border-[#B9A3E3] hover:bg-white"
        }`}
      >
        <span className="grid h-14 w-14 place-items-center rounded-[18px] bg-gradient-to-br from-[#6747B3] to-[#B04FC4] text-white shadow-[0_14px_30px_-14px_rgba(103,71,179,0.9)]">
          <PIcon name="upload" size={24} />
        </span>
        <span className="mt-1 text-[16px] font-semibold text-[#22113D]">Drop files here or choose from your computer</span>
        <span className="text-[13px] text-[#64567A]">PDF, Word, Excel, images, CSV or ZIP · up to {MAX_MB} MB each</span>
        <input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => add(e.target.files)} />
      </label>
      {items.length > 0 && (
        <ul className="mt-4 space-y-2">
          {items.map((u, i) => (
            <li key={`${u.name}-${i}`} className="rounded-[14px] bg-[#FBF9FE] px-4 py-3 ring-1 ring-[#EEE6F8]">
              <div className="flex items-center gap-3">
                <FileBadge type={ext(u.name)} />
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{u.name}</span>
                <span className={`text-[12.5px] font-semibold ${u.status === "error" ? "text-[#B42318]" : u.status === "done" ? "text-[#1F7A4D]" : "text-[#6747B3]"}`}>
                  {u.status === "done" ? "Sent" : u.status === "error" ? "Failed" : `${u.progress}%`}
                </span>
              </div>
              {u.status === "uploading" && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EEE6F8]">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#6747B3] to-[#B04FC4] transition-[width]" style={{ width: `${u.progress}%` }} />
                </div>
              )}
              {u.message && <p className="mt-1.5 text-[12.5px] text-[#B42318]">{u.message}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
