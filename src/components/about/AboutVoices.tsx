"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { PillButton } from "@/components/ui/PillButton";
import { publicPath } from "@/lib/utils";

/**
 * About me: one page, two voices.
 *
 * MA (間)     minimal. Silence, space, only what is needed. (default)
 * KAZARI (飾) maximal. Ornament, excess, everything alive.
 *
 * A single value drives the page: the `mode` query parameter. It is mirrored
 * onto `data-voice` on the root, and every visual change below is a CSS
 * variant of that attribute (`group-data-[voice=kazari]/about:`), so the
 * whole page switches together and each property eases on its own.
 *
 * Swap the photos by replacing public/portrait-bw.jpg and
 * public/portrait-liquid.jpg. Keep the same 4:5 crop for a clean crossfade.
 */

type Voice = "ma" | "kazari";

const VOICE_EVENT = "about:voice";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(VOICE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(VOICE_EVENT, onChange);
  };
}

function readVoice(): Voice {
  return new URLSearchParams(window.location.search).get("mode") === "kazari" ? "kazari" : "ma";
}

/** The prerendered HTML is always MA; the URL decides once the page hydrates. */
function readServerVoice(): Voice {
  return "ma";
}

function writeVoice(voice: Voice) {
  const url = new URL(window.location.href);
  url.searchParams.set("mode", voice);
  // Native History API: Next.js keeps its own router state in sync with this.
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(VOICE_EVENT));
}

