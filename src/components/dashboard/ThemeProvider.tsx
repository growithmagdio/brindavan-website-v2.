"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { PORTAL_ROOT_ID, THEME_COOKIE, type ThemePreference } from "@/components/dashboard/shell-config";

export type { ThemePreference };

type ThemeContextValue = {
  preference: ThemePreference;
  resolved: "light" | "dark";
  setPreference: (next: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function systemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyTheme(dark: boolean, animate: boolean) {
  const root = document.getElementById(PORTAL_ROOT_ID);
  if (!root) return;
  if (animate) {
    // Cross-fade colours for one beat instead of snapping.
    root.classList.add("theme-switching");
    window.setTimeout(() => root.classList.remove("theme-switching"), 320);
  }
  root.classList.toggle("dark", dark);
}

export function ThemeProvider({ initialPreference, children }: { initialPreference: ThemePreference; children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(initialPreference);
  const [resolved, setResolved] = useState<"light" | "dark">("light");

  // Layout effect, not effect: on a soft navigation into /portal the inline boot script
  // never executes, so this is what keeps a dark-mode user from seeing a light frame.
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = (animate: boolean) => {
      const dark = preference === "dark" || (preference === "system" && systemPrefersDark());
      setResolved(dark ? "dark" : "light");
      applyTheme(dark, animate);
    };
    sync(false);
    if (preference !== "system") return;
    const onChange = () => sync(true);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => {
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    const dark = next === "dark" || (next === "system" && systemPrefersDark());
    applyTheme(dark, true);
    setResolved(dark ? "dark" : "light");
    setPreferenceState(next);
  }, []);

  return <ThemeContext.Provider value={{ preference, resolved, setPreference }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
