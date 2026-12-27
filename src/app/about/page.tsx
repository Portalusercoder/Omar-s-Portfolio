import type { Metadata } from "next";
import { AboutVoices } from "@/components/about/AboutVoices";

export const metadata: Metadata = {
  title: "About me",
  description:
    "Omar designs in two voices: quiet and loud.",
};

export default function AboutPage() {
  return <AboutVoices />;
}
