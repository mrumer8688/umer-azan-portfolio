"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Cards hold still and play one by one when motion is allowed and the screen has some height. */
export const DECK_MEDIA = "(prefers-reduced-motion: no-preference) and (min-height: 560px)";

/**
 * Cards strictly one at a time. The row of cards holds still on screen (pinned) and each stretch
 * of scroll plays exactly one card: on phones the column first glides so the whole card will be
 * in view, then the card rises fully into place, then it holds for a moment, and only then does
 * the next card start. Side-by-side grids taller than the screen are scaled down a little so
 * every card is always seen whole. `order` sets which card comes first.
 * Scrubbed and reversible; nothing moves with reduced motion.
 *
 * The element behind rootRef is pinned; its first child (the grid) is what glides or scales.
 */
export function useCardDeck(
  rootRef,
  items,
  extras,
  opts = {},
) {
  const { order, priority = 60 } = opts;
  useEffect(() => {
    const root = rootRef.current;
    const inner = root?.firstElementChild;
    if (!root || !inner) return;
    const mm = gsap.matchMedia();
    mm.add({ deck: DECK_MEDIA, motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      const { deck, motion } = ctx.conditions;
      if (!motion) return;
      const all = gsap.utils.toArray(items, root);
      const cards = order ? order.map((i) => all[i]).filter(Boolean) : all;
      if (!cards.length) return;
      const small = window.innerWidth < 768;
      const from = {
        y: small ? 90 : 140,
        z: small ? -160 : -260,
        rotateX: small ? 14 : 22,
        opacity: 0,
        transformPerspective: small ? 800 : 1200,
        transformOrigin: "50% 100%",
      };
      const to = { y: 0, z: 0, rotateX: 0, opacity: 1, duration: 1, ease: "power2.out" };

      if (!deck) {
        // Very short screens: no pin, each card plays fully before it reaches the middle.
        cards.forEach((card) => {
          const t = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 96%", end: "top 58%", scrub: 0.8 } });
          t.fromTo(card, from, to, 0);
          extras?.(card, t, 0);
        });
        return;
      }

      const top = 92; // below the navbar
      const room = () => window.innerHeight - top - 24;
      const wide = () => window.innerWidth >= 768;
      // space between the pinned wrapper's top and the grid (the grid's own margin)
      let gapPx = 0;
      const gap = () => gapPx;
      let scale = 1;
      const glides = [];
      const measure = () => {
        gsap.set(inner, { y: 0, scale: 1 });
        gapPx = inner.getBoundingClientRect().top - root.getBoundingClientRect().top;
        scale = wide() ? Math.min(1, room() / inner.offsetHeight) : 1;
        gsap.set(inner, { scale, transformOrigin: "50% 0%" });
        const base = inner.getBoundingClientRect().top;
        let prev = 0;
        cards.forEach((card, k) => {
          const slot = (card.parentElement ?? card).getBoundingClientRect();
          const t = slot.top - base;
          const b = slot.bottom - base;
          let y = -Math.min(t, Math.max(0, b - room()));
          if (y > prev && t + prev >= 0 && b + prev <= room()) y = prev; // already in view: stay
          glides[k] = Math.min(0, y);
          prev = glides[k];
        });
      };
      measure();
      // the grid's top sits just below the navbar, or the grid is centred when it is short
      const startAt = () => {
        const h = inner.offsetHeight * scale;
        const off = h < room() ? (room() - h) / 2 : 0;
        return `top ${Math.round(top + off - gap())}px`;
      };

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: startAt,
          end: () => `+=${Math.round(cards.length * 0.95 * window.innerHeight)}`,
          pin: true,
          scrub: 1,
          refreshPriority: priority,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
        },
      });
      // Cut only what rises above the grid's top while it glides, so it never covers the navbar.
      gsap.set(root, { clipPath: () => `inset(${gap()}px -100vw -100vw -100vw)` });

      let t = 0.15;
      cards.forEach((card, k) => {
        tl.to(inner, { y: () => glides[k] ?? 0, duration: 0.5, ease: "power1.inOut" }, t);
        tl.fromTo(card, from, to, t + 0.25);
        extras?.(card, tl, t + 0.25);
        t += 0.25 + 1 + 0.65; // glide, card, hold
      });
      tl.to({}, { duration: 0.1 }, t - 0.1);
      ScrollTrigger.sort();
      return () => {
        gsap.set(root, { clearProps: "clipPath" });
        gsap.set(inner, { clearProps: "transform" });
      };
    });
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, items, extras, priority]);
}

export default function CardDeck({
  items,
  children,
  className,
  order,
  priority,
}) {
  const ref = useRef(null);
  useCardDeck(ref, items, undefined, { order, priority });
  return (
    <div ref={ref} className={className} style={{ display: "flow-root" }}>
      {children}
    </div>
  );
}
