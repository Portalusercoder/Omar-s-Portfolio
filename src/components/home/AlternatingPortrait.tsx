import Image from "next/image";
import { publicPath } from "@/lib/utils";

const fade = "object-cover object-center transition-opacity duration-500 ease-out";

export function AlternatingPortrait() {
  return (
    <div className="group relative min-h-0 w-full flex-1 overflow-hidden">
      <Image
        src={publicPath("/omar-frame.png")}
        alt="Omar"
        fill
        priority
        sizes="100vw"
        className={`${fade} opacity-100 group-hover:opacity-0`}
      />
      <Image
        src={publicPath("/omar-home.jpg")}
        alt=""
        aria-hidden
        fill
        priority
        sizes="100vw"
        className={`${fade} opacity-0 group-hover:opacity-100`}
      />
    </div>
  );
}
