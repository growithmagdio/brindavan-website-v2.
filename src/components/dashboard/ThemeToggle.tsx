"use client";

import { useTheme, type ThemePreference } from "@/components/dashboard/ThemeProvider";
import { Icon, type IconName } from "@/components/dashboard/icons";

const OPTIONS: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "system", label: "System", icon: "system" },
  { value: "dark", label: "Dark", icon: "moon" },
];

/** Three-way segmented control; the thumb slides rather than the selection snapping. */
export function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const index = OPTIONS.findIndex((option) => option.value === preference);

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
        const next = OPTIONS[(index + step + OPTIONS.length) % OPTIONS.length];
        setPreference(next.value);
        event.currentTarget.querySelector<HTMLButtonElement>(`[data-theme-option="${next.value}"]`)?.focus();
      }}
      className="relative grid h-9 grid-cols-3 rounded-xl border border-line bg-surface-2 p-0.5">
      <span
        aria-hidden
        data-theme-thumb
        className="absolute bottom-0.5 left-0.5 top-0.5 w-[calc((100%-4px)/3)] rounded-[10px] border border-line bg-surface shadow-elev-1 transition-transform duration-300 ease-drawer"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {OPTIONS.map((option) => {
        const selected = option.value === preference;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            data-theme-option={option.value}
            aria-label={`${option.label} theme`}
            title={`${option.label} theme`}
            onClick={() => setPreference(option.value)}
            className={`focus-ring relative z-10 grid w-9 place-items-center rounded-[10px] transition-colors duration-200 ${selected ? "text-fg" : "text-fg-subtle hover:text-fg-muted"}`}
          >
            <Icon name={option.icon} size={16} />
          </button>
        );
      })}
    </div>
  );
}
