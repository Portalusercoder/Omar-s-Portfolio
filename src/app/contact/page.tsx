import type { Metadata } from "next";
import { site } from "@/lib/content";
import { ContactForm } from "@/components/sections/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="site-pad my-auto grid items-center gap-14 py-16 md:grid-cols-2 md:gap-20 md:py-24">
        <div className="max-w-md">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#ffffff]/45">Letters</p>
          <h1 className="mt-4 text-[1.4rem] font-medium uppercase leading-[1.1] tracking-[0.05em] md:text-[2.2rem]">
            Let&apos;s talk!
          </h1>
          <p className="mt-6 text-[15px] font-light leading-[1.8] text-[#ffffff]/60">
            Are you looking for a quiet, exact interface? A short note is enough. Direct wire:{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-[#ffffff] underline decoration-[#ffffff]/40 underline-offset-4 hover:decoration-[#ffffff]"
            >
              {site.email}
            </a>
          </p>
        </div>
        <ContactForm />
      </section>
    </main>
  );
}
