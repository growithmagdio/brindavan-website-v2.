"use client";

import { useEffect, useRef, useState } from "react";
import { PORTAL_COPY, UPLOAD_CATEGORIES, type PortalUpload, type UploadStatus } from "@/data/portal";
import { PIcon } from "../icons";
import { Badge, FileBadge, Panel, SectionHeader, btn, formatDate, formatSize, inputCls, useToast } from "../ui";
import type { PortalState } from "../PortalApp";

type Stage = "uploading" | "scanning" | "done";
type QueueItem = { id: string; name: string; sizeKb: number; type: string; progress: number; stage: Stage };

const ALLOWED = ["pdf", "xlsx", "xls", "csv", "docx", "doc", "jpg", "jpeg", "png", "zip"];
const MAX_MB = 50;

const STATUS_TONE: Record<UploadStatus, "violet" | "amber" | "green"> = { Received: "violet", "In review": "amber", Filed: "green" };

export function ClientUploads({ state }: { state: PortalState }) {
  const toast = useToast();
  const { uploads, setUploads } = state;
  const [category, setCategory] = useState<(typeof UPLOAD_CATEGORIES)[number]>(UPLOAD_CATEGORIES[0]);
  const [note, setNote] = useState("");
  const [drag, setDrag] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [filter, setFilter] = useState<"All" | UploadStatus>("All");
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => { window.clearInterval(t); window.clearTimeout(t); });
  }, []);

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const accepted: QueueItem[] = [];
    for (const file of Array.from(list)) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ALLOWED.includes(ext)) {
        toast(`“${file.name}” isn't an accepted file type. Use PDF, Excel, Word, CSV, images or ZIP.`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        toast(`“${file.name}” is over ${MAX_MB} MB. Split it or zip it first.`);
        continue;
      }
      accepted.push({ id: `${Date.now()}-${file.name}`, name: file.name, sizeKb: file.size / 1024, type: ext === "xls" ? "xlsx" : ext === "jpeg" || ext === "png" ? "jpg" : ext === "doc" ? "docx" : ext, progress: 0, stage: "uploading" });
    }
    if (!accepted.length) return;
    setQueue((q) => [...accepted, ...q]);
    // Simulated pipeline: upload -> malware scan -> received. Nothing leaves the browser in the demo.
    accepted.forEach((item) => {
      let step = 0;
      const steps = 7 + Math.floor(Math.random() * 5);
      const t = window.setInterval(() => {
        step += 1;
        const progress = Math.min(100, (step / steps) * 100);
        setQueue((q) => q.map((x) => (x.id === item.id ? { ...x, progress, stage: progress >= 100 ? "scanning" : "uploading" } : x)));
        if (progress >= 100) {
          window.clearInterval(t);
          const done = window.setTimeout(() => {
            setQueue((q) => q.map((x) => (x.id === item.id ? { ...x, stage: "done" } : x)));
            setUploads((u) => [{ id: item.id, name: item.name, category, sizeKb: item.sizeKb, uploaded: new Date().toISOString().slice(0, 10), status: "Received" } satisfies PortalUpload, ...u]);
            toast(`“${item.name}” received. Your accountant has been notified.`, "success");
          }, 1400);
          timers.current.push(done);
        }
      }, 190);
      timers.current.push(t);
    });
    setNote("");
  }

  const shown = uploads.filter((u) => filter === "All" || u.status === filter);

  return (
    <div className="space-y-5">
      <SectionHeader eyebrow="Section 2" title="Client Uploads">
        {PORTAL_COPY.uploadsNote}
      </SectionHeader>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Panel className="p-4 sm:p-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`relative grid place-items-center overflow-hidden rounded-[18px] border-2 border-dashed px-5 py-10 text-center transition ${
              drag ? "border-[#7858C0] bg-[#F1EAFD]" : "border-[#DCCDF2] bg-[#FBF9FE]"
            }`}
          >
            <span aria-hidden className={`absolute inset-x-0 -bottom-24 mx-auto h-48 w-[70%] rounded-full bg-[#D060D0]/15 blur-3xl transition ${drag ? "opacity-100" : "opacity-50"}`} />
            <span className={`relative grid h-16 w-16 place-items-center rounded-[20px] bg-gradient-to-br from-[#7858C0] to-[#D060D0] text-white shadow-[0_16px_30px_-14px_rgba(120,88,192,0.9)] transition duration-500 ${drag ? "scale-110 -rotate-6" : ""}`}>
              <PIcon name="upload" size={28} />
            </span>
            <p className="relative mt-4 text-[17px] font-semibold text-[#22113D]">Drag and drop files here</p>
            <p className="relative mt-1 text-[13.5px] text-[#64567A]">PDF, Excel, Word, CSV, images or ZIP · up to {MAX_MB} MB each</p>
            <button type="button" className={`${btn.primary} relative mt-5`} onClick={() => input.current?.click()}>
              <PIcon name="plus" size={16} /> Choose files
            </button>
            <input ref={input} type="file" multiple hidden accept={ALLOWED.map((x) => `.${x}`).join(",")} onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#4B3F63]">Folder</span>
              <select value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className={inputCls}>
                {UPLOAD_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#4B3F63]">Note for your accountant (optional)</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. November receipts" className={inputCls} />
            </label>
          </div>

          {queue.length > 0 && (
            <ul className="mt-4 space-y-2">
              {queue.map((q) => (
                <li key={q.id} className="cp-enter flex items-center gap-3 rounded-[14px] bg-[#FBF9FE] p-3 ring-1 ring-[#F1ECF7]">
                  <FileBadge type={q.type} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate text-[13.5px] font-semibold">{q.name}</span>
                      <span className="shrink-0 text-[12px] font-semibold text-[#6747B3]">
                        {q.stage === "uploading" ? `${Math.round(q.progress)}%` : q.stage === "scanning" ? "Scanning for viruses…" : "Received"}
                      </span>
                    </span>
                    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#EEE6F8]">
                      <span
                        className={`block h-full rounded-full transition-all duration-200 ${q.stage === "done" ? "bg-[#2FBF71]" : q.stage === "scanning" ? "cp-shimmer bg-[#D060D0]" : "bg-gradient-to-r from-[#7858C0] to-[#D060D0]"}`}
                        style={{ width: `${q.stage === "uploading" ? q.progress : 100}%` }}
                      />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel className="p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold">What happens after you upload</h2>
          <ol className="mt-4 space-y-4">
            {[
              { t: "Encrypted upload", d: "Your file travels over HTTPS straight into private storage in Singapore." },
              { t: "Virus scan", d: "Every file is scanned before anyone at Brindavan opens it." },
              { t: "Accountant notified", d: "Your accountant gets an alert and the file shows here as Received." },
              { t: "Filed", d: "Once processed, the status changes to Filed and it's kept for the retention period." },
            ].map((s, i) => (
              <li key={s.t} className="flex gap-3.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#F1EAFD] text-[13px] font-bold text-[#6747B3]">{i + 1}</span>
                <span>
                  <span className="block text-[14px] font-semibold">{s.t}</span>
                  <span className="block text-[13px] leading-[1.5] text-[#64567A]">{s.d}</span>
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1ECF7] p-4 sm:px-5">
          <h2 className="text-[17px] font-semibold">Your uploads</h2>
          <div className="flex flex-wrap gap-1.5">
            {(["All", "Received", "In review", "Filed"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition ${filter === f ? "bg-[#22113D] text-white" : "bg-[#F4EEFC] text-[#5A3BA8] hover:bg-[#EADFF8]"}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <ul className="divide-y divide-[#F1ECF7]">
          {shown.map((u) => (
            <li key={u.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <FileBadge type={u.name.split(".").pop() ?? "pdf"} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold">{u.name}</span>
                <span className="block text-[12.5px] text-[#9D93B0]">
                  {u.category} · {formatSize(u.sizeKb)} · {formatDate(u.uploaded)}
                </span>
              </span>
              <Badge tone={STATUS_TONE[u.status]} dot>
                {u.status}
              </Badge>
            </li>
          ))}
          {shown.length === 0 && <li className="px-5 py-10 text-center text-[14px] text-[#9D93B0]">Nothing here yet.</li>}
        </ul>
      </Panel>
    </div>
  );
}
