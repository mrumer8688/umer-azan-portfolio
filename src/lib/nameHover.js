import { gsap } from "gsap";

/**
 * Hover state for the hero name's 8 letters (UMER AZAN), shared by the HTML letters and the
 * WebGL letters. h: 0..1 lift + orange tint. flip: 0..1, one full turn around Y.
 */
export const nameHover = Array.from({ length: 8 }, () => ({ h: 0, flip: 0 }));

/** Sets up mouse hover on the hero name. Returns a cleanup. Touch and pen are ignored. */
export function startNameHover(root) {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const main = Array.from(root.querySelectorAll(".hero-letters:not(.hero-letters-ghost) .hero-ch"));
  const all = Array.from(root.querySelectorAll(".hero-ch"));
  if (main.length !== 8) return () => {};

  // CSS side: individual transform properties, so the scroll scene's `transform` is untouched.
  const paint = (i) => {
    const s = nameHover[i];
    for (const el of all) {
      if (Number(el.dataset.ch) !== i) continue;
      el.style.setProperty("--h", s.h.toFixed(3));
      if (still) continue;
      el.style.translate = `0 ${(-0.07 * s.h).toFixed(4)}em`;
      el.style.rotate = `y ${(s.flip * 360).toFixed(2)}deg`;
      el.style.scale = String((1 + 0.06 * s.h).toFixed(4));
    }
  };

  const flipping = Array(8).fill(false);
  let cur = -1;
  const setTarget = (i, h, dur) =>
    gsap.to(nameHover[i], { h, duration: dur, ease: h > 0 ? "power3.out" : "power2.out", overwrite: "auto", onUpdate: () => paint(i) });

  const enter = (i) => {
    for (let j = 0; j < 8; j++) {
      // neighbours in the same word rise a little
      const sameWord = (j < 4) === (i < 4);
      const near = sameWord && Math.abs(j - i) === 1;
      setTarget(j, j === i ? 1 : near ? 0.32 : 0, j === i ? 0.35 : 0.5);
    }
    const s = nameHover[i];
    if (!still && !flipping[i]) {
      flipping[i] = true;
      gsap.fromTo(
        s,
        { flip: 0 },
        { flip: 1, duration: 0.9, ease: "power3.out", onUpdate: () => paint(i), onComplete: () => { s.flip = 0; flipping[i] = false; paint(i); } },
      );
    }
  };
  const leaveAll = () => {
    cur = -1;
    for (let j = 0; j < 8; j++) setTarget(j, 0, 0.6);
  };

  const onMove = (e) => {
    if (e.pointerType !== "mouse" || !fine.matches) return;
    let hit = -1;
    for (let i = 0; i < 8; i++) {
      const r = main[i].getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        hit = i;
        break;
      }
    }
    if (hit === cur) return;
    if (hit < 0) return leaveAll();
    cur = hit;
    enter(hit);
  };
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", leaveAll);
  return () => {
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", leaveAll);
    gsap.killTweensOf(nameHover);
  };
}
