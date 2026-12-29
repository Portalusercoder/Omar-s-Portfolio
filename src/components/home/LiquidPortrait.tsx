"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { publicPath } from "@/lib/utils";

/**
 * The regular photo sits in front. A blob of "liquid" follows the pointer and
 * cuts a hole through it, revealing the robe portrait behind.
 *
 * The blob is a chain of soft circles that chase each other with different
 * lag. They are summed into a field on a small canvas, then thresholded, so
 * neighbouring circles fuse together like metaballs.
 *
 * On touch screens there is no hover, so the liquid drives itself: it swipes
 * across the photo in smooth curved strokes, mostly over the face. A finger
 * takes over while it is down and the wandering resumes where it lifted.
 */

const BLOBS = [
  { follow: 0.24, size: 1 },
  { follow: 0.17, size: 0.84 },
  { follow: 0.12, size: 0.7 },
  { follow: 0.09, size: 0.57 },
  { follow: 0.07, size: 0.45 },
];

/** Mask resolution relative to CSS pixels. Low on purpose: cheap, and soft edges. */
const MASK_SCALE = 1 / 2;
/** Field value at which the liquid edge sits. */
const EDGE_LOW = 0.4;
const EDGE_HIGH = 0.52;
/** Visible liquid radius as a fraction of the full gradient radius (where the field crosses the edge). */
const VISIBLE_RATIO = 0.54;

type Blob = { x: number; y: number };

