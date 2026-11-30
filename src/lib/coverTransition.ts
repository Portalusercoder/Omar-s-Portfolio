/**
 * Hand-off for the "go into the project" transition.
 *
 * Clicking a work cover grows a copy of it to fill the screen (usePageExit.ts).
 * That copy outlives the navigation: the case study's hero (CoverHero.tsx) picks
 * it up and shrinks it into place. Module state survives client-side navigation.
 */
export type CoverHandoff = { el: HTMLElement; slug: string };

let handoff: CoverHandoff | null = null;

export const COVER_EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
export const COVER_IN_MS = 650;
export const COVER_OUT_MS = 800;

export function setHandoff(next: CoverHandoff) {
  handoff?.el.remove();
  handoff = next;
}

export function peekHandoff() {
  return handoff;
}

export function clearHandoff() {
  handoff?.el.remove();
  handoff = null;
}

/** Last path segment: the project slug for /work/<slug>. */
export function slugOf(pathname: string) {
  return pathname.split("/").filter(Boolean).pop() ?? "";
}