export function AboutVoices() {
  const voice = useSyncExternalStore(subscribe, readVoice, readServerVoice);
  const kazari = voice === "kazari";

  return (
    <main
      data-voice={voice}
      className="group/about relative flex flex-1 flex-col overflow-x-clip px-5 pb-10 md:px-8 lg:pb-8 [--frame-h:clamp(26rem,calc(100dvh-17.75rem),52rem)]"
    >
      {/* Grain: fades in with KAZARI. */}
      <div
        aria-hidden
        className="about-grain pointer-events-none fixed inset-0 z-[41] opacity-0 transition-opacity duration-700 ease-in-out group-data-[voice=kazari]/about:opacity-[0.16] motion-reduce:transition-none"
      />

      <div className="grid gap-8 lg:grid-cols-[calc(var(--frame-h)*0.8)_minmax(0,34rem)] lg:justify-center lg:gap-x-14 lg:gap-y-5 xl:gap-x-24">
        {/* Portrait */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div className="relative w-full max-w-[24rem] lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#0b0b0b]">
              <Image
                src={publicPath("/portrait-bw.jpg")}
                alt={kazari ? "" : "Portrait of Omar in black and white"}
                aria-hidden={kazari}
                fill
                priority
                sizes="(min-width: 1024px) 34vw, 92vw"
                className="object-cover object-center"
              />
              <Image
                src={publicPath("/portrait-liquid.jpg")}
                alt={kazari ? "Portrait of Omar rendered in liquid metal" : ""}
                aria-hidden={!kazari}
                fill
                sizes="(min-width: 1024px) 34vw, 92vw"
                className="object-cover object-center opacity-0 transition-opacity duration-[800ms] ease-in-out group-data-[voice=kazari]/about:opacity-100 motion-reduce:transition-none"
              />
            </div>
          </div>
        </div>

        {/* The switch */}
        <div className="min-w-0 max-lg:-mt-3 lg:col-start-1 lg:row-start-2">
          <div className="max-w-[24rem] lg:max-w-none">
            <fieldset className="flex justify-center">
              <legend className="sr-only">Voice</legend>
              <div className="voice-pill relative grid h-12 w-[17.5rem] grid-cols-2 rounded-full bg-[#ececec] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#ffffff]">
                {/* The sliding knob: black for MA, red for KAZARI. */}
                <span
                  aria-hidden
                  className="voice-knob absolute inset-y-1 left-1 right-[calc(50%+0.25rem)] rounded-full bg-[#111111] transition-[left,right,background-color] duration-[600ms] ease-[cubic-bezier(0.65,0,0.35,1)] group-data-[voice=kazari]/about:left-[calc(50%+0.25rem)] group-data-[voice=kazari]/about:right-1 group-data-[voice=kazari]/about:bg-[#B3120E] motion-reduce:transition-none"
                />
                <label className="relative z-10 flex cursor-pointer items-center justify-center rounded-full">
                  <input
                    type="radio"
                    name="voice"
                    value="ma"
                    checked={!kazari}
                    onChange={() => writeVoice("ma")}
                    className="sr-only"
                  />
                  <span className="voice-label text-white group-data-[voice=kazari]/about:text-[#111111] transition-colors duration-[600ms] motion-reduce:transition-none">
                    Minimal <span lang="ja">間</span>
                    <sup className="voice-num">01</sup>
                  </span>
                </label>
                <label className="relative z-10 flex cursor-pointer items-center justify-center rounded-full">
                  <input
                    type="radio"
                    name="voice"
                    value="kazari"
                    checked={kazari}
                    onChange={() => writeVoice("kazari")}
                    className="sr-only"
                  />
                  <span className="voice-label text-[#111111] group-data-[voice=kazari]/about:text-white transition-colors duration-[600ms] motion-reduce:transition-none">
                    Maximal <span lang="ja">飾</span>
                    <sup className="voice-num">02</sup>
                  </span>
                </label>
              </div>
            </fieldset>
          </div>
        </div>

        {/* Right: story, bottom aligned to the portrait */}
        <section
          aria-labelledby="about-headline"
          className="min-w-0 lg:col-start-2 lg:row-start-1 lg:self-end"
        >
          <h1
            id="about-headline"
            className="about-chrome max-w-[34rem] text-balance text-[1.4rem] font-medium uppercase leading-[1.1] tracking-[0.05em] transition-[letter-spacing] duration-700 ease-in-out group-data-[voice=kazari]/about:tracking-[0.012em] motion-reduce:transition-none md:text-[1.7rem] lg:text-[clamp(1.2rem,3.1dvh,2.1rem)]"
          >
            Some ideas need a whole empty room. Others need every wall covered. I design for both.
          </h1>

          <div className="mt-6 max-w-[34rem] space-y-[1.1em] text-[15px] font-light leading-[1.8] tracking-[0.01em] text-[#ffffff]/60 transition-[color,letter-spacing] duration-700 ease-in-out group-data-[voice=kazari]/about:tracking-[0.005em] group-data-[voice=kazari]/about:text-[#ffffff]/85 motion-reduce:transition-none lg:mt-[2.4dvh] lg:text-[clamp(12px,1.62dvh,14.5px)]">
            <p>
              Japanese art was the first thing that taught me design isn&apos;t <em>about</em>{" "}
              choosing between less and more. In <em>ma</em> (<span lang="ja">間</span>), the empty
              space between things is part of the work. In the ornament of Edo-era prints and
              shrines, every surface is alive. Same culture, same hands, opposite extremes.
            </p>
            <p>
              That&apos;s how I work. Some projects need silence: one idea, lots of air, nothing
              extra. Others need to overwhelm you in the right way: texture, color, motion,
              density. I don&apos;t have a signature look. I have a way of deciding which voice an
              idea needs.
            </p>
            <p>
              My speciality is websites with a concept at the center. Before I draw anything I ask
              what the site is <em>about</em>, then I build interactions that make you feel that
              idea instead of just reading it. Press the toggle beside my photo. That&apos;s the
              idea in one click.
            </p>
          </div>
        </section>
      </div>

      <div className="mt-auto flex flex-col items-start gap-4 pt-10 sm:flex-row sm:items-center sm:justify-between lg:pt-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#ffffff]/45">
          Have a project in mind?
        </p>
        <PillButton href="/contact">Get in touch</PillButton>
      </div>
    </main>
  );
}
