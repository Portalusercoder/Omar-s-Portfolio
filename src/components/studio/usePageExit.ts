"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** How long the current page takes to dissolve before the next one loads. */
const EXIT_MS = 450;

let fallback = 0;

/**
 * Fades the current page out before a client-side navigation. Internal link
 * clicks are held for EXIT_MS while `html[data-leaving]` dissolves #content
 * (globals.css), then the same link is clicked again and Next navigates as
 * usual. The new page fades in from app/template.tsx.
 */
export function usePageExit() {
  const pathname = usePathname();

  useEffect(() => {
    window.clearTimeout(fallback);
    delete document.documentElement.dataset.leaving;
  }, [pathname]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let replaying = false;
    let exitTimer = 0;

    const onClick = (event: MouseEvent) => {
      if (replaying || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      event.preventDefault();
      event.stopPropagation();
      const root = document.documentElement;
      if (root.dataset.leaving) return;
      root.dataset.leaving = "true";

      exitTimer = window.setTimeout(() => {
        replaying = true;
        anchor.click();
        replaying = false;
        // If the navigation never lands, don't leave the page blank.
        fallback = window.setTimeout(() => delete root.dataset.leaving, 3000);
      }, EXIT_MS);
    };

    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.clearTimeout(exitTimer);
    };
  }, []);
}
