import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Layer } from "./particles";
import { motion } from "./motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * PORTFOLIO from particles (WebGL Phase E). As the footer scrolls in, a cloud of warm particles
 * flies together and settles into the exact shape of the footer's PORTFOLIO word (sampled from the
 * word drawn in the page's own Anton font). When it has formed, the real text fades in under it
 * (so it stays sharp, with its light sweep) and the particles dissolve. Scrolling up scatters it.
 */
export function startFooterWord(addLayer: (l: Layer) => () => void, budget: number) {
  const mark = document.querySelector<HTMLElement>("footer .fo-mark");
  const word = mark?.querySelector<HTMLElement>(".fo-word");
  if (!mark || !word) return () => {};

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 1, 20000);
  let geo: THREE.BufferGeometry | null = null;
  let pts: THREE.Points | null = null;
  const uniforms = { uP: { value: 0 }, uPx: { value: Math.min(window.devicePixelRatio || 1, 2) }, uTime: { value: 0 }, uSize: { value: 3 } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uP; uniform float uPx; uniform float uTime; uniform float uSize;
      attribute vec3 aFrom; attribute float aSeed; attribute float aShade;
      varying float vA; varying float vShade;
      void main(){
        float d = aSeed * 0.35;                       // particles arrive at slightly different times
        float k = clamp((uP - d) / (1.0 - 0.35), 0.0, 1.0);
        k = 1.0 - pow(1.0 - k, 3.0);
        vec3 p = mix(aFrom, position, k);
        p.xy += vec2(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 30.0)) * 2.0 * (1.0 - k);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPx * mix(2.2, 1.0, k);
        vA = mix(0.35, 1.0, k) * (1.0 - smoothstep(0.9, 1.0, uP) * 0.85);
        vShade = aShade;
      }`,
    fragmentShader: `
      varying float vA; varying float vShade;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.1, d);
        vec3 col = mix(vec3(0.953, 0.42, 0.094), vec3(1.0, 0.72, 0.45), vShade);
        gl_FragColor = vec4(col, a * vA * 0.9);
      }`,
  });

  // Sample the word's shape at its resting size and place.
  let box = { left: 0, top: 0, w: 0, h: 0 };
  const build = () => {
    const prev = word.style.transform;
    word.style.transform = "none";
    const r = word.getBoundingClientRect();
    word.style.transform = prev;
    box = { left: r.left, top: r.top + window.scrollY, w: r.width, h: r.height };
    const cs = getComputedStyle(word);
    const fs = parseFloat(cs.fontSize);
    const W = Math.ceil(r.width);
    const H = Math.ceil(r.height);
    if (W < 10 || H < 10) return;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.fillStyle = "#fff";
    g.font = `400 ${fs}px ${cs.fontFamily}`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    // baseline: padding-top 0.06em + Anton ascent within line-height .86 (same maths as the hero)
    const asc = 2409 / 2048;
    const content = (2409 + 674) / 2048;
    const base = 0.06 * fs + (0.86 * fs - content * fs) / 2 + asc * fs;
    (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${0.01 * fs}px`;
    g.fillText((word.firstChild?.textContent ?? "PORTFOLIO").trim().toUpperCase(), W / 2, base);
    const data = g.getImageData(0, 0, W, H).data;
    // fade with the word's own gradient: only the upper ~70% of the letters is solid
    const cand: number[] = [];
    const step = Math.max(2, Math.round(Math.sqrt((W * H * 0.35) / budget)));
    for (let y = 0; y < H * 0.78; y += step)
      for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 128) cand.push(x, y);
    const n = cand.length / 2;
    const pos = new Float32Array(n * 3);
    const from = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    const shade = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = cand[i * 2] - W / 2;
      pos[i * 3 + 1] = H / 2 - cand[i * 2 + 1];
      pos[i * 3 + 2] = 0;
      const a = Math.random() * Math.PI * 2;
      const rad = (0.4 + Math.random()) * Math.max(W, 900) * 0.6;
      from[i * 3] = Math.cos(a) * rad;
      from[i * 3 + 1] = Math.sin(a) * rad * 0.6 + 300;
      from[i * 3 + 2] = (Math.random() - 0.3) * 1400;
      seed[i] = Math.random();
      shade[i] = Math.max(0, 1 - cand[i * 2 + 1] / (H * 0.45)) * Math.random();
    }
    geo?.dispose();
    geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aFrom", new THREE.BufferAttribute(from, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    geo.setAttribute("aShade", new THREE.BufferAttribute(shade, 1));
    if (pts) scene.remove(pts);
    pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    scene.add(pts);
    uniforms.uSize.value = Math.max(1.6, step * 0.9);
  };
  // fonts must be ready to sample the real letter shapes
  document.fonts.ready.then(build);
  ScrollTrigger.addEventListener("refresh", build);
  document.documentElement.classList.add("webgl-footer");

  let p = 0;
  let shown = 0;
  let lastO = "";
  const st = ScrollTrigger.create({
    trigger: mark,
    start: "top bottom",
    end: () => ScrollTrigger.maxScroll(window),
    endTrigger: undefined,
    onUpdate: (self) => (p = self.progress),
    onRefresh: (self) => (p = self.progress),
  });

  const layer: Layer = (renderer) => {
    shown += (p - shown) * 0.15;
    // real word takes over at the end
    const o = gsap.utils.clamp(0, 1, (shown - 0.88) / 0.1).toFixed(2);
    if (o !== lastO) mark.style.opacity = lastO = o;
    if (!pts || shown <= 0.001) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const top = box.top - window.scrollY;
    if (top > vh + 50) return;
    pts.position.set(box.left + box.w / 2 - vw / 2, vh / 2 - (top + box.h / 2), 0);
    uniforms.uP.value = shown;
    uniforms.uTime.value = motion.time;
    camera.aspect = vw / vh;
    camera.position.set(0, 0, vh / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.updateProjectionMatrix();
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  const remove = addLayer(layer);

  return () => {
    remove();
    st.kill();
    ScrollTrigger.removeEventListener("refresh", build);
    document.documentElement.classList.remove("webgl-footer");
    mark.style.opacity = "";
    geo?.dispose();
    mat.dispose();
  };
}
