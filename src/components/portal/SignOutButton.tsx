"use client";

import { Icon } from "@/components/dashboard/icons";
import { buttonSizes, buttonStyles } from "@/components/dashboard/ui";

export function SignOutButton({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/portal/session", { method: "DELETE" });
        window.location.href = "/portal/login";
      }}
      className={`${buttonStyles.secondary} ${buttonSizes.sm}`}
    >
      <Icon name="logout" size={14} /> {collapsed ? null : "Sign out"}
    </button>
  );
}
