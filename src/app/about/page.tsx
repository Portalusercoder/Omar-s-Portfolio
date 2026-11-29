import type { Metadata } from "next";
import { AboutVoices } from "@/components/about/AboutVoices";

export const metadata: Metadata = {
  title: "About me",
  description:
    "Omar designs in two voices: quiet and loud. Switch between ma (間) and kazari (飾) to see both.",
};

export default function AboutPage() {
  return <AboutVoices />;
}
