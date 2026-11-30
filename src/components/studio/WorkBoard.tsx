"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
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

const hideScrollbar = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/**
 * Edge-to-edge strip of covers. Mouse/pen can drag it sideways (touch keeps its
 * native swipe). The hovered cover widens and its neighbours slide aside.
 */
function CoverStrip({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startLeft: 0, id: 0 });
  const [dragging, setDragging] = useState(false);

  function onPointerDown(event: React.PointerEvent<HTMLUListElement>) {
    if (event.pointerType === "touch" || event.button !== 0 || !ref.current) return;
    drag.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startLeft: ref.current.scrollLeft,
      id: event.pointerId,
    };
  }

  function onPointerMove(event: React.PointerEvent<HTMLUListElement>) {
    const state = drag.current;
    if (!state.active || !ref.current) return;
    const delta = event.clientX - state.startX;
    if (!state.moved && Math.abs(delta) > 5) {
      state.moved = true;
      ref.current.setPointerCapture(state.id);
      setDragging(true);
    }
    if (state.moved) ref.current.scrollLeft = state.startLeft - delta;
  }

  function endDrag() {
    if (!drag.current.active) return;
    drag.current.active = false;
    if (drag.current.moved) {
      // Keep `moved` set until the click that follows the release has been swallowed.
      window.setTimeout(() => {
        drag.current.moved = false;
      }, 0);
    }
    setDragging(false);
  }

  return (
    <ul
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(event) => {
        if (drag.current.moved) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      data-dragging={dragging || undefined}
      className={`group/strip -mx-5 flex select-none items-start gap-3 overflow-x-auto px-5 pb-1 md:-mx-8 md:gap-4 md:px-8 [@media(hover:hover)]:h-[16.25rem] [@media(hover:hover)]:sm:h-[17.75rem] [@media(hover:hover)]:lg:h-[20rem] ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      } ${hideScrollbar}`}
    >
      {projects.map((project, index) => (
        <li
          key={project.slug}
          className="w-56 shrink-0 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-64 lg:w-72 [@media(hover:hover)]:group-not-data-[dragging]/strip:hover:w-[19rem] [@media(hover:hover)]:group-not-data-[dragging]/strip:hover:sm:w-[21rem] [@media(hover:hover)]:group-not-data-[dragging]/strip:hover:lg:w-[24rem]"
        >
          <Link href={`/work/${project.slug}`} draggable={false} className="group block">
            <div data-cover className="relative aspect-[4/3] overflow-hidden bg-[#111111]">
              <Image
                src={publicPath(project.cover)}
                alt=""
                fill
                draggable={false}
                sizes="(min-width: 1024px) 24rem, (min-width: 640px) 21rem, 14rem"
                className="object-cover"
              />
            </div>
            <p className="mt-2 flex items-baseline gap-2 text-[11px] uppercase tracking-[0.12em]">
              <span className="text-[#ffffff]/45">{String(index + 1).padStart(2, "0")}</span>
              <span className="truncate">{project.title}</span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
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
    <div className="flex flex-col gap-12 lg:gap-16">
      {/* Top: a strip of covers, edge to edge, that scrolls sideways. */}
      <CoverStrip projects={shown} />

      {/* Bottom: a statement on the left, the list of work on the right. */}
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20">
        <div className="min-w-0">
          <h1 className="max-w-xl text-[1.5rem] font-medium uppercase leading-[1.08] tracking-[-0.01em] sm:text-[2rem] lg:text-[2.6rem]">
            Selected projects across identity, print, digital and experimental work.
          </h1>
          <p className="mt-6 max-w-md text-[11px] uppercase leading-relaxed tracking-[0.14em] text-[#ffffff]/45">
            {count} / {total} projects
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#ffffff]/45">
            Selected work —
          </p>

          {/* Filters: swipeable on phones, a row of text on larger screens. */}
          <ul
            className={`-mx-5 mt-4 flex gap-5 overflow-x-auto px-5 md:-mx-8 md:px-8 ${hideScrollbar}`}
          >
            {FILTERS.map((item) => {
              const active = item === filter;
              return (
                <li key={item} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setFilter(item)}
                    aria-pressed={active}
                    className={`min-h-10 whitespace-nowrap text-[12px] uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? "text-[#ffffff] underline underline-offset-4"
                        : "text-[#ffffff]/45 hover:text-[#ffffff]"
                    }`}
                  >
                    {item}
                  </button>
                </li>
              );
            })}
          </ul>

          {shown.length === 0 ? (
            <p className="mt-6 text-sm text-[#ffffff]/70">Nothing in this filter. Try all work.</p>
          ) : (
            <ul className="mt-6 border-t border-[#ffffff]/15">
              {shown.map((project, index) => (
                <li key={project.slug} className="border-b border-[#ffffff]/15">
                  <Link
                    href={`/work/${project.slug}`}
                    className="group flex items-center justify-between gap-6 py-4 transition-colors hover:text-[#ffffff]"
                  >
                    <span className="flex min-w-0 items-baseline gap-4">
                      <span className="shrink-0 text-[11px] tracking-[0.12em] text-[#ffffff]/45">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate text-[15px] font-medium uppercase tracking-[0.06em]">
                        {project.title}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-4">
                      <span className="hidden text-[11px] uppercase tracking-[0.12em] text-[#ffffff]/45 sm:inline">
                        {lane(project)} / {project.year}
                      </span>
                      <svg
                        aria-hidden
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        className="text-[#ffffff]/60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#ffffff]"
                      >
                        <path d="M3 9 9 3M4 3h5v5" />
                      </svg>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
