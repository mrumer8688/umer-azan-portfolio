"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CX_MEDIA } from "@/lib/scene";

gsap.registerPlugin(ScrollTrigger);

/**
 * Contact, one thing at a time. The contact block holds still (pinned) and scrolling plays, slowly:
 * 1. the content: label, the heading's words standing up, then the text
 * 2. the social links, one by one
 * 3. (next scroll) the message form: the panel lays down, then its fields rise one by one
 * with short holds in between, and a hold on the finished frame before the page moves on.
 * When the block is taller than the screen (phones, short laptops), the content shows first and
 * the block then glides up inside the pin to bring the form in. Scrubbed and reversible.
 */
export default function ContactScene({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(CX_MEDIA, () => {
      const q = gsap.utils.selector(root);
      const inner = root.firstElementChild;
      const small = window.innerWidth < 768;
      const navH = 80;
      const room = () => window.innerHeight - navH - 24;
      const fits = () => root.offsetHeight <= room();
      // how far the block must glide up to show the form fully (0 when it fits)
      const lift = () => (fits() ? 0 : -(root.offsetHeight - room()));
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: root,
          start: () => (fits() ? `center ${(window.innerHeight + navH) / 2}` : `top ${navH + 12}px`),
          end: () => `+=${window.innerHeight * 2.6}`,
          pin: true,
          scrub: 1.2,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 5,
        },
      });

      // 1) content
      tl.fromTo(q(".cx-label"), { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6 }, 0);
      q(".cx-head > span").forEach((w, k) =>
        tl.fromTo(
          w,
          { rotateX: -92, y: 30, z: -120, opacity: 0, transformPerspective: small ? 800 : 1200, transformOrigin: "50% 100%" },
          { rotateX: 0, y: 0, z: 0, opacity: 1, duration: 0.8 },
          0.3 + k * 0.4,
        ),
      );
      tl.fromTo(q(".cx-copy"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 1.2);

      // 2) social links, one by one (after a short pause)
      tl.fromTo(
        q(".cx-icon"),
        { y: 26, scale: 0.6, rotateY: 70, opacity: 0, transformPerspective: 800, transformOrigin: "50% 50%" },
        { y: 0, scale: 1, rotateY: 0, opacity: 1, duration: 0.7, stagger: 0.35, ease: "back.out(1.6)" },
        2.4,
      );
      tl.to({}, { duration: 0.8 }); // hold: content + links read on their own

      // 3) the form
      const formAt = tl.duration();
      if (inner) tl.fromTo(inner, { y: 0 }, { y: () => lift(), duration: 1.2, ease: "power1.inOut" }, formAt);
      tl.fromTo(
        q(".cx-panel"),
        { rotateX: 60, z: -220, y: 80, opacity: 0, transformPerspective: 1300, transformOrigin: "50% 0%" },
        { rotateX: 0, z: 0, y: 0, opacity: 1, duration: 1.2 },
        formAt + 0.3,
      );
      tl.fromTo(
        q(".cx-panel-head, .cx-panel form > *"),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.18 },
        formAt + 1.0,
      );
      tl.to({}, { duration: 1 }); // hold on the finished frame
      ScrollTrigger.sort();
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} data-cx-scene="">
      {children}
    </div>
  );
}
