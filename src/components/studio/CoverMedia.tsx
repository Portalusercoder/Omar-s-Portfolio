"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { publicPath } from "@/lib/utils";

type Props = {
  src: string;
  video?: string;
  sizes: string;
  priority?: boolean;
  draggable?: boolean;
};

function isVideoUrl(url: string) {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

/** Cover image, or a muted looping video when the cover itself is a video. */
export function CoverMedia({ src, video, sizes, priority, draggable }: Props) {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const media = publicPath(src);
  const clip = publicPath(video || (isVideoUrl(media) ? media : ""));
  const poster = clip && (clip === media || isVideoUrl(media)) ? "" : media;

  return (
    <>
      {poster ? (
        <Image
          src={poster}
          alt=""
          fill
          priority={priority}
          draggable={draggable}
          sizes={sizes}
          className="object-cover"
        />
      ) : null}
      {clip && (!reduceMotion || !poster) ? (
        <video
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          src={clip}
          poster={poster || undefined}
          muted
          loop={!reduceMotion}
          playsInline
          autoPlay={!reduceMotion}
          preload="metadata"
          aria-hidden
        />
      ) : null}
    </>
  );
}
