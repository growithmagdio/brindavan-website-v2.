"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/dashboard/icons";
import { LABEL_TRANSITION, RAIL_ITEM, RailTooltip, labelStyle } from "@/components/dashboard/sidebar-parts";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton({ collapsed = false }: { collapsed?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/portal/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={pending}
      aria-label={collapsed ? "Sign out" : undefined}
      className={`${RAIL_ITEM} text-fg-muted hover:bg-danger-soft hover:text-danger disabled:opacity-60`}
    >
      <Icon name="logout" className="shrink-0" />
      <span className="min-w-0 flex-1 overflow-hidden text-left">
        <span className={`block whitespace-nowrap pl-3 ${LABEL_TRANSITION}`} style={labelStyle(collapsed)}>
          {pending ? "Signing out…" : "Sign out"}
        </span>
      </span>
      <RailTooltip label="Sign out" show={collapsed} />
    </button>
  );
}
