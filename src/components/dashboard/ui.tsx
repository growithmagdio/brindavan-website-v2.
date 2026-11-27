import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "@/components/dashboard/icons";

/* ── Class recipes (shared so every control has the same height, radius and focus ring) ── */

const buttonBase =
  "focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-sans font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

export const buttonStyles = {
  primary: `${buttonBase} bg-primary-solid text-white shadow-elev-1 hover:bg-primary-hover`,
  secondary: `${buttonBase} border border-line-strong bg-surface text-fg hover:border-primary/40 hover:bg-surface-2`,
  ghost: `${buttonBase} text-fg-muted hover:bg-surface-2 hover:text-fg`,
  danger: `${buttonBase} border border-danger/25 bg-surface text-danger hover:border-danger/50 hover:bg-danger-soft`,
} as const;

export const buttonSizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
  icon: "h-9 w-9",
} as const;

export const inputStyles =
  "focus-ring h-10 w-full rounded-xl border border-line-strong bg-surface px-3.5 font-sans text-sm text-fg placeholder:text-fg-subtle transition-[border-color,box-shadow] duration-150 hover:border-fg-subtle/50 focus:border-primary";

export const fieldLabelStyles = "mb-1.5 block font-sans text-xs font-medium text-fg-muted";

/* ── Layout primitives ── */

export function Enter({ delay = 0, className = "", children }: { delay?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`enter min-w-0 ${className}`} style={{ "--enter-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

type CardProps = {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
  as?: "section" | "div";
};

export function Card({ title, description, action, children, className = "", bodyClassName = "", id, as = "section" }: CardProps) {
  const Element = as;
  return (
    <Element id={id} className={`min-w-0 scroll-mt-24 rounded-2xl border border-line bg-surface shadow-elev-1 ${className}`}>
      {title ? (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
          <div className="min-w-0">
            <h3 className="font-sans text-[15px] font-semibold tracking-[-0.01em] text-fg">{title}</h3>
            {description ? <p className="mt-1 font-sans text-sm leading-6 text-fg-muted">{description}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={`${title ? "px-5 pb-5 pt-4 sm:px-6 sm:pb-6" : "p-5 sm:p-6"} ${bodyClassName}`}>{children}</div>
    </Element>
  );
}

type PageHeaderProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
};

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>
        <h1 className="mt-2 font-sans text-[clamp(1.6rem,2.6vw,2.1rem)] font-bold leading-tight tracking-[-0.02em] text-fg">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-fg-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-3 text-fg-muted",
  primary: "bg-primary-soft text-primary-soft-fg",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function Badge({ tone = "neutral", icon, children }: { tone?: BadgeTone; icon?: IconName; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-sans text-2xs font-semibold ${BADGE_TONES[tone]}`}>
      {icon ? <Icon name={icon} size={12} strokeWidth={2.25} /> : null}
      {children}
    </span>
  );
}

export function EmptyState({ icon, title, children }: { icon: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface-2 px-6 py-10 text-center">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface text-fg-subtle shadow-elev-1">
        <Icon name={icon} />
      </span>
      <p className="mt-3 font-sans text-sm font-semibold text-fg">{title}</p>
      {children ? <p className="mt-1 max-w-sm font-sans text-sm text-fg-muted">{children}</p> : null}
    </div>
  );
}

export function Alert({ tone, children }: { tone: "success" | "danger" | "warning"; children: ReactNode }) {
  const styles = {
    success: "border-success/25 bg-success-soft text-success",
    danger: "border-danger/25 bg-danger-soft text-danger",
    warning: "border-warning/25 bg-warning-soft text-warning",
  }[tone];
  const icon: IconName = tone === "success" ? "check" : "alert";
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 font-sans text-sm ${styles}`}>
      <Icon name={icon} size={18} className="mt-px shrink-0" />
      <span>{children}</span>
    </div>
  );
}

/** Full-width notice for account states that block the normal dashboard. */
export function AccountNotice({ tone = "primary", title, children }: { tone?: "primary" | "warning"; title: string; children: ReactNode }) {
  return (
    <div className="enter mx-auto mt-6 max-w-xl rounded-2xl border border-line bg-surface p-8 text-center shadow-elev-2">
      <span className={`mx-auto grid h-12 w-12 place-items-center rounded-2xl ${tone === "warning" ? "bg-warning-soft text-warning" : "bg-primary-soft text-primary"}`}>
        <Icon name={tone === "warning" ? "alert" : "lock"} size={22} />
      </span>
      <h1 className="mt-5 font-sans text-xl font-semibold tracking-[-0.01em] text-fg">{title}</h1>
      <p className="mt-2 font-sans text-sm leading-6 text-fg-muted">{children}</p>
    </div>
  );
}
