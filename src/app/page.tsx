import { LiquidPortrait } from "@/components/home/LiquidPortrait";
import { SignatureIntro } from "@/components/home/SignatureIntro";

export default function Home() {
  return (
    <main className="absolute inset-0 flex flex-col py-8 md:py-12">
      <SignatureIntro />
      <LiquidPortrait />
    </main>
  );
}
