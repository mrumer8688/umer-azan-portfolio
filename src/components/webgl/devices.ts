import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * Realistic, unbranded laptop and phone models built from code (no downloaded model, no logos).
 * Units: the laptop base is LAPTOP_W wide; the caller scales the whole group to pixels.
 *
 * Laptop: anodised graphite aluminium body with bevelled edges, a glossy black glass bezel with
 * a camera, a screen with slightly rounded top corners and a soft glass reflection, a recessed
 * keyboard well with ~80 individual keys, speaker grilles, a glass trackpad, a hinge and a soft
 * contact shadow. The lid pivots at the hinge (lid.rotation.x: PI/2 closed, about -0.12 open).
 */

export const LAPTOP_W = 0.84;

type Disposable = { dispose: () => void };

/** Rounded rectangle shape centred on the origin. `top`/`bottom` radii can differ. */
function roundRect(w: number, h: number, rTop: number, rBottom = rTop) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + rBottom, y);
  s.lineTo(x + w - rBottom, y);
  if (rBottom) s.quadraticCurveTo(x + w, y, x + w, y + rBottom);
  s.lineTo(x + w, y + h - rTop);
  if (rTop) s.quadraticCurveTo(x + w, y + h, x + w - rTop, y + h);
  s.lineTo(x + rTop, y + h);
  if (rTop) s.quadraticCurveTo(x, y + h, x, y + h - rTop);
  s.lineTo(x, y + rBottom);
  if (rBottom) s.quadraticCurveTo(x, y, x + rBottom, y);
  return s;
}

/** Flat rounded plane in XY whose UVs run 0..1 across its box (so images map edge to edge). */
export function roundedPlane(w: number, h: number, rTop: number, rBottom = rTop, seg = 8) {
  const g = new THREE.ShapeGeometry(roundRect(w, h, rTop, rBottom), seg);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  uv.needsUpdate = true;
  return g;
}

