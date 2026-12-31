/**
 * Draws the closing "portfolio" word as polished metal in the site's orange on its own small WebGL2 canvas:
 *  - fill: the theme orange, brighter at the top and to the right, sinking into the page at the bottom
 *  - rim: a light orange hairline around every letter, with cream glints that travel as the light slowly turns
 *  - hover: a soft liquid shape follows the pointer and empties the letters into a double outline
 * All shapes come from one signed distance field of the word, so the lines stay sharp at any size.
 * Returns null when WebGL2 is missing; the CSS version of the word then stays as it is.
 */

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uSdf;
uniform vec2 uSize;    // canvas size in CSS px
uniform float uDpr;
uniform float uTime;
uniform vec2 uHead;    // liquid shape: quick part
uniform vec2 uTail;    // liquid shape: slow part
uniform float uR;      // its radius, 0 = none
uniform vec3 uView;    // xy shift, z scale
uniform float uFont;   // font size in CSS px
uniform float uBase;   // baseline in CSS px
out vec4 o;

float text(vec2 p){ return texture(uSdf, p / uSize).r; }

float drop(vec2 p, vec2 c, float r, float s){
  vec2 q = p - c;
  float a = atan(q.y, q.x);
  float w = 1.0 + 0.11 * sin(a * 2.0 + uTime * 1.1 + s) + 0.07 * sin(a * 3.0 - uTime * 1.5 + s * 2.0) + 0.035 * sin(a * 5.0 + uTime * 2.1);
  return length(q) - r * w;
}
float liquid(vec2 p){
  if (uR < 1.0) return 1e4;
  float a = drop(p, uHead, uR, 0.0);
  float b = drop(p, uTail, uR * 0.72, 2.0);
  float k = uR * 0.6;
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float bevel(){ return clamp(uFont * 0.0145, 2.6, 6.5); }
// The word, minus the part of its inside that the liquid covers. Positive inside.
float solid(vec2 p){
  float t = text(p);
  return min(t, max(bevel() - t, liquid(p)));
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 mid = uSize * 0.5;
  vec2 p = (px - mid - uView.xy) / uView.z + mid;

  float t = text(p);
  float aa = 0.5 / uDpr;
  if (t < -aa * 2.0) { o = vec4(0.0); return; }
  float s = solid(p);
  float cover = smoothstep(-aa, aa, s);

  float x = p.x / uSize.x;
  float y = (p.y - (uBase - 0.73 * uFont)) / (0.73 * uFont);   // 0 = top of the tall letters, 1 = baseline

  // metal
  vec3 c = mix(vec3(0.953, 0.420, 0.094), vec3(0.780, 0.318, 0.062), smoothstep(0.0, 0.36, y));   // site orange #F36B18
  c = mix(c, vec3(0.430, 0.165, 0.036), smoothstep(0.30, 0.66, y));
  c = mix(c, vec3(0.070, 0.040, 0.026), smoothstep(0.58, 1.0, y));
  c *= mix(0.72, 1.0, smoothstep(0.08, 0.6, x));
  float strip = (1.0 - smoothstep(-1.0, 1.0, liquid(p))) * step(t, bevel() + 1.0);
  c += vec3(1.0, 0.55, 0.25) * strip * 0.05 * (1.0 - smoothstep(0.55, 1.0, y));

  // light on the edge
  vec2 e = vec2(1.6, 0.0);
  vec2 g = vec2(solid(p + e.xy) - solid(p - e.xy), solid(p + e.yx) - solid(p - e.yx));
  vec2 n = -g / max(length(g), 1e-4);
  float ang = -2.1 + sin(uTime * 0.35) * 1.1 + (x - 0.5) * 2.4 + sin(uTime * 0.23 + x * 5.0) * 0.5;
  float glint = pow(max(dot(n, vec2(cos(ang), sin(ang))), 0.0), 7.0);
  float w = clamp(uFont * 0.0032, 0.8, 1.4);
  float rim = 1.0 - smoothstep(w - aa, w + aa, s);
  float low = 1.0 - smoothstep(0.55, 1.12, y) * 0.86;
  float base = mix(0.72, 0.98, smoothstep(0.1, 0.6, x));
  vec3 line = mix(vec3(1.0, 0.60, 0.33) * base, vec3(1.0, 0.93, 0.85), glint) * low;
  c = mix(c, max(c, line), rim);
  c += vec3(1.0, 0.80, 0.62) * exp(-max(s, 0.0) / (w * 2.2)) * glint * 0.30 * low * (1.0 - rim);

  float fade = 1.0 - smoothstep(0.74, 1.0 + (uSize.y - uBase) / (0.73 * uFont), y);
  float al = cover * fade;
  o = vec4(c * al, al);
}`;

// Exact 1D squared distance transform (Felzenszwalb & Huttenlocher), run over rows and columns.
function edt(grid, w, h) {
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const z = new Float64Array(n + 1);
  const v = new Uint32Array(n);
  const run = (off, stride, len) => {
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    f[0] = grid[off];
    for (let q = 1, k = 0, s = 0; q < len; q++) {
      f[q] = grid[off + q * stride];
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    for (let q = 0, k = 0; q < len; q++) {
      while (z[k + 1] < q) k++;
      const r = v[k];
      grid[off + q * stride] = f[r] + (q - r) * (q - r);
    }
  };
  for (let x = 0; x < w; x++) run(x, w, h);
  for (let y = 0; y < h; y++) run(y * w, 1, w);
}

/** Where the word sits in its box, from the same CSS the browser uses. Shared with the particle entrance. */
export function drawWord(ctx, word, scale = 1) {
  const cs = getComputedStyle(word);
  const size = parseFloat(cs.fontSize);
  const W = word.offsetWidth;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = "#fff";
  ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  ctx.fontKerning = cs.fontKerning;
  ctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const label = word.dataset.word;
  const m = ctx.measureText(label);
  const asc = m.fontBoundingBoxAscent;
  const base = (parseFloat(cs.lineHeight) - asc - m.fontBoundingBoxDescent) / 2 + asc;
  ctx.fillText(label, (W - m.width) / 2, base);
  return { size, base };
}

export function createChromeWord(word, canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["uSize", "uDpr", "uTime", "uHead", "uTail", "uR", "uView", "uFont", "uBase"].map((k) => [k, gl.getUniformLocation(prog, k)]));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  const box = { w: 0, h: 0, size: 0 };

  /** Rebuild the distance field for the word's current size. */
  const build = () => {
    const W = word.offsetWidth;
    const H = word.offsetHeight;
    if (W < 10 || H < 10) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.min(dpr, 1600 / W);
    const w = Math.round(W * scale);
    const h = Math.round(H * scale);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    const { size, base } = drawWord(g, word, scale);
    const px = g.getImageData(0, 0, w, h).data;
    const out = new Float64Array(w * h);
    const inn = new Float64Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const a = px[i * 4 + 3] / 255;
      const d = 0.5 - a;
      out[i] = a === 1 ? 0 : a === 0 ? 1e20 : Math.max(0, d) ** 2;
      inn[i] = a === 1 ? 1e20 : a === 0 ? 0 : Math.max(0, -d) ** 2;
    }
    edt(out, w, h);
    edt(inn, w, h);
    const sdf = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) sdf[i] = (Math.sqrt(inn[i]) - Math.sqrt(out[i])) / scale;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, sdf);

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uSize, W, H);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform1f(u.uFont, size);
    gl.uniform1f(u.uBase, base);
    Object.assign(box, { w: W, h: H, size });
    return true;
  };

  const draw = ({ time, head, tail, r, view }) => {
    gl.uniform1f(u.uTime, time);
    gl.uniform2f(u.uHead, head.x, head.y);
    gl.uniform2f(u.uTail, tail.x, tail.y);
    gl.uniform1f(u.uR, r);
    gl.uniform3f(u.uView, view.x, view.y, view.s);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return { box, build, draw, dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext() };
}
