"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Project } from "@/lib/content";
import { publicPath } from "@/lib/utils";

const FILTERS = ["All work", "Product", "Brand", "Web", "Motion"] as const;

function lane(project: Project) {
  const tags = project.tags.join(" ").toLowerCase();
  if (tags.includes("brand")) return "Brand";
  if (tags.includes("motion")) return "Motion";
  if (tags.includes("web")) return "Web";
  return "Product";
}

export function WorkBoard({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All work");
  const shown = useMemo(
    () => (filter === "All work" ? projects : projects.filter((project) => lane(project) === filter)),
    [filter, projects],
  );
  const total = String(projects.length).padStart(2, "0");
  const count = String(shown.length).padStart(2, "0");

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr] lg:gap-10">
      {/* Stays put on wide screens while the projects scroll past. */}
      <div className="min-w-0 lg:sticky lg:top-8 lg:max-h-[calc(100dvh-4rem)] lg:self-start lg:overflow-y-auto">
        <h1 className="max-w-md text-[1.3rem] font-medium uppercase leading-[1] tracking-[-0.02em] sm:text-2xl lg:max-w-[14rem] lg:text-3xl lg:leading-[0.95]">
          Selected projects across identity, print, digital and experimental work.
        </h1>
        <div className="mt-5 lg:mt-10">
          <p className="hidden text-[11px] uppercase tracking-[0.18em] text-[#ffffff]/45 lg:block">Filter</p>
          {/* Swipeable pills on small screens, a plain list beside the grid on wide ones. */}
          <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:-mx-8 md:px-8 lg:mx-0 lg:mt-3 lg:block lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
            {FILTERS.map((item) => {
              const active = item === filter;
              return (
                <li key={item} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setFilter(item)}
                    aria-pressed={active}
                    className={`min-h-10 whitespace-nowrap border px-4 text-[12px] uppercase tracking-[0.12em] lg:min-h-11 lg:border-0 lg:px-0 lg:text-left lg:text-[13px] ${
                      active
                        ? "border-[#ffffff] bg-[#ffffff] text-[#000000] lg:bg-transparent lg:text-[#ffffff]"
                        : "border-[#ffffff]/25 text-[#ffffff]/70 hover:text-[#ffffff] lg:text-[#ffffff]/45 lg:hover:text-[#ffffff]/80"
                    }`}
                  >
                    {item}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div>
        <p className="mb-4 text-[11px] uppercase tracking-[0.18em] text-[#ffffff]/55">
          {count} / {total} projects
        </p>
        {shown.length === 0 ? (
          <p className="text-sm text-[#ffffff]/70">Nothing in this filter. Try all work.</p>
        ) : (
          <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((project, index) => (
              <li key={project.slug}>
                <Link href={`/work/${project.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden bg-black/20">
                    <Image
                      src={publicPath(project.cover)}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 28vw, (min-width: 640px) 45vw, 90vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="bg-[#ffffff] px-4 py-2 text-[12px] font-medium uppercase tracking-[0.16em] text-[#000000]">
                        View case
                      </span>
                    </span>
                  </div>
                  <p className="mt-3 text-[13px] uppercase tracking-[0.08em]">
                    <span className="text-[#ffffff]/45">{String(index + 1).padStart(2, "0")}</span>{" "}
                    <span className="font-medium">{project.title}</span>
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-[#ffffff]/45">
                    {lane(project)} / {project.role}
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-[#ffffff]/45">{project.year}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