export function LiquidPortrait() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    const mask = document.createElement("canvas");
    const mctx = mask.getContext("2d", { willReadFrequently: true });
    if (!ctx || !mctx) return;

    const backEl = backRef.current;
    if (!backEl) return;
    const back: HTMLImageElement = backEl;
    const onBackLoad = () => wake();
    back.addEventListener("load", onBackLoad);

    let W = 0;
    let H = 0;
    let raf = 0;
    let active = false;
    let grow = 0;
    const pointer = { x: 0, y: 0 };
    const blobs: Blob[] = BLOBS.map(() => ({ x: 0, y: 0 }));

    // Touch screens: wander on our own (unless the user prefers reduced motion).
    const touchQuery = window.matchMedia("(pointer: coarse) and (hover: none)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let auto = false;
    let manual = false; // a finger (or cursor) is driving
    const swipe = { x0: 0, y0: 0, cx: 0, cy: 0, x1: 0, y1: 0, t0: 0, dur: 1 };

    function nextSwipe(time: number) {
      swipe.x0 = pointer.x;
      swipe.y0 = pointer.y;
      // Two thirds of the strokes land on the face band, the rest roam the photo.
      const onFace = Math.random() < 0.65;
      swipe.x1 = W * (onFace ? 0.22 + Math.random() * 0.56 : 0.08 + Math.random() * 0.84);
      swipe.y1 = H * (onFace ? 0.14 + Math.random() * 0.32 : 0.08 + Math.random() * 0.84);
      const dx = swipe.x1 - swipe.x0;
      const dy = swipe.y1 - swipe.y0;
      const len = Math.hypot(dx, dy) || 1;
      // Bend each stroke into an arc so it reads as a swipe, not a straight slide.
      const bend = (Math.random() - 0.5) * 0.8 * len;
      swipe.cx = (swipe.x0 + swipe.x1) / 2 - (dy / len) * bend;
      swipe.cy = (swipe.y0 + swipe.y1) / 2 + (dx / len) * bend;
      swipe.dur = 650 + Math.random() * 600 + len * 0.9;
      swipe.t0 = time + Math.random() * 160; // tiny breath between strokes
    }

    function stepAuto(time: number) {
      if (W <= 0 || H <= 0) return;
      if (!swipe.t0) nextSwipe(time);
      const p = (time - swipe.t0) / swipe.dur;
      if (p < 0) return;
      if (p >= 1) {
        pointer.x = swipe.x1;
        pointer.y = swipe.y1;
        nextSwipe(time);
        return;
      }
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const u = 1 - e;
      pointer.x = u * u * swipe.x0 + 2 * u * e * swipe.cx + e * e * swipe.x1;
      pointer.y = u * u * swipe.y0 + 2 * u * e * swipe.cy + e * e * swipe.y1;
    }

    function syncAuto() {
      auto = touchQuery.matches && !motionQuery.matches;
      if (auto && !manual) {
        if (grow < 0.02) {
          pointer.x = W * 0.5;
          pointer.y = H * 0.3;
          blobs.forEach((blob) => {
            blob.x = pointer.x;
            blob.y = pointer.y;
          });
        }
        swipe.t0 = 0;
        active = true;
      } else if (!auto && !manual) {
        active = false;
      }
      wake();
    }

    function resize() {
      const rect = wrap!.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.max(1, Math.round(W * dpr));
      canvas!.height = Math.max(1, Math.round(H * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      mask.width = Math.max(1, Math.ceil(W * MASK_SCALE));
      mask.height = Math.max(1, Math.ceil(H * MASK_SCALE));
      wake();
    }

    function draw(time: number) {
      ctx!.clearRect(0, 0, W, H);
      if (!back.complete || !back.naturalWidth || grow <= 0) return;

      // Size of the liquid, based on the stage.
      const visible = Math.min(90, Math.max(40, Math.min(W, H) * 0.12));
      const field = visible / VISIBLE_RATIO;

      // 1. Sum soft circles into a field.
      mctx!.globalCompositeOperation = "source-over";
      mctx!.clearRect(0, 0, mask.width, mask.height);
      mctx!.globalCompositeOperation = "lighter";
      blobs.forEach((blob, i) => {
        const wobble = 1 + 0.09 * Math.sin(time * 0.004 + i * 1.7);
        const r = field * BLOBS[i].size * grow * wobble * MASK_SCALE;
        if (r < 0.5) return;
        const cx = blob.x * MASK_SCALE;
        const cy = blob.y * MASK_SCALE;
        const g = mctx!.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        mctx!.fillStyle = g;
        mctx!.fillRect(cx - r, cy - r, r * 2, r * 2);
      });

      // 2. Threshold the field so close circles fuse into one liquid shape.
      const image = mctx!.getImageData(0, 0, mask.width, mask.height);
      const px = image.data;
      for (let i = 3; i < px.length; i += 4) {
        const t = Math.min(1, Math.max(0, (px[i] / 255 - EDGE_LOW) / (EDGE_HIGH - EDGE_LOW)));
        px[i] = t * t * (3 - 2 * t) * 255;
      }
      mctx!.globalCompositeOperation = "source-over";
      mctx!.putImageData(image, 0, 0);

      // 3. Draw the back photo, then keep only what is inside the liquid.
      const s = Math.max(W / back.naturalWidth, H / back.naturalHeight);
      const w = back.naturalWidth * s;
      const h = back.naturalHeight * s;
      ctx!.imageSmoothingEnabled = true;
      ctx!.imageSmoothingQuality = "high";
      ctx!.globalCompositeOperation = "source-over";
      ctx!.drawImage(back, (W - w) / 2, (H - h) / 2, w, h);
      ctx!.globalCompositeOperation = "destination-in";
      ctx!.drawImage(mask, 0, 0, W, H);
      ctx!.globalCompositeOperation = "source-over";
    }

    function tick(time: number) {
      raf = 0;
      if (auto && !manual) {
        active = true;
        stepAuto(time);
      }
      grow += ((active ? 1 : 0) - grow) * (active ? 0.14 : 0.09);
      if (!active && grow < 0.01) grow = 0;

      blobs.forEach((blob, i) => {
        const target = i === 0 ? pointer : blobs[i - 1];
        blob.x += (target.x - blob.x) * BLOBS[i].follow;
        blob.y += (target.y - blob.y) * BLOBS[i].follow;
      });

      draw(time);
      if (active || grow > 0) raf = requestAnimationFrame(tick);
    }

    function wake() {
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function move(event: PointerEvent) {
      const rect = wrap!.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (!active && grow < 0.02) {
        blobs.forEach((blob) => {
          blob.x = pointer.x;
          blob.y = pointer.y;
        });
      }
      manual = true;
      active = true;
      wake();
    }

    function leave() {
      manual = false;
      if (auto) {
        swipe.t0 = 0; // carry on wandering from where the finger lifted
        active = true;
      } else {
        active = false;
      }
      wake();
    }

    function up(event: PointerEvent) {
      if (event.pointerType !== "mouse") leave();
    }

    resize();
    syncAuto();
    touchQuery.addEventListener("change", syncAuto);
    motionQuery.addEventListener("change", syncAuto);
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    wrap.addEventListener("pointerenter", move);
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerdown", move);
    wrap.addEventListener("pointerup", up);
    wrap.addEventListener("pointerleave", leave);
    wrap.addEventListener("pointercancel", leave);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      touchQuery.removeEventListener("change", syncAuto);
      motionQuery.removeEventListener("change", syncAuto);
      wrap.removeEventListener("pointerenter", move);
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerdown", move);
      wrap.removeEventListener("pointerup", up);
      wrap.removeEventListener("pointerleave", leave);
      wrap.removeEventListener("pointercancel", leave);
      back.removeEventListener("load", onBackLoad);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative aspect-[5/4] h-[min(62dvh,calc(100vw*4/5))] w-[min(100vw,calc(62dvh*5/4))] touch-none overflow-hidden md:aspect-[2.2/1] md:h-auto md:w-full md:max-w-[min(100%,calc(100dvh*2.2/1))]"
    >
      <Image
        src={publicPath("/omar-portrait-2x.jpg")}
        alt="Omar"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      {/* Source for the canvas only; never shown directly. */}
      <Image
        ref={backRef}
        src={publicPath("/omar-portrait-chrome5-2x.jpg")}
        alt=""
        aria-hidden
        fill
        priority
        sizes="100vw"
        className="invisible object-cover object-center"
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
