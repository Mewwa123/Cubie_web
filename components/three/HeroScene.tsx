"use client";

import Image from "next/image";
import Scene from "./Scene";
import LogoHero, { LOGO_HERO_CAMERA } from "./LogoHero";
import mark from "@/public/brand/cubie-mark.png";

/**
 * The hero's full-bleed background: the <Scene> wrapper plus the logo intro.
 * Imported through next/dynamic (ssr: false) from components/three/dynamic.tsx,
 * so three.js never reaches the server bundle.
 *
 * No loading bar — the hero text is the content while the scene starts, and a
 * loader floating over it would just be noise.
 */
export default function HeroScene({
  className,
  onDrawnChange,
}: {
  className?: string;
  /** True once the intro has actually drawn — the hero uses it to cross-fade. */
  onDrawnChange?: (drawn: boolean) => void;
}) {
  return (
    <Scene
      className={className}
      camera={{ ...LOGO_HERO_CAMERA, near: 0.1, far: 60 }}
      showLoader={false}
      onDrawnChange={onDrawnChange}
      crisp
      poster={<HeroPoster />}
    >
      <LogoHero />
    </Scene>
  );
}

/**
 * Where 3D can't run (no WebGL, or the device proved too slow): the finished
 * logo mark, floating where the 3D badge would have landed — above the text on
 * phones, to the right of it on wider screens.
 */
function HeroPoster() {
  return (
    <div className="absolute top-[9svh] left-1/2 w-[52vw] max-w-[360px] -translate-x-1/2 lg:top-1/2 lg:right-[11%] lg:left-auto lg:w-[28vw] lg:translate-x-0 lg:-translate-y-1/2">
      <div
        aria-hidden
        className="absolute inset-[-30%] bg-[radial-gradient(circle,rgba(95,156,255,0.16),transparent_60%)]"
      />
      <Image
        src={mark}
        alt=""
        className="relative h-auto w-full motion-safe:animate-[float_6s_ease-in-out_infinite] drop-shadow-[0_24px_40px_rgba(0,20,60,0.6)]"
      />
    </div>
  );
}
