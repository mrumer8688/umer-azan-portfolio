/**
 * Hero "fit" scene: as the name's letters fly away, the portrait grows and the copy grows into the
 * space the name leaves. Nothing is ever cut or overlapped:
 * - the portrait stays wholly on screen (below the navbar, inside the sides, above the bottom);
 * - on wide screens the heading is as large as the free space left of the figure allows and sets
 * itself in 2 or 3 lines, whichever fits larger (never 1); the line under it and the buttons grow
 * with it and also keep clear of the figure;
 * - on phones/tablets (copy under the portrait) the copy rises under the navbar and the portrait
 * settles whole below it.
 * Pure layout maths; Hero.tsx measures the page and applies the result.
 */

/** Left edge of the figure in the portrait image, as a fraction of its width, every 2% of its height. */
export const FIGURE_LEFT = [
  1.0, 0.455, 0.417, 0.384, 0.37, 0.366, 0.366, 0.371, 0.389, 0.392, 0.384, 0.392, 0.394, 0.391, 0.392, 0.394, 0.396,
  0.399, 0.408, 0.415, 0.401, 0.371, 0.323, 0.269, 0.206, 0.15, 0.133, 0.127, 0.124, 0.12, 0.115, 0.106, 0.099, 0.091,
  0.082, 0.077, 0.07, 0.068, 0.063, 0.056, 0.051, 0.045, 0.04, 0.035, 0.03, 0.024, 0.019, 0.014, 0.01, 0.005, 0.003,
];

                                                        // at rest, relative to the heading's top left

export const LINES3 = [[0], [1, 2], [3]];
export const LINES2 = [[0, 1], [2, 3]];

const smooth = (t) => t * t * (3 - 2 * t);

/** Unit positions (relative to heading top left, at scale 1) of each word for a line layout. */
export function wordSpots(g, lines) {
  const out = [];
  const o = g.words[0]; // the first word's own place inside the heading box
  lines.forEach((line, li) => {
    let x = o.x;
    line.forEach((i) => {
      out[i] = { x, y: o.y + li * g.lh };
      x += g.words[i].w + g.sp;
    });
  });
  return out;
}

export function fitAt(g, s) {
  const top = g.nav + 16;
  const e = smooth(Math.min(1, Math.max(0, s)));
  const gap1 = g.D.t - g.H.b;
  const gap2 = g.C.t - g.D.b;

  if (!g.wide) {
    // Phones/tablets: the portrait settles whole at the top (below the navbar, inside the sides,
    // centred) and the copy rises from below to sit under it. The copy's top always stays below
    // the portrait's bottom, so the text never crosses the photo.
    const copyH = g.C.b - g.H.t;
    const pw = g.P.r - g.P.l;
    const size1 = Math.max(0, Math.min(g.vw - 32, pw, g.vh - 16 - copyH - 20 - top));
    const end = { l: (g.vw - size1) / 2, r: (g.vw + size1) / 2, t: top, b: top + size1 };
    const photo = lerpBox(g.P, end, e);
    const hy = Math.max(g.H.t + (end.b + 20 - g.H.t) * e, photo.b + 20);
    const dy = hy + (g.D.t - g.H.t);
    const cy = hy + (g.C.t - g.H.t);
    return { photo, lines: LINES3, sc: 1, sd: 1, sb: 1, hx: g.H.l, hy, dy, cy };
  }

  // Wide: the portrait grows (up to 1.35x) inside the screen, keeping room for the copy.
  const right = g.vw - 24;
  const bottom = Math.min(g.vh - 8, g.P.b);
  const size0 = g.P.b - g.P.t;
  const maxSize = Math.min(bottom - top, right - (g.H.l + 380));
  const size1 = Math.min(size0 * 1.35, maxSize);
  const size = size0 + (size1 - size0) * e;
  const r = Math.min(g.P.r, right);
  const b = g.P.b + (bottom - g.P.b) * e;
  const photo = { l: r - size, r, t: b - size, b };

  const figL = (y) => {
    if (y < photo.t || y > photo.b) return Infinity;
    const u = ((y - photo.t) / size) * 50;
    const i = Math.min(49, Math.floor(u));
    const f = FIGURE_LEFT[i] + (FIGURE_LEFT[i + 1] - FIGURE_LEFT[i]) * (u - i);
    return photo.l + f * size;
  };
  const allowR = (t, bt) => {
    let m = g.vw;
    for (let y = t; y <= bt; y += 4) m = Math.min(m, figL(y));
    return m - 36;
  };

  const cap = 1 + 0.9 * e; // the heading grows with the scroll, up to 1.9x
  const lineW = (line) => line.reduce((a, i) => a + g.words[i].w, 0) + g.sp * (line.length - 1);
  const tryLayout = (lines) => {
    for (let sc = cap; sc >= 1; sc -= 0.01) {
      const sd = Math.max(1, Math.min(1 + (sc - 1) * 0.85, 1.7));
      const sb = 1 + 0.05 * e;
      const hH = lines.length * g.lh * sc;
      const g1 = gap1 + 12 * e;
      const total = hH + g1 + (g.D.b - g.D.t) * sd + gap2 + (g.C.b - g.C.t) * sb;
      const Tc = top + Math.max(0, (g.vh - 24 - top - total) / 2);
      // ease from the resting place into the centred one
      const T = g.H.t + (Tc - g.H.t) * Math.min(1, e * 1.5);
      if (T < top - 1 || T + total > g.vh - 16) continue;
      let ok = lines.every((line, li) => {
        const y = T + li * g.lh * sc;
        return g.H.l + lineW(line) * sc <= allowR(y, y + g.lh * sc);
      });
      const dy = T + hH + g1;
      if (ok && g.H.l + Math.min(g.dw, g.D.r - g.D.l) * sd > allowR(dy, dy + (g.D.b - g.D.t) * sd)) ok = false;
      const cy = dy + (g.D.b - g.D.t) * sd + gap2;
      if (ok && g.H.l + g.cw * sb > allowR(cy, cy + (g.C.b - g.C.t) * sb)) ok = false;
      if (ok) return { photo, lines, sc, sd, sb, hx: g.H.l, hy: T, dy, cy };
    }
    return null;
  };
  // The heading keeps its own 3-line shape (BUILDING / MODERN WEB / EXPERIENCES) all the way:
  // it only grows, as large as the space beside the figure allows.
  const best = tryLayout(LINES3);
  if (best) return best;
  return { photo, lines: LINES3, sc: 1, sd: 1, sb: 1, hx: g.H.l, hy: g.H.t, dy: g.D.t, cy: g.C.t };
}

function lerpBox(a, b, t) {
  return { l: a.l + (b.l - a.l) * t, t: a.t + (b.t - a.t) * t, r: a.r + (b.r - a.r) * t, b: a.b + (b.b - a.b) * t };
}
