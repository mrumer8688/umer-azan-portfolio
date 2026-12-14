"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SCENE_MEDIA } from "@/lib/scene";

gsap.registerPlugin(ScrollTrigger);

/**
 * Film scenes (WebGL Phase C). On large screens, each [data-scene] section (About, Services,
 * Skills) holds still when its top reaches the top of the screen, and its opening plays while
 * you keep scrolling: the camera settles onto the section, the label rule draws across, and the
 * heading's words stand up one by one. Then the page moves on. Scrolling up rewinds it.
 * Phones, tablets and reduced motion keep the normal (unpinned) flow.
 */
export default function SceneDirector() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(SCENE_MEDIA, () => {
      const scenes = gsap.utils.toArray<HTMLElement>("[data-scene]");
      scenes.forEach((s, i) => {
        const stage = s.firstElementChild as HTMLElement | null;
        const words = s.querySelectorAll<HTMLElement>("[data-scene-head] > span");
        const rule = s.querySelector(".ed-rule");
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            trigger: s,
            start: "top top",
            end: "+=75%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            // pins refresh top to bottom, and before the triggers inside them
            refreshPriority: 50 - i,
          },
        });
        if (stage) tl.fromTo(stage, { rotateX: 10, z: -260, transformPerspective: 1400, transformOrigin: "50% 0%" }, { rotateX: 0, z: 0, duration: 0.5 }, 0);
        if (rule) tl.fromTo(rule, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.4 }, 0.05);
        words.forEach((w, k) => {
          tl.fromTo(
            w,
            { rotateX: -95, z: -160, y: 40, opacity: 0, transformPerspective: 1200, transformOrigin: "50% 100%" },
            { rotateX: 0, z: 0, y: 0, opacity: 1, duration: 0.45 },
            0.15 + k * 0.17,
          );
        });
        tl.to({}, { duration: 0.15 }); // a short hold on the finished frame before the page moves on
      });
    });
    return () => mm.revert();
  }, []);
  return null;
}
