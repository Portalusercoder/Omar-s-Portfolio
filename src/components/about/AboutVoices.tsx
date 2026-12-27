import Image from "next/image";
import { PillButton } from "@/components/ui/PillButton";
import { publicPath } from "@/lib/utils";

/**
 * About me: portrait on the left, the story on the right, contact at the bottom.
 * Swap the photo by replacing public/portrait-bw.jpg. Keep the 4:5 crop.
 */
export function AboutVoices() {
  return (
    <main className="relative flex flex-1 flex-col overflow-x-clip px-5 pb-10 md:px-8 lg:pb-8 [--frame-h:clamp(26rem,calc(100dvh-14.5rem),52rem)]">
      <div className="grid gap-8 lg:grid-cols-[calc(var(--frame-h)*0.8)_minmax(0,34rem)] lg:justify-center lg:gap-x-14 xl:gap-x-24">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div className="relative w-full max-w-[24rem] lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#0b0b0b]">
              <Image
                src={publicPath("/portrait-bw.jpg")}
                alt="Portrait of Omar in black and white"
                fill
                priority
                sizes="(min-width: 1024px) 34vw, 92vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>

        <section
          aria-labelledby="about-headline"
          className="min-w-0 lg:col-start-2 lg:row-start-1 lg:self-end"
        >
          <h1
            id="about-headline"
            className="about-chrome max-w-[34rem] text-balance text-[1.4rem] font-medium uppercase leading-[1.1] tracking-[0.05em] md:text-[1.7rem] lg:text-[clamp(1.2rem,3.1dvh,2.1rem)]"
          >
            Some ideas need a whole empty room. Others need every wall covered. I design for both.
          </h1>

          <div className="mt-6 max-w-[34rem] space-y-[1.1em] text-[15px] font-light leading-[1.8] tracking-[0.01em] text-[#ffffff]/60 lg:mt-[2.4dvh] lg:text-[clamp(12px,1.62dvh,14.5px)]">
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
              idea instead of just reading it.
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
