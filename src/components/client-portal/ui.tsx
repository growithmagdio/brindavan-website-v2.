"use client";

import { createPortal } from "react-dom";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { PIcon } from "./icons";

export const SGT = "Asia/Singapore";

export function formatDate(iso: string | Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  const d = typeof iso === "string" ? new Date(iso.length === 10 ? `${iso}T12:00:00+08:00` : iso) : iso;
  return new Intl.DateTimeFormat("en-SG", { ...opts, timeZone: SGT }).format(d);
}

export function formatSize(kb: number) {
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`;
}

export function Panel({ children, className = "", as: As = "section", ...rest }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" } & Record<string, unknown>) {
  return (
    <As className={`rounded-[20px] bg-white shadow-[0_1px_0_rgba(34,17,61,0.04),0_12px_32px_-18px_rgba(103,71,179,0.28)] ring-1 ring-[#EEE6F8] ${className}`} {...rest}>
      {children}
    </As>
  );
}

const BADGE_TONES = {
  violet: "bg-[#F1EAFD] text-[#5A3BA8]",
  green: "bg-[#E7F6EE] text-[#1F7A4D]",
  amber: "bg-[#FFF3DD] text-[#9A5B00]",
  red: "bg-[#FDECEC] text-[#B42318]",
  grey: "bg-[#F2F0F5] text-[#5E5670]",
  blue: "bg-[#EAEDFC] text-[#3F4FC0]",
} as const;

export function Badge({ tone = "violet", children, dot = false }: { tone?: keyof typeof BADGE_TONES; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none ${BADGE_TONES[tone]}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const TYPE_TONES: Record<string, string> = { pdf: "#C2410C", xlsx: "#15803D", docx: "#1D4ED8", jpg: "#9333EA", zip: "#6747B3", xbrl: "#0E7490" };

export function FileBadge({ type }: { type: string }) {
  const color = TYPE_TONES[type] ?? "#6747B3";
  return (
    <span className="relative grid h-10 w-9 shrink-0 place-items-end rounded-[8px] pb-1" style={{ background: `${color}14`, boxShadow: `inset 0 0 0 1px ${color}2e` }} aria-hidden>
      <span className="text-[9px] font-bold uppercase tracking-wide" style={{ color }}>
        {type}
      </span>
    </span>
  );
}

export function SectionHeader({ eyebrow, title, children, actions }: { eyebrow?: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow !text-[13px]">{eyebrow}</p>}
        <h1 className="mt-2 text-[clamp(1.7rem,2.6vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.01em] text-[#22113D]">{title}</h1>
        {children && <div className="mt-2 text-[15px] leading-[1.55] text-[#64567A]">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#6747B3] px-4 py-2.5 text-[14px] font-semibold text-white transition hover:-translate-y-px hover:bg-[#7858C0] hover:shadow-[0_10px_24px_-10px_rgba(103,71,179,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7858C0] disabled:opacity-50",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-[12px] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#22113D] ring-1 ring-[#E5DCF1] transition hover:ring-[#7858C0] hover:text-[#6747B3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7858C0]",
  ghost:
    "inline-flex items-center justify-center gap-1.5 rounded-[10px] px-2.5 py-2 text-[13px] font-semibold text-[#6747B3] transition hover:bg-[#F4EEFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7858C0]",
  icon: "grid h-9 w-9 place-items-center rounded-[10px] text-[#64567A] transition hover:bg-[#F4EEFC] hover:text-[#6747B3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7858C0]",
};

export const inputCls =
  "w-full rounded-[12px] bg-white px-3.5 py-2.5 text-[14px] text-[#22113D] ring-1 ring-[#E5DCF1] placeholder:text-[#9D93B0] transition focus:outline-none focus:ring-2 focus:ring-[#7858C0]";

/* ---------- toasts ---------- */
type Toast = { id: number; text: string; tone: "info" | "success" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);
  const push = useCallback((text: string, tone: Toast["tone"] = "info") => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, text, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed left-1/2 top-4 z-[1200] flex w-[min(92vw,440px)] -translate-x-1/2 flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="cp-toast pointer-events-auto flex items-start gap-3 rounded-[14px] bg-[#22113D] px-4 py-3 text-[13.5px] leading-[1.45] text-white shadow-[0_18px_40px_-16px_rgba(34,17,61,0.6)]">
            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${t.tone === "success" ? "bg-[#2FBF71]" : "bg-[#7858C0]"}`}>
              <PIcon name={t.tone === "success" ? "check" : "sparkle"} size={12} strokeWidth={2.4} />
            </span>
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- modal ---------- */
export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  // Rendered into <body> so no animated (transformed) parent can trap the fixed overlay.
  return createPortal(
    <div className="fixed inset-0 z-[1100] flex items-end justify-center bg-[#22113D]/40 p-3 backdrop-blur-[3px] sm:items-center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`cp-pop max-h-[92dvh] w-full overflow-y-auto rounded-[22px] bg-white p-5 shadow-2xl sm:p-7 ${wide ? "max-w-[760px]" : "max-w-[540px]"}`}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-[20px] font-semibold text-[#22113D]">{title}</h2>
          <button type="button" onClick={onClose} className={btn.icon} aria-label="Close">
            <PIcon name="close" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function openAssistant(flow?: "support" | "booking" | "lead") {
  window.dispatchEvent(new CustomEvent("brindavan-assistant", { detail: { flow } }));
}
