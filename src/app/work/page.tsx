import type { Metadata } from "next";
import { WorkBoard } from "@/components/studio/WorkBoard";
import { getProjects } from "@/sanity/projects";

export const metadata: Metadata = {
  title: "Work",
};

export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <main className="flex-1 px-5 pb-8 md:px-8">
      <WorkBoard projects={projects} />
    </main>
  );
}
