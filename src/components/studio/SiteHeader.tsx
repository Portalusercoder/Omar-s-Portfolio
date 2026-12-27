"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/content";

const icon = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]",
  "aria-hidden": true,
};

const socialIcons: Record<string, ReactNode> = {
  Instagram: (
    <svg {...icon}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  ),
  LinkedIn: (
    <svg {...icon}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  ),
  Behance: (
    <svg {...icon} strokeWidth={1.7}>
      <path d="M2 5h5a3 3 0 0 1 0 6H2z" />
      <path d="M2 11h6a4 4 0 0 1 0 8H2z" />
      <path d="M14 6.5h7" />
      <path d="M14 14.5h7A3.5 3.5 0 1 0 19.97 16.97" />
    </svg>
  ),
  Dribbble: (
    <svg {...icon}>
      <circle cx="12" cy="12" r="10" />
      <path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94" />
      <path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
      <path d="M8.56 2.75c4.37 6 6 9.42 8 17.72" />
    </svg>
  ),
};

type Props = {
  onHome: boolean;
  onWork: boolean;
  onAbout: boolean;
  onContact: boolean;
  projects: { slug: string; title: string }[];
};

/**
 * On home: page links sit at the top centre over the 16:9 portrait, social
 * icons at the bottom centre. Elsewhere: links left, socials right.
 */
export function SiteHeader({ onHome, onWork, onAbout, onContact, projects }: Props) {
  const link = (active: boolean) =>
    `inline-flex min-h-10 items-center whitespace-nowrap md:min-h-7 text-[11px] uppercase tracking-[0.14em] max-[360px]:text-[10px] max-[360px]:tracking-[0.1em] transition-colors ${
      active ? "text-[#ffffff]" : "text-[#ffffff]/75 hover:text-[#ffffff]"
    }`;

  const marker = (active: boolean) =>
    active ? <span aria-hidden className="mr-2 inline-block size-[5px] bg-[#880105]" /> : null;

  const nav = (
    <nav
      aria-label="Portfolio"
      className="pointer-events-auto flex items-center gap-5 max-[360px]:gap-3 md:gap-7"
    >
      <Link href="/" className={link(onHome)} aria-current={onHome ? "page" : undefined}>
        {marker(onHome)}
        Home
      </Link>

      <div className="group relative">
        <Link
          href="/work"
          className={`${link(onWork)} gap-1.5`}
          aria-current={onWork ? "page" : undefined}
        >
          <span className="inline-flex items-center">
            {marker(onWork)}
            My work
          </span>
          <svg
            aria-hidden
            width="9"
            height="9"
            viewBox="0 0 10 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="hidden transition-transform group-focus-within:rotate-180 group-hover:rotate-180 md:block"
          >
            <path d="M1.5 3.5 5 7l3.5-3.5" />
          </svg>
        </Link>
        <div className="absolute left-1/2 top-full hidden -translate-x-1/2 pt-1.5 md:group-focus-within:block md:group-hover:block">
          <ul className="min-w-56 border border-[#ffffff]/15 bg-[#161616]/45 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl backdrop-saturate-150">
            <li>
              <Link
                href="/work"
                onClick={(event) => event.currentTarget.blur()}
                className="block px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#ffffff]/60 hover:text-[#ffffff]"
              >
                All work
              </Link>
            </li>
            {projects.map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/work/${project.slug}`}
                  onClick={(event) => event.currentTarget.blur()}
                  className="block px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#ffffff]/60 hover:text-[#ffffff]"
                >
                  {project.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Link href="/about" className={link(onAbout)} aria-current={onAbout ? "page" : undefined}>
        {marker(onAbout)}
        About me
      </Link>
      <Link
        href="/contact"
        className={link(onContact)}
        aria-current={onContact ? "page" : undefined}
      >
        {marker(onContact)}
        Contact
      </Link>
    </nav>
  );

  const socials = (
    <ul className="pointer-events-auto flex items-center">
      {site.socials.map((social) => (
        <li key={social.href}>
          <a
            href={social.href}
            target="_blank"
            rel="noreferrer"
            aria-label={social.label}
            className="inline-flex size-10 items-center justify-center text-[#ffffff]/85 transition-colors hover:text-[#ffffff] md:size-7"
          >
            {socialIcons[social.label] ?? social.label}
          </a>
        </li>
      ))}
    </ul>
  );

  if (onHome) {
    return (
      <header className="pointer-events-none absolute inset-0 z-30 [font-family:var(--font-chakra),var(--font-outfit),system-ui,sans-serif] [text-shadow:0_1px_10px_rgba(0,0,0,0.55)]">
        <div className="absolute inset-x-0 top-0 flex justify-center px-[max(1.25rem,env(safe-area-inset-left))] pt-[max(0.75rem,env(safe-area-inset-top))] md:pt-4">
          {nav}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex justify-center pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-5">
          {socials}
        </div>
      </header>
    );
  }

  return (
    <header className="relative z-30 [font-family:var(--font-chakra),var(--font-outfit),system-ui,sans-serif] [text-shadow:0_1px_10px_rgba(0,0,0,0.55)]">
      <div className="flex items-center justify-between gap-4 pb-3 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] md:py-4 md:pl-[max(2rem,env(safe-area-inset-left))] md:pr-[max(2rem,env(safe-area-inset-right))]">
        <div className="max-md:mx-auto">{nav}</div>
        <div className="hidden md:block">{socials}</div>
      </div>
    </header>
  );
}
