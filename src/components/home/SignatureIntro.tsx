"use client";

import { useEffect, useRef, useState } from "react";
import { publicPath } from "@/lib/utils";

/**
 * Landing intro: the signature writes itself on a black screen, from the "O"
 * to the final "e", then the screen fades away to reveal the page.
 *
 * public/signature.png       white ink on transparent (the signature itself)
 * public/signature-time.png  per-pixel "when does the pen pass here" map
 *                            R,G = 16-bit time, B = 255 where there is ink
 *
 * Every frame reveals the pixels whose time has come and clips the signature
 * to them, so the ink follows the pen path stroke by stroke.
 */

const DRAW_MS = 2000;
const HOLD_MS = 300;
/** Length of the black lifting off. The page rises in on the same clock. */
const FADE_MS = 1000;

/** True once the intro has played, so client-side navigation back home skips it. */
let played = false;

/** Mostly steady pen speed with a gentle start and finish. */
function ease(p: number) {
  const smooth = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  return 0.6 * p + 0.4 * smooth;
}

type Phase = "drawing" | "fading" | "done";

export function SignatureIntro() {
  const [phase, setPhase] = useState<Phase>(played ? "done" : "drawing");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shouldPlay = useRef(!played);

  useEffect(() => {
    if (phase !== "fading") return;
    const id = window.setTimeout(() => setPhase("done"), FADE_MS + 60);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Tell the page (via CSS, see globals.css) whether the intro is playing,
  // so the page content can rise in as the black lifts instead of sitting
  // fully visible underneath it.
  useEffect(() => {
    const root = document.documentElement;
    if (phase === "drawing") root.dataset.intro = "playing";
    else if (phase === "fading") root.dataset.intro = "leaving";
    return () => {
      delete root.dataset.intro;
    };
  }, [phase]);

  useEffect(() => {
    if (!shouldPlay.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let cancelled = false;
    let raf = 0;
    let holdTimer = 0;

    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(holdTimer);
      played = true;
      setPhase("fading");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Reduced motion: no intro at all.
      played = true;
      const id = window.setTimeout(() => setPhase("done"), 0);
      return () => window.clearTimeout(id);
    }

    const sig = new window.Image();
    const timeMap = new window.Image();
    sig.src = publicPath("/signature.png");
    timeMap.src = publicPath("/signature-time.png");

    let mask: HTMLCanvasElement | null = null;
    let maskCtx: CanvasRenderingContext2D | null = null;
    let cleanup = () => {};

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };

    const compose = () => {
      if (!mask) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sig, 0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";
    };

    const start = () => {
      const tw = timeMap.naturalWidth;
      const th = timeMap.naturalHeight;
      const read = document.createElement("canvas");
      read.width = tw;
      read.height = th;
      const readCtx = read.getContext("2d", { willReadFrequently: true });
      if (!readCtx) return finish();
      readCtx.drawImage(timeMap, 0, 0);
      const src = readCtx.getImageData(0, 0, tw, th).data;

      // Sort the inked pixels by time (counting sort over the 16-bit values).
      const total = tw * th;
      const counts = new Uint32Array(65537);
      let valid = 0;
      for (let i = 0; i < total; i++) {
        if (src[i * 4 + 2] === 255) {
          counts[((src[i * 4] << 8) | src[i * 4 + 1]) + 1]++;
          valid++;
        }
      }
      for (let t = 0; t < 65536; t++) counts[t + 1] += counts[t];
      const fillAt = counts.slice(0, 65536);
      const order = new Int32Array(valid);
      const times = new Uint16Array(valid);
      for (let i = 0; i < total; i++) {
        if (src[i * 4 + 2] === 255) {
          const t = (src[i * 4] << 8) | src[i * 4 + 1];
          const pos = fillAt[t]++;
          order[pos] = i;
          times[pos] = t;
        }
      }

      mask = document.createElement("canvas");
      mask.width = tw;
      mask.height = th;
      maskCtx = mask.getContext("2d");
      if (!maskCtx) return finish();
      const maskImage = maskCtx.createImageData(tw, th);
      const maskData = maskImage.data;

      size();
      const onResize = () => {
        size();
        compose();
      };
      window.addEventListener("resize", onResize);

      // Any click or key skips straight to the page.
      const skip = () => finish();
      window.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skip);

      let ptr = 0;
      const t0 = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const p = Math.min(1, (now - t0) / DRAW_MS);
        const limit = Math.floor(ease(p) * 65535);

        let minX = tw;
        let minY = th;
        let maxX = -1;
        let maxY = -1;
        while (ptr < valid && times[ptr] <= limit) {
          const i = order[ptr++];
          maskData[i * 4 + 3] = 255;
          const x = i % tw;
          const y = (i / tw) | 0;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        if (maxX >= 0) {
          maskCtx!.putImageData(maskImage, 0, 0, minX, minY, maxX - minX + 1, maxY - minY + 1);
        }
        compose();

        if (p < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          holdTimer = window.setTimeout(finish, HOLD_MS);
        }
      };
      raf = requestAnimationFrame(tick);

      cleanup = () => {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
      };
    };

    Promise.all([sig.decode(), timeMap.decode()])
      .then(() => {
        if (!cancelled) start();
      })
      .catch(finish);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(holdTimer);
      cleanup();
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden
      className={`intro-overlay fixed inset-0 z-[100] flex items-center justify-center bg-black ease-[cubic-bezier(0.33,0,0.2,1)] transition-opacity duration-[1000ms] ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* The ink dissolves a beat before the black lifts, so nothing is cut off. */}
      <canvas
        ref={canvasRef}
        className={`aspect-[2/1] w-[min(94vw,900px,140vh)] transition-opacity duration-[700ms] ease-in-out ${
          phase === "fading" ? "opacity-0" : "opacity-100"
        }`}
      />
      {/* Phones and small tablets only: this site is built for a big screen. */}
      <p
        className={`absolute inset-x-0 bottom-0 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-[11px] uppercase tracking-[0.22em] text-[#ffffff]/50 transition-opacity duration-[700ms] ease-in-out [font-family:var(--font-chakra),var(--font-outfit),system-ui,sans-serif] lg:hidden ${
          phase === "fading" ? "opacity-0" : "opacity-100"
        }`}
      >
        Best viewed on desktop
      </p>
    </div>
  );
}
