import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Newsreader, Outfit, Playfair_Display, Unbounded } from "next/font/google";
import { StudioShell } from "@/components/studio/StudioShell";
import { getProjects } from "@/sanity/projects";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["800"],
  variable: "--font-unbounded",
  display: "swap",
});

const chakra = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-chakra",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://omarkhuddose.site"),
  title: {
    default: "Omar",
    template: "%s — Omar",
  },
  description:
    "Omar. UI/UX designer based in Khobar, Saudi Arabia. Designing for everyone.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const projects = await getProjects();
  const navProjects = projects.map(({ slug, title }) => ({ slug, title }));

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${newsreader.variable} ${outfit.variable} ${unbounded.variable} ${chakra.variable} bg-[#000000] antialiased`}
    >
      <body className="studio bg-[#000000] font-sans text-[#ffffff]">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-[#000000] focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <StudioShell projects={navProjects}>
          <div id="content" className="relative flex flex-1 flex-col">
            {children}
          </div>
        </StudioShell>
      </body>
    </html>
  );
}
