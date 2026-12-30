"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DECK_MEDIA } from "@/lib/scene";

gsap.registerPlugin(ScrollTrigger);

/** Timeline units. One card: rise over the previous one, then stay still to be read. */
const RISE = 1;
const HOLD = 0.9;
/** Scroll per unit, in viewport heights. */
const PER = 0.8;
const restAt = (i) => i * (RISE + HOLD) + HOLD / 2;

/**
 * Projects as a stack of large cards. The stack holds still (pinned) while scroll brings in one
 * card at a time: it rises from below and lands on top of the previous one, which shrinks back a
 * little and leaves only a strip with its name showing. Scrubbed and reversible.
 * Reduced motion, very short screens, or a card that could not fit whole: a plain vertical list.
 */
export default function ProjectDeck({ children, count }) {
  const wrap = useRef(null);
  const trigger = useRef(null);
  const [step, setStep] = useState(0);
  const [on, setOn] = useState(false);

  const go = (i, immediate = false) => {
    const st = trigger.current;
    if (!st) return;
    const units = count * (RISE + HOLD) - RISE;
    const y = st.start + (st.end - st.start) * (restAt(i) / units);
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.4, immediate });
    else window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
  };

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(DECK_MEDIA, () => {
      const cards = gsap.utils.toArray(".pd-card", root);
      root.classList.add("is-stack");
      // Nothing may be cut off: if a card's text is taller than its card, use the plain list.
      const fits = () => cards.every((c) => {
        const t = c.querySelector(".pd-text");
        return t.scrollHeight <= t.clientHeight + 2;
      });
      if (!fits()) {
        root.classList.remove("is-stack");
        return;
      }
      setOn(true);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${Math.round((count * (RISE + HOLD) - RISE) * PER * window.innerHeight)}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 10, // after the pins above it (hero, scenes, card rows)
          onUpdate: (self) => {
            const t = self.progress * (count * (RISE + HOLD) - RISE);
            setStep(Math.max(0, Math.min(count - 1, Math.floor((t + RISE / 2) / (RISE + HOLD)))));
          },
        },
      });
      trigger.current = tl.scrollTrigger;

      cards.forEach((card, i) => {
        if (i === 0) return;
        const at = i * (RISE + HOLD) - RISE;
        tl.fromTo(card, { y: () => window.innerHeight }, { y: 0, duration: RISE, ease: "power2.out" }, at);
        const photo = card.querySelector(".pd-photo");
        if (photo) tl.fromTo(photo, { scale: 1.18 }, { scale: 1, duration: RISE + HOLD * 0.5, ease: "power1.out" }, at);
        const shot = card.querySelector(".pd-shot");
        if (shot) tl.fromTo(shot, { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" }, at + RISE * 0.7);
        // every card already in the stack steps back once more
        for (let k = 0; k < i; k++) tl.to(cards[k], { scale: 1 - (i - k) * 0.035, duration: RISE, ease: "power1.inOut" }, at);
        const prev = cards[i - 1];
        tl.to(prev.querySelector(".pd-body"), { opacity: 0, duration: 0.3 }, at + RISE * 0.45);
        tl.fromTo(prev.querySelector(".pd-tab"), { opacity: 0 }, { opacity: 1, duration: 0.25 }, at + RISE * 0.6);
      });
      tl.to({}, { duration: HOLD }, count * (RISE + HOLD) - RISE - HOLD);
      ScrollTrigger.sort();

      // Keyboard: focusing a link in a card that is not on top brings that card up.
      const onFocus = (e) => {
        const i = cards.findIndex((c) => c.contains(e.target));
        if (i >= 0 && e.target.matches(":focus-visible")) go(i, true);
      };
      root.addEventListener("focusin", onFocus);

      return () => {
        root.removeEventListener("focusin", onFocus);
        root.classList.remove("is-stack");
        trigger.current = null;
        setOn(false);
      };
    });
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return (
    <div ref={wrap} className="pd">
      {children}
      {on && (
        <div className="ps-progress" aria-hidden>
          <span className="ps-progress-num">
            <b>{String(step + 1).padStart(2, "0")}</b> / {String(count).padStart(2, "0")}
          </span>
          <span className="ps-progress-bar">
            {Array.from({ length: count }, (_, i) => (
              <button key={i} type="button" tabIndex={-1} onClick={() => go(i)} className={i === step ? "is-on" : ""} />
            ))}
          </span>
          <span className="ps-progress-hint">Scroll</span>
        </div>
      )}
    </div>
  );
}
