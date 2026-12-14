"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sceneOf } from "@/lib/scene";

gsap.registerPlugin(ScrollTrigger);

export type DepthPreset = "flip" | "swing" | "fan" | "hinge" | "turn" | "plane";

type Props = {
  children: React.ReactNode;
  /** Which pieces inside move (CSS selector, relative to this wrapper). */
  items: string;
  preset: DepthPreset;
  className?: string;
  /** Px of scroll between one piece and the next. */
  step?: number;
  /** Each piece starts when it reaches the screen itself (instead of all following this wrapper). */
  own?: boolean;
  /** A film-scene heading: on large screens the scene plays it instead (see SceneDirector). */
  sceneHead?: boolean;
};

/**
 * Scroll-driven 3D entrance for a group of pieces (GSAP scrub, reverses on the way up).
 * - flip: words stand up from lying flat (hinged on their baseline)
 * - swing: pieces swing in around their left edge like opening doors
 * - fan: cards come out of depth fanned around the middle one and close into a row
 * - hinge: cards fold down from their top edge like a deck being laid out
 * - turn: (through the whole pass) a panel arrives turned to its side, faces you square in the
 *   middle of the screen, then turns the other way as it leaves (side flips for .is-flip rows)
 * - plane: (through the whole pass) a band lies back like a floor, stands up in the middle of
 *   the screen and tips slightly forward as it leaves
 * Each piece's start pose is set only when JS runs and motion is allowed, so the server
 * render and reduced motion show everything flat and still. Transform and opacity only.
 */
export default function Depth({ children, items, preset, className, step = 70, own: ownAll = false, sceneHead = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", small: "(max-width: 767px)" }, (ctx) => {
      const { motion, small } = ctx.conditions as { motion: boolean; small: boolean };
      if (!motion) return;
      const pinned = sceneOf(root);
      if (sceneHead && pinned) return;
      const els = gsap.utils.toArray<HTMLElement>(items, root);
      const m = small ? 0.6 : 1;
      const mid = (els.length - 1) / 2;
      els.forEach((el, i) => {
        if (preset === "turn" || preset === "plane") {
          const base = { transformPerspective: small ? 800 : 1300 };
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6, pinnedContainer: pinned },
          });
          if (preset === "turn") {
            const dir = el.closest(".is-flip") ? -1 : 1;
            tl.fromTo(el, { ...base, rotateY: 34 * dir * m, rotateX: 8 * m, z: -240 * m, opacity: 0.35, transformOrigin: "50% 50%" },
              { rotateY: 0, rotateX: 0, z: 0, opacity: 1, duration: 0.45 })
              .to(el, { rotateY: 0, duration: 0.15 })
              .to(el, { rotateY: -18 * dir * m, rotateX: -6 * m, z: -160 * m, opacity: 0.6, duration: 0.4 });
          } else {
            tl.fromTo(el, { ...base, rotateX: 58 * m, z: -180 * m, opacity: 0.3, transformOrigin: "50% 100%" },
              { rotateX: 0, z: 0, opacity: 1, duration: 0.5 })
              .to(el, { rotateX: -16 * m, z: -80 * m, opacity: 0.7, duration: 0.5 });
          }
          return;
        }
        // On phones cards sit in one column: each one gets its own window as it arrives.
        const own = ownAll || (small && (preset === "fan" || preset === "hinge"));
        const shift = own ? 0 : i * step * m;
        const from: gsap.TweenVars = { opacity: 0, transformPerspective: small ? 800 : 1200 };
        if (preset === "flip") Object.assign(from, { rotateX: -92, y: 30 * m, z: -120 * m, transformOrigin: "50% 100%" });
        if (preset === "swing") Object.assign(from, { rotateY: 75 * m, z: -160 * m, transformOrigin: "0% 50%" });
        if (preset === "fan") {
          const side = small ? (i % 2 ? 1 : -1) : i - mid;
          Object.assign(from, { rotateY: side * 30 * m, rotateX: 16 * m, z: -320 * m, y: 120 * m, transformOrigin: "50% 100%" });
        }
        if (preset === "hinge") Object.assign(from, { rotateX: 75 * m, z: -220 * m, y: 60 * m, transformOrigin: "50% 0%" });
        gsap.fromTo(el, from, {
          rotateX: 0,
          rotateY: 0,
          z: 0,
          y: 0,
          opacity: 1,
          ease: "power1.out",
          scrollTrigger: {
            trigger: own ? el : root,
            start: `top+=${shift} 95%`,
            end: `top+=${shift} ${preset === "flip" ? 62 : 52}%`,
            scrub: 0.6,
            pinnedContainer: pinned,
          },
        });
      });
    });
    return () => mm.revert();
  }, [items, preset, step, ownAll, sceneHead]);

  return (
    <div ref={ref} data-depth={preset} className={className}>
      {children}
    </div>
  );
}
