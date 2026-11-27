import type { Metadata } from "next";
import { cookies } from "next/headers";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { CLIENT_NAVIGATION, STAFF_NAVIGATION } from "@/components/dashboard/navigation";
import { ThemeProvider } from "@/components/dashboard/ThemeProvider";
import { PORTAL_ROOT_ID, SIDEBAR_COOKIE, THEME_BOOT_SCRIPT, THEME_COOKIE, type ThemePreference } from "@/components/dashboard/shell-config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isStaffRole } from "@/lib/portal";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

function readThemePreference(value: string | undefined): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

export default async function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile:
    | {
        full_name: string | null;
        role: "client" | "staff" | "admin";
      }
    | null = null;

  if (user) {
    const { data } = await supabase.from("users").select("full_name, role").eq("id", user.id).maybeSingle();

    profile = data;
  }

  const cookieStore = await cookies();
  const themePreference = readThemePreference(cookieStore.get(THEME_COOKIE)?.value);
  const sidebarCollapsed = cookieStore.get(SIDEBAR_COOKIE)?.value === "collapsed";
  const isStaff = isStaffRole(profile?.role);

  return (
    // className stays static on purpose: only THEME_BOOT_SCRIPT and ThemeProvider toggle `.dark`.
    <div id={PORTAL_ROOT_ID} className="portal-root min-h-dvh bg-canvas text-fg" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      <ThemeProvider initialPreference={themePreference}>
        {user ? (
          <DashboardShell
            groups={isStaff ? STAFF_NAVIGATION : CLIENT_NAVIGATION}
            homeHref={isStaff ? "/portal/admin" : "/portal"}
            isStaff={isStaff}
            initialCollapsed={sidebarCollapsed}
            user={{
              name: profile?.full_name || user.email || "Portal user",
              email: user.email ?? null,
              roleLabel: profile?.role || "client",
            }}
          >
            {children}
          </DashboardShell>
        ) : (
          children
        )}
      </ThemeProvider>
    </div>
  );
}
