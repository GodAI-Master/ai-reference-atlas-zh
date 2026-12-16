"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    pvuv?: (action: "event", eventName: string, properties?: Record<string, string>) => void;
  }
}

export default function PvuvClickTracker() {
  useEffect(() => {
    const trackClick = (event: MouseEvent) => {
      if (!event.isTrusted || event.button !== 0 || !(event.target instanceof Element)) return;

      const control = event.target.closest<HTMLElement>(
        'a, button, [role="button"], input[type="button"], input[type="submit"]',
      );
      if (
        !control ||
        control.getAttribute("aria-disabled") === "true" ||
        ("disabled" in control && Boolean((control as HTMLButtonElement | HTMLInputElement).disabled)) ||
        control.closest("[data-pvuv-ignore]")
      ) {
        return;
      }

      const area = control.closest("nav")
        ? "navigation"
        : control.closest("aside")
          ? "sidebar"
          : control.closest("footer")
            ? "footer"
            : "main";
      const tag = control.tagName.toLowerCase();
      const kind = tag === "a" ? "link" : tag === "button" || control.getAttribute("role") === "button" ? "button" : "input";

      window.pvuv?.("event", "ui_click", { area, control: kind });
    };

    document.addEventListener("click", trackClick, true);
    return () => document.removeEventListener("click", trackClick, true);
  }, []);

  return null;
}