"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  clearHandoff,
  COVER_EASE,
  COVER_IN_MS,
  peekHandoff,
  setHandoff,
  slugOf,
} from "@/lib/coverTransition";

/** How long the current page takes to dissolve before the next one loads. */
const EXIT_MS = 450;

let fallback = 0;

const fullScreen = { left: "0px", top: "0px", width: "100vw", height: "100dvh" };

/**
 * Lays a copy of a cover image over the page and grows it to fill the screen.
 * Returns a function that pins it there once the animation is done.
 */
function growCover(cover: HTMLElement, slug: string) {
  const img = cover.querySelector("img");
  const video = cover.querySelector("video");
  if (!img && !video) return null;
  const rect = cover.getBoundingClientRect();
  const start = {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  };

  const el = document.createElement("div");
  Object.assign(el.style, start, {
    position: "fixed",
    overflow: "hidden",
    zIndex: "100",
    background: "#111111",
    pointerEvents: "none",
  });
  if (img) {
    const copy = document.createElement("img");
    copy.src = img.currentSrc || img.src;
    copy.alt = "";
    Object.assign(copy.style, { display: "block", width: "100%", height: "100%", objectFit: "cover" });
    el.append(copy);
  } else if (video) {
    const copy = document.createElement("video");
    copy.src = video.currentSrc || video.src;
    copy.muted = true;
    copy.playsInline = true;
    copy.autoplay = true;
    copy.loop = true;
    Object.assign(copy.style, { display: "block", width: "100%", height: "100%", objectFit: "cover" });
    el.append(copy);
  }
  document.body.append(el);
  setHandoff({ el, slug });

  const anim = el.animate([start, fullScreen], {
    duration: COVER_IN_MS,
    easing: COVER_EASE,
    fill: "forwards",
  });
  return () => {
    Object.assign(el.style, fullScreen);
    anim.cancel();
  };
}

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
    // A cover copy only belongs to the project it was opened for.
    if (peekHandoff()?.slug !== slugOf(pathname)) clearHandoff();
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

      // A work cover grows to fill the screen first, as if stepping into the project.
      const cover = anchor.querySelector<HTMLElement>("[data-cover]");
      const grow = cover ? growCover(cover, slugOf(url.pathname)) : null;

      exitTimer = window.setTimeout(() => {
        grow?.();
        replaying = true;
        anchor.click();
        replaying = false;
        // If the navigation never lands, don't leave the page blank.
        fallback = window.setTimeout(() => {
          delete root.dataset.leaving;
          clearHandoff();
        }, 3000);
      }, cover ? COVER_IN_MS : EXIT_MS);
    };

    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.clearTimeout(exitTimer);
    };
  }, []);
}
