import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: token("canvas"),
        surface: { DEFAULT: token("surface"), 2: token("surface-2"), 3: token("surface-3") },
        line: { DEFAULT: token("line"), strong: token("line-strong") },
        fg: { DEFAULT: token("fg"), muted: token("fg-muted"), subtle: token("fg-subtle") },
        primary: {
          DEFAULT: token("primary"),
          solid: token("primary-solid"),
          hover: token("primary-hover"),
          soft: token("primary-soft"),
          "soft-fg": token("primary-soft-fg"),
        },
        ring: token("ring"),
        success: { DEFAULT: token("success"), soft: token("success-soft") },
        warning: { DEFAULT: token("warning"), soft: token("warning-soft") },
        danger: { DEFAULT: token("danger"), soft: token("danger-soft") },
        series: { 1: token("series-1"), 2: token("series-2"), 3: token("series-3") },
        status: { good: token("status-good"), warning: token("status-warning"), critical: token("status-critical") },
        grid: token("grid"),
        axis: token("axis"),
        brand: {
          accent: "#D42C13",
          "accent-light": "#F73B20",
          "accent-dark": "#A8200C",
          "accent-bg": "#FDEDEA",
          "accent-border": "#E7DCDB",
          dark: "#360802",
          muted: "#7A5A55",
          soft: "#9A7F7A",
          "light-bg": "#FFFFFF",
          white: "#FFFFFF",
        },
        // Jeton-reference palette (public site).
        signal: { DEFAULT: "#F73B20", ink: "#D42C13", tint: "#F84D35" },
        ink: { DEFAULT: "#360802", soft: "#7A5A55" },
        ash: "#ABABAB",
        sand: "#E7DCDB",
        linen: "#FDEDEA",
        citrus: "#F5FFBB",
        mint: "#BCFFBB",
        coral: "#FB2D54",
        cobalt: "#477EE9",
        emerald: "#34C771",
      },
      fontFamily: {
        // Single typeface (Sequel Sans substitute). "serif" maps to it too, so emphasis stays in-family.
        sans: ["var(--font-manrope)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-manrope)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      maxWidth: {
        "screen-content": "72rem",
        "screen-portal": "84rem",
        "screen-hero": "64rem",
        page: "75rem",
        prose: "52rem",
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
        26: "6.5rem",
        30: "7.5rem",
        section: "clamp(4.5rem, 9vw, 6.5rem)",
      },
      borderRadius: {
        "4xl": "2rem",
        pill: "9999px",
        card: "16px",
        button: "12px",
        nav: "84px",
      },
      boxShadow: {
        // Jeton elevation: inverted lift (md) and warm orange glow (lg).
        soft: "rgba(0, 0, 0, 0.05) 0px -4px 16px 0px",
        card: "rgba(0, 0, 0, 0.05) 0px -4px 16px 0px",
        glow: "rgba(247, 59, 32, 0.1) 0px 8px 24px 0px, rgba(247, 59, 32, 0.05) 0px 2px 8px 0px",
        lift: "rgba(0, 0, 0, 0.05) 0px -4px 16px 0px",
        warm: "rgba(247, 59, 32, 0.1) 0px 8px 24px 0px, rgba(247, 59, 32, 0.05) 0px 2px 8px 0px",
        // Dashboard elevation scale: hairline-first, shadows stay whisper-quiet.
        "elev-1": "0 1px 2px rgb(var(--shadow-color) / 0.05)",
        "elev-2": "0 1px 2px rgb(var(--shadow-color) / 0.04), 0 4px 16px -4px rgb(var(--shadow-color) / 0.08)",
        "elev-3": "0 2px 4px rgb(var(--shadow-color) / 0.05), 0 16px 40px -8px rgb(var(--shadow-color) / 0.18)",
      },
      transitionTimingFunction: {
        // Fast-out, soft-landing curve used for the sidebar, drawers and indicators.
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
    },
  },
  plugins: [],
};
export default config;
