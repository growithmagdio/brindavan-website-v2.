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
          accent: "#6B3FA0",
          "accent-light": "#8B5FC0",
          "accent-dark": "#4A2580",
          "accent-bg": "#F5F0FA",
          "accent-border": "#D4C4E8",
          dark: "#1A1A1A",
          muted: "#66637A",
          soft: "#7F7B92",
          "light-bg": "#FAFAFA",
          white: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-dm-serif)", "Georgia", "serif"],
      },
      maxWidth: {
        "screen-content": "72rem",
        "screen-portal": "84rem",
        "screen-hero": "64rem",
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
        pill: "999px",
      },
      boxShadow: {
        soft: "0 12px 40px rgba(21, 16, 32, 0.08)",
        card: "0 18px 48px rgba(21, 16, 32, 0.08)",
        glow: "0 16px 48px rgba(107, 63, 160, 0.18)",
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