/** Bevelled slab: rounded rect extruded along Z, centred, `depth` thick (bevel included). */
function slab(w: number, h: number, r: number, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(roundRect(w - bevel * 2, h - bevel * 2, r, r), {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  g.computeVertexNormals();
  return g;
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Soft blurred shadow of a rounded rectangle. */
function shadowTex() {
  return canvasTex(256, 256, (g) => {
    g.filter = "blur(18px)";
    g.fillStyle = "rgba(0,0,0,0.85)";
    g.beginPath();
    g.roundRect(44, 44, 168, 168, 24);
    g.fill();
  });
}

/** Speaker grille: a field of tiny holes. */
function grilleTex() {
  return canvasTex(128, 512, (g) => {
    g.fillStyle = "rgba(0,0,0,0)";
    g.clearRect(0, 0, 128, 512);
    g.fillStyle = "rgba(6,6,7,0.95)";
    for (let y = 8; y < 512; y += 11)
      for (let x = 8 + ((y / 11) % 2) * 5.5; x < 124; x += 11) {
        g.beginPath();
        g.arc(x, y, 2.4, 0, Math.PI * 2);
        g.fill();
      }
  });
}

/** Glass reflection: a soft diagonal sheen plus a faint top highlight; moves with uShift. */
function glassMaterial() {
  const uniforms = { uShift: { value: 0 }, uStrength: { value: 0.11 } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform float uShift; uniform float uStrength; varying vec2 vUv;
      void main(){
        float d = vUv.x * 0.8 + vUv.y - 0.55 - uShift;
        float band = exp(-d * d * 40.0) * 0.9 + exp(-(d - 0.32) * (d - 0.32) * 260.0) * 0.35;
        float top = smoothstep(0.75, 1.0, vUv.y) * 0.25;
        gl_FragColor = vec4(vec3(1.0, 0.97, 0.93) * (band + top) * uStrength, 1.0);
      }`,
  });
  return { mat, uniforms };
}

export function deviceMaterials() {
  const alu = new THREE.MeshPhysicalMaterial({
    color: 0x46484d,
    metalness: 0.9,
    roughness: 0.42,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
    envMapIntensity: 1.1,
  });
  const aluDark = new THREE.MeshStandardMaterial({ color: 0x2c2d31, metalness: 0.85, roughness: 0.45 });
  const glassBlack = new THREE.MeshPhysicalMaterial({
    color: 0x040405,
    metalness: 0,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 0.9,
  });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x0d0d0f, metalness: 0.1, roughness: 0.62 });
  const well = new THREE.MeshStandardMaterial({ color: 0x17181b, metalness: 0.6, roughness: 0.6 });
  const pad = new THREE.MeshPhysicalMaterial({
    color: 0x303236,
    metalness: 0.55,
    roughness: 0.45,
    clearcoat: 0.3,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.6,
  });
  return { alu, aluDark, glassBlack, keyMat, well, pad, all: [alu, aluDark, glassBlack, keyMat, well, pad] as Disposable[] };
}

type Mats = ReturnType<typeof deviceMaterials>;

/** Key rows, widths in key units; each row sums to 15. `h` is the row height in units. */
const ROWS: { h: number; keys: number[] }[] = [
  { h: 0.55, keys: Array(15).fill(1) },
  { h: 1, keys: [...Array(13).fill(1), 2] },
  { h: 1, keys: [1.5, ...Array(12).fill(1), 1.5] },
  { h: 1, keys: [1.75, ...Array(11).fill(1), 2.25] },
  { h: 1, keys: [2.25, ...Array(10).fill(1), 2.75] },
  { h: 1, keys: [1, 1, 1, 1.25, 5.25, 1.25, 1, 1, 1, 1] },
];

export function buildLaptop(screen: THREE.Material, m: Mats) {
  const disp: Disposable[] = [];
  const keep = <T extends Disposable>(d: T) => (disp.push(d), d);

  const W = LAPTOP_W;
  const T = 0.017; // base thickness
  const sw = 0.8; // screen
  const sh = (sw * 10) / 16;
  const LW = W - 0.004;
  const LH = sh + 0.046; // bezel: 0.026 top (camera), 0.02 bottom
  const LT = 0.0075;
  const D = LH; // base depth = lid height, like a real clamshell

  const laptop = new THREE.Group();

  // ---- base (top surface at y = 0, hinge at z = 0, front edge at z = D) ----
  const base = new THREE.Mesh(keep(slab(W, D, 0.03, T, 0.004)), m.alu);
  base.rotation.x = -Math.PI / 2;
  base.position.set(0, -T / 2, D / 2);
  laptop.add(base);

  const lift = 0.0003;
  // keyboard well
  const kbW = 0.64;
  const u = kbW / 15;
  const kbRowsH = ROWS.reduce((a, r) => a + r.h, 0) * u;
  const kbTop = 0.045; // distance of the keyboard from the hinge
  const wellGeo = keep(roundedPlane(kbW + 0.012, kbRowsH + 0.012, 0.01));
  const wellMesh = new THREE.Mesh(wellGeo, m.well);
  wellMesh.rotation.x = -Math.PI / 2;
  wellMesh.position.set(0, lift, kbTop + kbRowsH / 2);
  laptop.add(wellMesh);

  // keys (instanced)
  const keyGeo = keep(new RoundedBoxGeometry(1, 1, 1, 1, 0.18));
  const count = ROWS.reduce((a, r) => a + r.keys.length, 0);
  const keys = new THREE.InstancedMesh(keyGeo, m.keyMat, count);
  const mtx = new THREE.Matrix4();
  const gap = 0.0055;
  let z = kbTop;
  let i = 0;
  for (const row of ROWS) {
    let x = -kbW / 2;
    for (const k of row.keys) {
      const kw = k * u - gap;
      const kd = row.h * u - gap;
      mtx.compose(
        new THREE.Vector3(x + (k * u) / 2, lift + 0.0016, z + (row.h * u) / 2),
        new THREE.Quaternion(),
        new THREE.Vector3(kw, 0.0026, kd),
      );
      keys.setMatrixAt(i++, mtx);
      x += k * u;
    }
    z += row.h * u;
  }
  keys.instanceMatrix.needsUpdate = true;
  laptop.add(keys);

  // speaker grilles either side of the keyboard
  const gTex = keep(grilleTex());
  const gMat = keep(new THREE.MeshBasicMaterial({ map: gTex, transparent: true, depthWrite: false }));
  const gW = (W - kbW) / 2 - 0.04;
  for (const side of [-1, 1]) {
    const g = new THREE.Mesh(keep(new THREE.PlaneGeometry(gW, kbRowsH)), gMat);
    g.rotation.x = -Math.PI / 2;
    g.position.set(side * (kbW / 2 + 0.02 + gW / 2), lift, kbTop + kbRowsH / 2);
    laptop.add(g);
  }

  // glass trackpad
  const tpW = 0.33;
  const tpD = D - (kbTop + kbRowsH) - 0.055;
  const tp = new THREE.Mesh(keep(roundedPlane(tpW, tpD, 0.012)), m.pad);
  tp.rotation.x = -Math.PI / 2;
  tp.position.set(0, lift, D - 0.025 - tpD / 2);
  laptop.add(tp);

  // hinge barrel
  const hinge = new THREE.Mesh(keep(new THREE.CylinderGeometry(T * 0.5, T * 0.5, W * 0.8, 24)), m.aluDark);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, -T * 0.45, -0.002);
  laptop.add(hinge);

  // contact shadow under the base
  const sTex = keep(shadowTex());
  const shadow = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(W * 1.45, D * 1.6)),
    keep(new THREE.MeshBasicMaterial({ map: sTex, transparent: true, depthWrite: false, opacity: 0.75 })),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -T - 0.004, D / 2 + 0.01);
  shadow.renderOrder = -1;
  laptop.add(shadow);

  // ---- lid (pivots at the hinge; front face at z = 0, back at z = -LT) ----
  const lid = new THREE.Group();
  const shell = new THREE.Mesh(keep(slab(LW, LH, 0.028, LT, 0.0022)), m.alu);
  shell.position.set(0, LH / 2, -LT / 2);
  lid.add(shell);

  const bezel = new THREE.Mesh(keep(roundedPlane(LW - 0.004, LH - 0.004, 0.026)), m.glassBlack);
  bezel.position.set(0, LH / 2, 0.0004);
  lid.add(bezel);

  const scrY = 0.02 + sh / 2;
  const scr = new THREE.Mesh(keep(roundedPlane(sw, sh, 0.012, 0.0015)), screen);
  scr.position.set(0, scrY, 0.0008);
  lid.add(scr);

  const glass = glassMaterial();
  keep(glass.mat);
  const sheen = new THREE.Mesh(keep(roundedPlane(LW - 0.006, LH - 0.006, 0.025)), glass.mat);
  sheen.position.set(0, LH / 2, 0.0011);
  sheen.renderOrder = 2;
  lid.add(sheen);

  // camera
  const cam = new THREE.Mesh(keep(new THREE.CircleGeometry(0.0042, 24)), keep(new THREE.MeshBasicMaterial({ color: 0x141820 })));
  cam.position.set(0, LH - 0.013, 0.001);
  const lens = new THREE.Mesh(keep(new THREE.CircleGeometry(0.0015, 16)), keep(new THREE.MeshBasicMaterial({ color: 0x1d2a44 })));
  lens.position.set(0.0008, LH - 0.0122, 0.0012);
  lid.add(cam, lens);

  laptop.add(lid);
  return { laptop, lid, sheen: glass.uniforms, dispose: () => disp.forEach((d) => d.dispose()) };
}

/** Unbranded phone: aluminium frame, black glass front, rounded screen, punch-hole camera. */
export function buildPhone(screen: THREE.Material, m: Mats, pw: number, ph: number) {
  const disp: Disposable[] = [];
  const keep = <T extends Disposable>(d: T) => (disp.push(d), d);
  const phone = new THREE.Group();
  const fw = pw + 0.014;
  const fh = ph + 0.014;
  const depth = 0.017;
  const frame = new THREE.Mesh(keep(slab(fw, fh, 0.026, depth, 0.004)), m.alu);
  phone.add(frame);
  const front = new THREE.Mesh(keep(roundedPlane(fw - 0.003, fh - 0.003, 0.024)), m.glassBlack);
  front.position.z = depth / 2 + 0.0002;
  phone.add(front);
  const scr = new THREE.Mesh(keep(roundedPlane(pw, ph, 0.019)), screen);
  scr.position.z = depth / 2 + 0.0005;
  phone.add(scr);
  const glass = glassMaterial();
  glass.uniforms.uStrength.value = 0.13;
  keep(glass.mat);
  const sheen = new THREE.Mesh(keep(roundedPlane(fw - 0.004, fh - 0.004, 0.024)), glass.mat);
  sheen.position.z = depth / 2 + 0.0008;
  sheen.renderOrder = 2;
  phone.add(sheen);
  const hole = new THREE.Mesh(keep(new THREE.CircleGeometry(0.0055, 24)), keep(new THREE.MeshBasicMaterial({ color: 0x050506 })));
  hole.position.set(0, ph / 2 - 0.014, depth / 2 + 0.0007);
  phone.add(hole);
  // side buttons
  const btnGeo = keep(new RoundedBoxGeometry(0.004, 0.05, 0.006, 1, 0.0018));
  for (const [y, h] of [[0.12, 1], [0.04, 0.7], [-0.02, 0.7]] as const) {
    const b = new THREE.Mesh(btnGeo, m.alu);
    b.scale.y = h;
    b.position.set(y === 0.12 ? fw / 2 + 0.0012 : -fw / 2 - 0.0012, y, 0);
    phone.add(b);
  }
  return { phone, sheen: glass.uniforms, dispose: () => disp.forEach((d) => d.dispose()) };
}
