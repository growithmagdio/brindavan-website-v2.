"use client";

import { useMemo, useState } from "react";
import { MASTER_FOLDERS, PORTAL_COPY } from "@/data/portal";
import { PIcon } from "../icons";
import { Badge, FileBadge, Panel, SectionHeader, btn, formatDate, formatSize, inputCls, useToast } from "../ui";
import type { PortalState } from "../PortalApp";

function FolderArt({ tone }: { tone: string }) {
  const k = tone.replace("#", "");
  return (
    <svg viewBox="0 0 96 72" className="h-[60px] w-[80px] drop-shadow-[0_10px_14px_rgba(103,71,179,0.25)]" aria-hidden>
      <defs>
        <linearGradient id={`b${k}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tone} stopOpacity="0.95" />
          <stop offset="1" stopColor={tone} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={`f${k}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <path d="M6 14a6 6 0 0 1 6-6h20l7 7h45a6 6 0 0 1 6 6v39a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6z" fill={`url(#b${k})`} />
      <rect x="16" y="14" width="58" height="36" rx="3" fill="#fff" opacity="0.95" />
      <rect x="22" y="21" width="30" height="3" rx="1.5" fill={tone} opacity="0.35" />
      <rect x="22" y="28" width="40" height="3" rx="1.5" fill={tone} opacity="0.2" />
      <path d="M4 30a6 6 0 0 1 6-6h76a6 6 0 0 1 6 6l-4 32a6 6 0 0 1-6 5H14a6 6 0 0 1-6-5z" fill={`url(#b${k})`} />
      <path d="M4 30a6 6 0 0 1 6-6h76a6 6 0 0 1 6 6l-1 6H5z" fill={`url(#f${k})`} opacity="0.5" />
    </svg>
  );
}

export function MasterFiles({ state }: { state: PortalState }) {
  const toast = useToast();
  const { folderId, setFolderId } = state;
  const folder = MASTER_FOLDERS.find((f) => f.id === folderId) ?? null;
  const [view, setView] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState("");

  const files = useMemo(() => (folder ? folder.files.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase())) : []), [folder, q]);

  const demoOpen = (name: string, kind: "preview" | "download") =>
    toast(`Demo: in the live portal, ${kind === "preview" ? "this opens" : "this downloads"} “${name}” through a private link that expires after 60 seconds.`);

  if (folder) {
    return (
      <div className="space-y-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#9D93B0]">
          <button type="button" onClick={() => setFolderId(null)} className="rounded-md px-1 text-[#6747B3] hover:underline">
            Master Files
          </button>
          <PIcon name="chevron" size={14} />
          <span className="text-[#22113D]">{folder.name}</span>
        </nav>
        <SectionHeader
          title={folder.name}
          actions={
            <button type="button" className={btn.secondary} onClick={() => setFolderId(null)}>
              <PIcon name="arrowLeft" size={16} /> All folders
            </button>
          }
        >
          {folder.description} · {folder.files.length} {folder.files.length === 1 ? "file" : "files"}
        </SectionHeader>

        <Panel className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#F1ECF7] p-4">
            <div className="relative min-w-[220px] flex-1">
              <PIcon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9D93B0]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search in ${folder.name}`} className={`${inputCls} pl-9`} aria-label="Search this folder" />
            </div>
            <button
              type="button"
              className={btn.secondary}
              onClick={() => toast(`Demo: “Download all” bundles the ${folder.files.length} files in ${folder.name} into one zip with a 60-second link.`)}
            >
              <PIcon name="download" size={16} /> Download all
            </button>
          </div>
          <div className="hidden grid-cols-[1fr_110px_130px_120px_96px] gap-3 px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#9D93B0] md:grid">
            <span>Name</span>
            <span>Size</span>
            <span>Updated</span>
            <span>Added by</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y divide-[#F1ECF7]">
            {files.map((f, i) => (
              <li key={f.id} className="cp-enter grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 hover:bg-[#FBF9FE] md:grid-cols-[1fr_110px_130px_120px_96px] md:px-5" style={{ animationDelay: `${i * 40}ms` }}>
                <span className="flex min-w-0 items-center gap-3">
                  <FileBadge type={f.type} />
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold">{f.name}</span>
                    <span className="block text-[12px] text-[#9D93B0] md:hidden">
                      {formatSize(f.sizeKb)} · {formatDate(f.updated)}
                    </span>
                  </span>
                </span>
                <span className="hidden text-[13.5px] text-[#64567A] md:block">{formatSize(f.sizeKb)}</span>
                <span className="hidden text-[13.5px] text-[#64567A] md:block">{formatDate(f.updated)}</span>
                <span className="hidden md:block">
                  <Badge tone={f.addedBy === "You" ? "blue" : "violet"}>{f.addedBy}</Badge>
                </span>
                <span className="flex justify-end gap-1">
                  <button type="button" className={btn.icon} aria-label={`Preview ${f.name}`} onClick={() => demoOpen(f.name, "preview")}>
                    <PIcon name="eye" size={17} />
                  </button>
                  <button type="button" className={btn.icon} aria-label={`Download ${f.name}`} onClick={() => demoOpen(f.name, "download")}>
                    <PIcon name="download" size={17} />
                  </button>
                </span>
              </li>
            ))}
            {files.length === 0 && <li className="px-5 py-10 text-center text-[14px] text-[#9D93B0]">No files match your search.</li>}
          </ul>
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Section 1"
        title="Master Files"
        actions={
          <div className="flex rounded-[12px] bg-white p-1 ring-1 ring-[#E5DCF1]">
            {(["grid", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={`grid h-8 w-9 place-items-center rounded-[9px] transition ${view === v ? "bg-[#6747B3] text-white" : "text-[#64567A] hover:text-[#6747B3]"}`}
                aria-label={`${v} view`}
              >
                <PIcon name={v} size={16} />
              </button>
            ))}
          </div>
        }
      >
        Company documents prepared and filed by Brindavan, organised in folders.
      </SectionHeader>

      <div className="flex gap-3 rounded-[18px] bg-gradient-to-r from-[#F1EAFD] to-[#FBEAF8] p-4 ring-1 ring-[#EADFF8] sm:p-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-white text-[#6747B3] shadow-sm">
          <PIcon name="lock" size={18} />
        </span>
        <div className="text-[14px] leading-[1.6] text-[#4B3F63]">
          <p className="font-semibold text-[#22113D]">{PORTAL_COPY.masterFilesNote[0]}</p>
          <p>{PORTAL_COPY.masterFilesNote.slice(1, 3).join(" ")}</p>
          <p className="font-semibold text-[#5A3BA8]">{PORTAL_COPY.masterFilesNote[3]}</p>
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {MASTER_FOLDERS.map((f, i) => {
            const latest = [...f.files].sort((a, b) => b.updated.localeCompare(a.updated))[0];
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFolderId(f.id)}
                className="cp-enter group relative overflow-hidden rounded-[22px] bg-white p-5 text-left ring-1 ring-[#EEE6F8] transition duration-500 hover:-translate-y-1 hover:shadow-[0_26px_50px_-28px_rgba(103,71,179,0.6)]"
                style={{ animationDelay: `${i * 55}ms` }}
              >
                <span aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-[0.12] blur-2xl transition duration-500 group-hover:opacity-30" style={{ background: f.tone }} />
                <span className="flex items-start justify-between">
                  <span className="transition duration-500 group-hover:-rotate-3 group-hover:scale-105">
                    <FolderArt tone={f.tone} />
                  </span>
                  <span className="rounded-full bg-[#F4EEFC] px-2.5 py-1 text-[12px] font-semibold text-[#5A3BA8]">{f.files.length} files</span>
                </span>
                <span className="mt-4 block text-[17px] font-semibold text-[#22113D]">{f.name}</span>
                <span className="mt-1 block text-[13.5px] text-[#64567A]">{f.description}</span>
                <span className="mt-4 flex items-center justify-between border-t border-[#F1ECF7] pt-3 text-[12.5px] text-[#9D93B0]">
                  <span>Updated {formatDate(latest.updated, { day: "numeric", month: "short" })}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#6747B3] opacity-0 transition group-hover:opacity-100">
                    Open <PIcon name="arrowRight" size={14} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <Panel className="overflow-hidden">
          <ul className="divide-y divide-[#F1ECF7]">
            {MASTER_FOLDERS.map((f) => (
              <li key={f.id}>
                <button type="button" onClick={() => setFolderId(f.id)} className="flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-[#FBF9FE]">
                  <span className="grid h-10 w-10 place-items-center rounded-[12px]" style={{ background: `${f.tone}1a`, color: f.tone }}>
                    <PIcon name="folder" size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold">{f.name}</span>
                    <span className="block truncate text-[12.5px] text-[#9D93B0]">{f.description}</span>
                  </span>
                  <span className="text-[13px] text-[#64567A]">{f.files.length} files</span>
                  <PIcon name="chevron" size={16} className="text-[#9D93B0]" />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
