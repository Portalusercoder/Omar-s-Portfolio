import { projects as localProjects, type Project } from "@/lib/content";
import { sanityApiVersion, sanityConfigured, sanityDataset, sanityProjectId } from "./env";

const QUERY = `*[_type == "project" && defined(slug.current)] | order(order asc, title asc) {
  "slug": slug.current,
  title,
  tags,
  year,
  role,
  timeline,
  "cover": coalesce(cover.asset->url, cover[0].asset->url),
  "coverMime": coalesce(cover.asset->mimeType, cover[0].asset->mimeType),
  "coverVideo": coverVideo.asset->url,
  problem,
  process,
  "screens": screens[].asset->url,
  featured
}`;

type SanityProject = {
  slug?: string | null;
  title?: string | null;
  tags?: string[] | null;
  year?: string | null;
  role?: string | null;
  timeline?: string | null;
  cover?: string | null;
  coverMime?: string | null;
  coverVideo?: string | null;
  problem?: string | null;
  process?: string[] | null;
  screens?: (string | null)[] | null;
  featured?: boolean | null;
};

function isVideo(url: string, mime?: string | null) {
  return Boolean(mime?.startsWith("video/")) || /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

function toProject(doc: SanityProject): Project | null {
  if (!doc.slug || !doc.title || !doc.cover || !doc.year) return null;
  const coverIsVideo = isVideo(doc.cover, doc.coverMime);
  return {
    slug: doc.slug,
    title: doc.title,
    tags: doc.tags ?? [],
    year: doc.year,
    role: doc.role ?? "",
    timeline: doc.timeline ?? "",
    cover: doc.cover,
    coverVideo: doc.coverVideo ?? (coverIsVideo ? doc.cover : undefined),
    problem: doc.problem ?? "",
    process: doc.process ?? [],
    screens: (doc.screens ?? []).filter((src): src is string => Boolean(src)),
    featured: Boolean(doc.featured),
  };
}

/**
 * Projects for the static build. With no Sanity project ID, the site keeps
 * using the local list in content.ts. Once the ID is set, a failed fetch
 * fails the build so a stale local list is not published by accident.
 */
export async function getProjects(): Promise<Project[]> {
  if (!sanityConfigured()) return localProjects;

  const query = encodeURIComponent(QUERY);
  const url = `https://${sanityProjectId}.api.sanity.io/v${sanityApiVersion}/data/query/${sanityDataset}?query=${query}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Sanity query failed (${response.status})`);
  }
  const payload = (await response.json()) as { result?: SanityProject[] };
  const projects = (payload.result ?? []).map(toProject).filter((project): project is Project => project !== null);
  return projects.length > 0 ? projects : localProjects;
}

export async function getProject(slug: string) {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug);
}
