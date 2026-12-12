"use client";

import dynamic from "next/dynamic";

// WebGL background (React Bits MicroSlats). Loaded client-side only.
const MicroSlats = dynamic(() => import("./MicroSlats"), { ssr: false });

/** Fixed, full-site animated slat background in the brand orange, dimmed so content stays readable. */
export default function SiteBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-ink">
      <div className="absolute inset-0 opacity-[0.55]">
        <MicroSlats
          preset="tide"
          color="#ff6a00"
          glintColor="#ffb066"
          backgroundColor="#050505"
          slatWidth={8}
          slatHeight={20}
          gap={3}
          cursorStrength={0.8}
          cursorSize={50}
        />
      </div>
      {/* Readability scrim: darker in the middle where text sits, slats show at the edges */}
      <div className="absolute inset-0 bg-[radial-gradient(75%_65%_at_50%_45%,rgba(5,5,5,0.72),rgba(5,5,5,0.35)_70%,rgba(5,5,5,0.15))]" />
    </div>
  );
}
