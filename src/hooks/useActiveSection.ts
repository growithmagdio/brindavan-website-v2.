"use client";

import { useEffect, useState } from "react";

/**
 * Scroll-spy: returns the id of the section currently in the reading band
 * (roughly the upper third of the viewport). Keeps the last match between sections.
 */
export function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  const key = ids.join("|");

  useEffect(() => {
    if (!enabled) return;

    const elements = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (elements.length === 0) return;

    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
        // Pinned to the bottom of the page: the last section wins even if it is short.
        const scrollable = document.documentElement.scrollHeight > window.innerHeight + 4;
        if (scrollable && window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
          setActive(elements[elements.length - 1].id);
          return;
        }
        const first = elements.find((element) => visible.get(element.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [enabled, key]);

  return enabled ? active : null;
}
