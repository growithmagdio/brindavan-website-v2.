// Plain (non-"use client") module: the server layout must read these as real values.
// Exporting them from a client module would hand the server a client reference instead.

export const THEME_COOKIE = "bv-theme";
export const SIDEBAR_COOKIE = "bv-sidebar";
export const PORTAL_ROOT_ID = "portal-root";

export type ThemePreference = "light" | "dark" | "system";

/**
 * Runs inline as the first child of the portal root, before first paint, so a dark-mode
 * visitor never sees a white flash. The root's className is static on the server; this
 * script and ThemeProvider are the only things that toggle `.dark`.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var r=document.getElementById("${PORTAL_ROOT_ID}");var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark|system)/);var t=m?m[1]:"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(r&&d)r.classList.add("dark");}catch(e){}})();`;
