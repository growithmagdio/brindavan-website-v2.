import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon, type IconName } from "@/components/dashboard/icons";
import { PortalLoginForm } from "@/components/portal/PortalLoginForm";
import { LOGO_SRC } from "@/lib/constants";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Portal Login",
  description: "Sign in to the Brindavan Accounts client portal.",
};

const ASSURANCES: { icon: IconName; title: string; body: string }[] = [
  { icon: "lock", title: "Private by design", body: "Each client sees only their own company's files. Access is enforced in the database itself." },
  { icon: "audit", title: "Every action recorded", body: "Uploads, downloads and requests are written to an audit trail your accountant can review." },
  { icon: "calendar", title: "Deadlines in view", body: "ECI, Form C-S, Annual Return and GST dates are counted down on your dashboard." },
];

export default async function PortalLoginPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/portal");
  }

  return (
    <div className="grid min-h-dvh bg-canvas font-sans lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Brand panel: always deep purple so it reads the same in light and dark. */}
      <aside className="relative hidden overflow-hidden bg-[#2A1747] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.08]"
          style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1.2px)", backgroundSize: "24px 24px" }}
        />

        <Link href="/" className="relative inline-flex w-fit items-center rounded-xl bg-white px-4 py-2.5 shadow-elev-2">
          <Image src={LOGO_SRC} alt="Brindavan Accounts" width={150} height={40} priority className="h-8 w-auto" style={{ width: "auto" }} />
        </Link>

        <div className="relative max-w-lg">
          <p className="enter text-xs font-semibold uppercase tracking-[0.2em] text-[#D9C6F2]">Client portal</p>
          <h2 className="enter mt-4 text-[clamp(2rem,3.2vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.025em]" style={{ "--enter-delay": "80ms" } as React.CSSProperties}>
            Your books, filings and documents, <em className="font-serif font-normal italic text-[#E5D5FA]">in one secure place.</em>
          </h2>
          <ul className="mt-10 space-y-5">
            {ASSURANCES.map((item, index) => (
              <li key={item.title} className="enter flex gap-4" style={{ "--enter-delay": `${200 + index * 90}ms` } as React.CSSProperties}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
                  <Icon name={item.icon} size={18} />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-white/70">{item.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/50">Brindavan Lian Meng Pte Ltd · Singapore</p>
      </aside>

      <main className="flex flex-col px-6 py-10 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="focus-ring rounded-lg lg:invisible">
            <Image src={LOGO_SRC} alt="Brindavan Accounts" width={135} height={36} className="h-9 w-auto" style={{ width: "auto" }} />
          </Link>
          <Link href="/" className="focus-ring inline-flex items-center gap-1 rounded-lg text-sm font-medium text-fg-muted transition-colors hover:text-fg">
            <Icon name="chevronLeft" size={16} />
            Back to website
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <PortalLoginForm />
          </div>
        </div>
      </main>
    </div>
  );
}
