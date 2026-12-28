import Image from "next/image";
import Link from "next/link";
import { SignOutButton } from "@/components/portal/SignOutButton";
import { LOGO_SRC } from "@/lib/constants";

export function PortalHeader({ title, subtitle, email }: { title: string; subtitle: string; email: string }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="focus-ring rounded-lg">
          <Image src={LOGO_SRC} alt="Brindavan Accounts" width={135} height={36} className="h-8 w-auto" style={{ width: "auto" }} priority />
        </Link>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-xs text-fg-muted sm:inline">{email}</span>
          <SignOutButton />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-6 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{subtitle}</p>
        <h1 className="mt-1 text-[clamp(1.4rem,2.4vw,2rem)] font-semibold tracking-[-0.02em] text-fg">{title}</h1>
      </div>
    </header>
  );
}
