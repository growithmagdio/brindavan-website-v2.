import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/dashboard/icons";
import { PortalLoginForm } from "@/components/portal/PortalLoginForm";
import { LOGO_SRC } from "@/lib/constants";
import { currentUser } from "@/lib/portal-session";

export const metadata: Metadata = {
  title: "Portal Login",
  description: "Sign in to the Brindavan Accounts client portal.",
};

const ASSURANCES: { icon: IconName; title: string; body: string }[] = [
  { icon: "lock", title: "Private by design", body: "Each client sees only their own company's files. Every request is checked on the server." },
  { icon: "audit", title: "Every action recorded", body: "Uploads and downloads are written to an activity log your accountant can review." },
  { icon: "upload", title: "Send files directly", body: "Upload documents straight into your company folder. No email attachments needed." },
];

export default async function PortalLoginPage() {
  const user = await currentUser();
  if (user) {
    redirect(user.kind === "staff" ? "/portal/admin" : "/portal");
  }

  return (
    <div className="force-light grid min-h-dvh bg-canvas font-sans lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Brand panel: glass vault visual (Higgsfield) under the portal promise. */}
      <aside className="relative hidden overflow-hidden bg-[#22113D] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
        <Image src="/media/portal/vault-1120.webp" alt="" fill priority sizes="55vw" className="object-cover object-[50%_70%] opacity-90" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#22113D]/85 via-[#22113D]/25 to-[#22113D]/90" />

        <Link href="/" className="relative inline-flex w-fit items-center rounded-xl bg-white px-4 py-2.5 shadow-elev-2">
          <Image src={LOGO_SRC} alt="Brindavan Accounts" width={150} height={40} priority className="h-8 w-auto" style={{ width: "auto" }} />
        </Link>

        <div className="relative max-w-lg">
          <p className="enter text-xs font-semibold uppercase tracking-[0.2em] text-[#E5B8F2]">Client portal</p>
          <h2 className="enter mt-3 text-[clamp(2rem,3.2vw,2.9rem)] font-medium leading-[1.04] tracking-[-0.02em]" style={{ "--enter-delay": "80ms" } as React.CSSProperties}>
            Your books, filings and documents, <span className="text-[#E9C8F7]">in one secure place.</span>
          </h2>
          <ul className="mt-7 grid gap-2.5 xl:grid-cols-3 short:mt-5">
            {ASSURANCES.map((item, index) => (
              <li
                key={item.title}
                className="enter rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15 backdrop-blur-md"
                style={{ "--enter-delay": `${200 + index * 90}ms` } as React.CSSProperties}
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/15">
                  <Icon name={item.icon} size={16} />
                </span>
                <span className="mt-2.5 block text-[13.5px] font-semibold">{item.title}</span>
                <span className="mt-1 block text-[12.5px] leading-5 text-white/70 short:hidden">{item.body}</span>
              </li>
            ))}
          </ul>
        </div>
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
        <div className="flex flex-1 items-center justify-center py-12 short:py-4">
          <div className="w-full max-w-sm">
            <Suspense>
              <PortalLoginForm />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}
