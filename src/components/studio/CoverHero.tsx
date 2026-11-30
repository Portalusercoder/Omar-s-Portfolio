"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import {
  clearHandoff,
  COVER_EASE,
  COVER_OUT_MS,
  peekHandoff,
} from "@/lib/coverTransition";

const frame = (r: { left: number; top: number; width: number; height: number }) => ({
  left: `${r.left}px`,
  top: `${r.top}px`,
  width: `${r.width}px`,
  height: `${r.height}px`,
});

/**
 * The case study's hero image. When the visitor came from a work cover, the
 * full-screen copy of that cover shrinks into this spot; otherwise it just shows.
 */
export function CoverHero({ slug, src, sizes }: { slug: string; src: string; sizes: string }) {
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const hero = box.current;
    const handoff = peekHandoff();
    if (!hero) return;
    if (!handoff || handoff.slug !== slug) {
      clearHandoff();
      return;
    }

    // Hidden before the first paint so the copy is the only thing on screen.
    hero.style.opacity = "0";
    const { el } = handoff;
    let cancelled = false;

    const frames = (n: number) =>
      new Promise<void>((resolve) => {
        const tick = () => (n-- <= 0 ? resolve() : requestAnimationFrame(tick));
        tick();
      });

    const run = async () => {
      const img = hero.querySelector("img");
      if (img && !img.complete) {
        await new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          window.setTimeout(resolve, 900);
        });
      }
      await frames(2);
      if (cancelled) return;

      const target = hero.getBoundingClientRect();
      const from = el.getBoundingClientRect();
      const anim = el.animate([frame(from), frame(target)], {
        duration: COVER_OUT_MS,
        easing: COVER_EASE,
        fill: "forwards",
      });
      await anim.finished.catch(() => undefined);
      if (cancelled) return;
      hero.style.opacity = "1";
      clearHandoff();
    };
    void run();

    return () => {
      cancelled = true;
      hero.style.opacity = "";
    };
  }, [slug]);

  return (
    <div ref={box} className="relative aspect-[16/10] overflow-hidden bg-black/20">
      <Image src={src} alt="" fill sizes={sizes} className="object-cover" priority />
    </div>
  );
}
