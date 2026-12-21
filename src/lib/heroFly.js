/**
 * Hero name fly-away, shared by the HTML letters (GSAP, Hero.tsx) and the 3D letters (webgl/hero.ts)
 * so both move the same way. The hero holds still (pinned) while scrolling sends the 8 letters
 * of UMER AZAN away one at a time, in reading order: each letter comes forward, turns and flies
 * off to the side as it fades. Only once all 8 are gone does the hero scroll away.
 * Scrolling back brings them home in reverse order.
 */
export const HERO_MEDIA = "(prefers-reduced-motion: no-preference) and (min-height: 560px)";
/** Pin length, in screen heights. */
export const HERO_PIN = 2.6;

/** Timeline units: letter i starts at i * STEP and takes DUR; a short rest follows the last one. */
export const STEP = 1;
export const DUR = 1.5;
export const TOTAL = 7 * STEP + DUR + 0.5;

// Where each letter flies to (px, at a 1440px wide screen; scaled for smaller ones) and its turn (rad).
// UMER leaves up and to the left, AZAN up and to the right, each a little differently.
const X = [-520, -380, -300, -440, 420, 360, 480, 620];
const Y = [-260, -380, -320, -200, -300, -220, -360, -260];
const Z = [520, 460, 600, 480, 560, 500, 620, 540];
const RY = [-1.4, -1.1, -1.6, -1.2, 1.3, 1.5, 1.1, 1.6];
const RZ = [-0.35, 0.25, -0.2, 0.3, 0.3, -0.25, 0.35, -0.3];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeIn = (t) => t * t * t; // power2.in in GSAP terms
const easeOut = (t) => 1 - (1 - t) * (1 - t);

/** Local progress (0..1) of letter i at timeline time u. */
export const flyT = (i, u) => clamp01((u - i * STEP) / DUR);

/** The letter's pose for local progress t (0 = home, 1 = gone). x right, y DOWN (CSS), z toward viewer. */
export function flyPose(i, t, vw) {
  const s = Math.min(1, Math.max(0.45, vw / 1440));
  const m = easeIn(t);
  return {
    x: X[i] * m * s,
    y: Y[i] * m * s,
    z: Z[i] * easeOut(t) * s,
    ry: RY[i] * easeOut(t),
    rz: RZ[i] * m,
    // stays solid while it comes forward and turns, then fades as it flies off
    o: 1 - clamp01((t - 0.35) / 0.55),
  };
}
