import { createReadStream, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@sanity/client";

const studioDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(studioDir, "..");

function loadEnv(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv(join(studioDir, ".env"));
loadEnv(join(repoRoot, ".env.local"));

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;

if (!projectId) {
  console.error("Set SANITY_STUDIO_PROJECT_ID in studio/.env before seeding.");
  process.exit(1);
}
if (!token) {
  console.error("Set SANITY_API_TOKEN in studio/.env before seeding. Create an Editor token at sanity.io/manage.");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-03-01",
  token,
  useCdn: false,
});

/** Current portfolio projects. Keep in sync with src/lib/content.ts until Sanity is the source. */
const projects = [
  {
    slug: "promotion-efficiency",
    title: "Promotion Efficiency",
    tags: ["Web Design", "UI Design", "Art Direction"],
    year: "2026",
    role: "Main website",
    timeline: "10 weeks",
    cover: "/work/promotion-efficiency-main.jpg",
    problem:
      "The studio’s work was quieter than the site that held it. Objects sat in still rooms. The website talked like a brochure and the photographs had to shout over it.",
    process: [
      "Built a work wall that lets the objects speak first.",
      "Kept type small and the grid strict, so a comb and a laptop could share a page.",
      "Put the ask in one hard orange square. No more hunting for the letter.",
    ],
    screens: ["/work/promotion-efficiency-work.jpg", "/work/promotion-efficiency-list.jpg"],
    featured: true,
  },
  {
    slug: "efficiency-center",
    title: "Efficiency Center",
    tags: ["UX Research", "UI Design", "Prototyping"],
    year: "2025",
    role: "Product design",
    timeline: "12 weeks",
    cover: "/work/efficiency-center-cover.jpg",
    problem:
      "A savings product that explained itself in charts nobody wanted to read. People opened it, blinked, and left.",
    process: [
      "Sat with first-time savers in Khobar and mapped the exact moment trust broke.",
      "Threw out the dashboard-first model. Built around one next action.",
      "Prototyped the empty state as the real product, not a leftover.",
    ],
    screens: ["/work/efficiency-center-life.jpg", "/work/efficiency-center-reviews.jpg"],
    featured: true,
  },
  {
    slug: "deets-website",
    title: "Deets Website",
    tags: ["Design Systems", "UI Design"],
    year: "2025",
    role: "Systems and interface",
    timeline: "16 weeks",
    cover: "/work/deets-website-main.jpg",
    problem:
      "Three teams, three greys, and a housing product that felt rented from someone else’s kit.",
    process: [
      "Wrote a small language: type, space, Arabic-first components.",
      "Shipped the system inside a live listing flow, not a museum file.",
      "Left the next team a set of rules they could actually hold.",
    ],
    screens: ["/work/deets-website-pricing-footer.jpg", "/work/deets-website-showcase.jpg"],
    featured: true,
  },
  {
    slug: "syrian-cloud-computing",
    title: "Syrian Cloud Computing",
    tags: ["Cloud Infrastructure", "Web Design"],
    year: "2026",
    role: "Website design",
    timeline: "To confirm",
    cover: "/work/syrian-cloud-computing-cover.jpg",
    problem:
      "A cloud company with six services and a local audience needed a website that explained all of them without becoming a catalogue.",
    process: [
      "Opened with one clear promise before any service was named.",
      "Set the six service tracks as a numbered grid, one icon and one short paragraph each.",
      "Kept a dark, quiet palette and one warm accent for the calls to action.",
    ],
    screens: ["/work/syrian-cloud-computing-neon.jpg", "/work/syrian-cloud-computing-cta.jpg"],
    featured: false,
  },
];

async function upload(path) {
  const file = join(repoRoot, "public", path.replace(/^\//, ""));
  if (!existsSync(file)) throw new Error(`Missing image: ${file}`);
  const asset = await client.assets.upload("image", createReadStream(file), {
    filename: path.split("/").pop(),
  });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

for (const [index, project] of projects.entries()) {
  const cover = await upload(project.cover);
  const screens = [];
  for (const [screenIndex, screen] of project.screens.entries()) {
    const image = await upload(screen);
    screens.push({ ...image, _key: `screen-${screenIndex + 1}` });
  }
  await client.createOrReplace({
    _id: `project-${project.slug}`,
    _type: "project",
    title: project.title,
    slug: { _type: "slug", current: project.slug },
    order: index + 1,
    tags: project.tags,
    year: project.year,
    role: project.role,
    timeline: project.timeline,
    cover: [{ ...cover, _key: "cover" }],
    problem: project.problem,
    process: project.process,
    screens,
    featured: project.featured,
  });
  console.log(`Seeded ${project.title}`);
}
