"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { usePageExit } from "./usePageExit";

export function StudioShell({
  children,
  projects,
}: {
  children: ReactNode;
  projects: { slug: string; title: string }[];
}) {
  const pathname = usePathname();
  usePageExit();

  const onHome = pathname === "/";
  const onWork = pathname.startsWith("/work");
  const onAbout = pathname.startsWith("/about");
  const onContact = pathname.startsWith("/contact");

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#000000] text-[#ffffff] [font-family:var(--font-outfit),system-ui,sans-serif]">
      <SiteHeader
        onHome={onHome}
        onWork={onWork}
        onAbout={onAbout}
        onContact={onContact}
        projects={projects}
      />

      <div className={`flex flex-1 flex-col ${onHome ? "" : "pt-8 md:pt-10"}`}>{children}</div>
    </div>
  );
}
