import { LiquidPortrait } from "@/components/home/LiquidPortrait";
import { SignatureIntro } from "@/components/home/SignatureIntro";

export default function Home() {
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden">
      <SignatureIntro />
      <div className="intro-reveal flex min-h-0 flex-1 flex-col items-center justify-center">
        <LiquidPortrait />
      </div>
    </main>
  );
}
