import type { Metadata } from "next";
import Image from "next/image";
import { services, site, testimonials } from "@/lib/content";
import { publicPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About me",
};

const kicker = "text-[11px] uppercase tracking-[0.18em] text-[#ffffff]/45";

export default function AboutPage() {
  return (
    <main className="flex-1 px-5 pb-16 md:px-8">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-10">
        <div>
          <h1 className="max-w-[14rem] text-[1.65rem] font-medium uppercase leading-[0.95] tracking-[-0.02em] md:text-3xl">
            About me
          </h1>
          <dl className="mt-10 space-y-5">
            <div>
              <dt className={kicker}>Based in</dt>
              <dd className="mt-1 text-[13px] uppercase tracking-[0.12em]">{site.city}</dd>
            </div>
            <div>
              <dt className={kicker}>Role</dt>
              <dd className="mt-1 text-[13px] uppercase tracking-[0.12em]">{site.title}</dd>
            </div>
            <div>
              <dt className={kicker}>Status</dt>
              <dd className="mt-1 text-[13px] uppercase tracking-[0.12em]">Open for work</dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0">
          <section className="grid items-end gap-8 md:grid-cols-2 md:gap-12">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#ffffff]/5">
              <Image
                src={publicPath("/omar-portrait-2x.jpg")}
                alt="Omar"
                fill
                priority
                sizes="(min-width: 1024px) 34vw, (min-width: 768px) 45vw, 90vw"
                className="object-cover object-center"
              />
            </div>
            <div>
              <p className="text-[1.35rem] font-medium uppercase leading-[1.05] tracking-[-0.01em] md:text-[1.7rem]">
                Khobar-based independent designer with a focus on products, interfaces, and
                bilingual systems.
              </p>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#ffffff]/70">
                I am a UI/UX designer based in {site.city}. I make digital products that stay
                quiet in the hand: type that holds, motion that earns its place, and Arabic and
                English sharing one structure.
              </p>
            </div>
          </section>

          <section className="mt-16 border-t border-[#ffffff]/15 pt-6">
            <h2 className={kicker}>What I do</h2>
            <ul className="mt-2">
              {services.map((service, index) => (
                <li
                  key={service.title}
                  className="grid gap-1 border-b border-[#ffffff]/15 py-5 md:grid-cols-[3rem_1fr_1.2fr] md:gap-6"
                >
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#ffffff]/45">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-[15px] font-medium uppercase tracking-[0.08em]">
                    {service.title}
                  </h3>
                  <p className="text-[12px] uppercase tracking-[0.12em] text-[#ffffff]/55">
                    {service.items.join(" / ")}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-16">
            <h2 className={kicker}>Outside the screen</h2>
            <p className="mt-3 max-w-2xl text-[1.35rem] font-medium uppercase leading-[1.1] tracking-[-0.01em] md:text-[1.7rem]">
              {site.personal.heading}
            </p>
          </section>

          <section className="mt-16 border-t border-[#ffffff]/15 pt-6">
            <h2 className={kicker}>Selected notes</h2>
            <div className="mt-6 grid gap-10 md:grid-cols-2 xl:grid-cols-3">
              {testimonials.slice(0, 3).map((item, index) => (
                <figure key={item.name}>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#ffffff]/45">
                    {String(index + 1).padStart(2, "0")} / {item.company}
                  </p>
                  <blockquote className="mt-3 text-[15px] leading-relaxed text-[#ffffff]/85">
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-4 text-[12px] font-medium uppercase tracking-[0.12em]">
                    {item.name}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section className="mt-16 border-t border-[#ffffff]/15 pt-6">
            <h2 className={kicker}>Elsewhere</h2>
            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[12px] uppercase tracking-[0.14em]">
              <a
                href={`mailto:${site.email}`}
                className="underline decoration-[#ffffff]/40 underline-offset-4 hover:decoration-[#ffffff]"
              >
                {site.email}
              </a>
              {site.socials.map((social) => (
                <a
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#ffffff]/70 hover:text-[#ffffff]"
                >
                  {social.label}
                </a>
              ))}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
