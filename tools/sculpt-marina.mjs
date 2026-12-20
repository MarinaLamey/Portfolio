/**
 * Sculpts the figure of Marina and writes public/models/marina.bin.
 *
 *   node tools/sculpt-marina.mjs
 *
 * Every part is a distance field: smooth shapes melted together like clay.
 * The surface is extracted, simplified, and shaded by how open each point is
 * to the sky, so folds and the roots of the hair are dark without any light.
 * Measures are in metres; the head has its own origin at the top of the neck.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;

// ------------------------------------------------------------ clay

const { abs, cos, hypot, max, min, sin, sqrt, PI } = Math;
const clamp = (v, a, b) => min(b, max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const step = (v, a, b) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const melt = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
const carve = (a, b, k) => -melt(-a, b, k);

const ball = (x, y, z, r) => (p, q, s) => hypot(p - x, q - y, s - z) - r;
/** An egg: radii along x, y and z */
const egg = (x, y, z, a, b, c) => (p, q, s) => {
  const u = (p - x) / a;
  const v = (q - y) / b;
  const w = (s - z) / c;
  const k0 = hypot(u, v, w);
  const k1 = hypot(u / a, v / b, w / c);
  return k1 < 1e-6 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1;
};
/** A cone with round ends of two sizes */
const bone = (ax, ay, az, bx, by, bz, r1, r2) => {
  const [dx, dy, dz] = [bx - ax, by - ay, bz - az];
  const l2 = dx * dx + dy * dy + dz * dz;
  const rr = r1 - r2;
  const a2 = l2 - rr * rr;
  const il2 = 1 / l2;
  return (px, py, pz) => {
    const [x, y, z] = [px - ax, py - ay, pz - az];
    const h = x * dx + y * dy + z * dz;
    const zz = h - l2;
    const [cx, cy, cz] = [x * l2 - dx * h, y * l2 - dy * h, z * l2 - dz * h];
    const x2 = cx * cx + cy * cy + cz * cz;
    const y2 = h * h * l2;
    const z2 = zz * zz * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(h) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
    return (sqrt(x2 * a2 * il2) + h * rr) * il2 - r1;
  };
};
const join = (k, ...parts) => (x, y, z) => {
  let d = parts[0](x, y, z);
  for (let i = 1; i < parts.length; i++) d = melt(d, parts[i](x, y, z), k);
  return d;
};

// ------------------------------------------------------------ hair

/** A smooth curve through points of any size, sampled evenly in its parameter */
const spline = (pts, n) => {
  const out = [];
  const at = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (pts.length - 1);
    const k = min(Math.floor(t), pts.length - 2);
    const f = t - k;
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)));
  }
  return out;
};

let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/** A lock: strands that twist slowly around each other, thick in the middle, fine at the tip. Points are [x, y, z, radius]. */
const lock = (pts, { strands = 4, twist = 2.2, shade = 0, n = 26 } = {}) => {
  const line = spline(pts, n);
  const phase = rand() * PI * 2;
  const bones = [];
  for (let s = 0; s < strands; s++) {
    let last = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [x, y, z, r] = line[i];
      const [x2, y2, z2] = line[min(i + 1, n)];
      const [x0, y0, z0] = line[max(i - 1, 0)];
      let [tx, ty, tz] = [x2 - x0, y2 - y0, z2 - z0];
      const tl = hypot(tx, ty, tz) || 1;
      [tx, ty, tz] = [tx / tl, ty / tl, tz / tl];
      // Two directions across the lock: sideways along the head, and outwards
      let [ox, oy, oz] = [x, 0.0001, z + 0.02];
      const dot = ox * tx + oy * ty + oz * tz;
      [ox, oy, oz] = [ox - dot * tx, oy - dot * ty, oz - dot * tz];
      const ol = hypot(ox, oy, oz) || 1;
      [ox, oy, oz] = [ox / ol, oy / ol, oz / ol];
      const [wx, wy, wz] = [ty * oz - tz * oy, tz * ox - tx * oz, tx * oy - ty * ox];
      const a = phase + (s / strands) * PI * 2 + t * twist * PI;
      const side = cos(a) * r * 0.66;
      const out = sin(a) * r * 0.36;
      const now = [x + wx * side + ox * out, y + wy * side + oy * out, z + wz * side + oz * out, r * (0.6 - 0.04 * (strands - 3))];
      if (last) bones.push(bone(last[0], last[1], last[2], now[0], now[1], now[2], max(0.004, last[3]), max(0.004, now[3])));
      last = now;
    }
  }
  const box = line.reduce((b, [x, y, z, r]) => [min(b[0], x - r), min(b[1], y - r), min(b[2], z - r), max(b[3], x + r), max(b[4], y + r), max(b[5], z + r)], [9, 9, 9, -9, -9, -9]);
  return { bones, box, shade, strands, n };
};
const distLock = (l, x, y, z) => {
  const [a, b, c, d, e, f] = l.box;
  const far = hypot(max(a - x, 0, x - d), max(b - y, 0, y - e), max(c - z, 0, z - f));
  if (far > 0.07) return far;
  let best = 9;
  let second = 9;
  for (let s = 0; s < l.strands; s++) {
    let strand = 9;
    for (let i = 0; i < l.n; i++) strand = min(strand, l.bones[s * l.n + i](x, y, z));
    if (strand < best) [second, best] = [best, strand];
    else second = min(second, strand);
  }
  return melt(best, second, 0.016);
};

// ------------------------------------------------------------ the head

const brow = join(
  0.07,
  egg(0, 0.385, -0.02, 0.274, 0.312, 0.292),
  egg(0, 0.2, 0.05, 0.168, 0.17, 0.186),
  egg(-0.108, 0.236, 0.156, 0.084, 0.08, 0.09),
  egg(0.108, 0.236, 0.156, 0.084, 0.08, 0.09),
  egg(0, 0.076, 0.178, 0.05, 0.046, 0.052),
);
const nose = join(0.03, bone(0, 0.345, 0.262, 0, 0.268, 0.3, 0.016, 0.027), ball(-0.026, 0.258, 0.283, 0.016), ball(0.026, 0.258, 0.283, 0.016));
const mouth = join(0.02, egg(0, 0.178, 0.232, 0.066, 0.016, 0.03), egg(0, 0.158, 0.23, 0.052, 0.018, 0.034));
const face = (x, y, z) => {
  let d = brow(x, y, z);
  // Soft hollows for the eyes, and a smile in the cheeks
  d = carve(d, hypot((abs(x) - 0.122) / 1.25, y - 0.338, z - 0.348) - 0.072, 0.06);
  d = melt(d, nose(x, y, z), 0.034);
  d = melt(d, mouth(x, y, z), 0.026);
  d = carve(d, hypot((abs(x) - 0.094) * 1.4, y - 0.18, z - 0.268) - 0.012, 0.03);
  return d;
};
const neck = join(0.06, bone(0, 0.12, -0.03, 0, -0.1, -0.02, 0.078, 0.086), egg(0, -0.13, 0.02, 0.16, 0.06, 0.1));
const ear = (x, y, z) => egg(0.27, 0.3, -0.01, 0.028, 0.06, 0.04)(abs(x), y, z);
const skinHead = (x, y, z) => melt(melt(face(x, y, z), neck(x, y, z), 0.05), ear(x, y, z), 0.02);

const locks = [
  // Fringe: from the side parting, low across the forehead, down past the cheek
  lock([[-0.085, 0.694, 0.12, 0.034], [0.015, 0.67, 0.222, 0.056], [0.128, 0.592, 0.258, 0.066], [0.222, 0.47, 0.22, 0.062], [0.276, 0.31, 0.155, 0.058], [0.284, 0.15, 0.13, 0.06], [0.244, 0.0, 0.178, 0.066], [0.318, -0.13, 0.2, 0.068], [0.222, -0.27, 0.228, 0.06], [0.3, -0.385, 0.2, 0.046], [0.222, -0.475, 0.205, 0.028], [0.268, -0.53, 0.18, 0.006]], { strands: 5, shade: 0.78, twist: 1.5, n: 34 }),
  lock([[-0.07, 0.708, 0.05, 0.034], [0.075, 0.696, 0.152, 0.054], [0.205, 0.604, 0.162, 0.06], [0.288, 0.445, 0.1, 0.06], [0.314, 0.26, 0.055, 0.062], [0.295, 0.09, 0.06, 0.066], [0.36, -0.05, 0.085, 0.07], [0.282, -0.195, 0.125, 0.066], [0.362, -0.32, 0.1, 0.052], [0.288, -0.425, 0.11, 0.032], [0.335, -0.49, 0.08, 0.006]], { strands: 5, shade: 0.42, twist: 1.9, n: 32 }),
  // The other side of the parting
  lock([[-0.085, 0.694, 0.12, 0.032], [-0.15, 0.645, 0.185, 0.05], [-0.222, 0.525, 0.192, 0.056], [-0.27, 0.37, 0.145, 0.054], [-0.284, 0.21, 0.115, 0.056], [-0.254, 0.06, 0.145, 0.062], [-0.322, -0.065, 0.175, 0.064], [-0.232, -0.195, 0.212, 0.058], [-0.304, -0.305, 0.192, 0.044], [-0.232, -0.39, 0.2, 0.026], [-0.272, -0.44, 0.175, 0.006]], { strands: 5, shade: 0.7, twist: 1.6, n: 32 }),
  lock([[-0.1, 0.704, 0.04, 0.034], [-0.2, 0.638, 0.1, 0.052], [-0.282, 0.48, 0.08, 0.058], [-0.312, 0.3, 0.045, 0.06], [-0.295, 0.13, 0.05, 0.064], [-0.358, -0.01, 0.075, 0.068], [-0.282, -0.15, 0.112, 0.063], [-0.356, -0.265, 0.088, 0.05], [-0.285, -0.365, 0.1, 0.03], [-0.328, -0.425, 0.072, 0.006]], { strands: 5, shade: 0.35, twist: 2, n: 30 }),
  // Thin pieces that frame the face
  lock([[0.12, 0.575, 0.292, 0.012], [0.216, 0.43, 0.262, 0.018], [0.25, 0.28, 0.208, 0.021], [0.236, 0.12, 0.196, 0.023], [0.196, -0.02, 0.228, 0.023], [0.25, -0.145, 0.262, 0.02], [0.176, -0.26, 0.268, 0.004]], { strands: 3, shade: 1, twist: 2.4 }),
  lock([[-0.16, 0.595, 0.245, 0.011], [-0.238, 0.43, 0.21, 0.017], [-0.254, 0.27, 0.178, 0.02], [-0.238, 0.11, 0.182, 0.022], [-0.2, -0.03, 0.22, 0.021], [-0.25, -0.145, 0.25, 0.017], [-0.184, -0.235, 0.252, 0.004]], { strands: 3, shade: 0.95, twist: 2.4 }),
  // Outer curls
  lock([[0.262, 0.5, 0.0, 0.034], [0.328, 0.32, -0.04, 0.052], [0.345, 0.12, -0.03, 0.06], [0.392, -0.04, 0.0, 0.062], [0.326, -0.18, 0.03, 0.054], [0.396, -0.295, 0.0, 0.038], [0.335, -0.395, 0.0, 0.006]], { strands: 4, shade: 0.15, twist: 2.4 }),
  lock([[-0.262, 0.5, 0.0, 0.034], [-0.328, 0.32, -0.04, 0.05], [-0.344, 0.13, -0.03, 0.058], [-0.39, -0.02, -0.005, 0.06], [-0.324, -0.16, 0.02, 0.051], [-0.39, -0.27, -0.01, 0.035], [-0.33, -0.365, -0.01, 0.006]], { strands: 4, shade: 0.12, twist: 2.4 }),
];
// The back, in loose waves
for (let i = 0; i < 8; i++) {
  const u = (i - 3.5) / 3.5;
  const w = (y) => sin(y * 13 + i * 1.9) * 0.042;
  locks.push(
    lock([[u * 0.08 - 0.03, 0.692, -0.1, 0.04], [u * 0.2, 0.585, -0.235 + abs(u) * 0.07, 0.056], [u * 0.275, 0.39, -0.288 + abs(u) * 0.13, 0.066], [u * 0.29, 0.16, -0.27 + abs(u) * 0.11, 0.07], [u * 0.3 + w(-0.04), -0.04, -0.245 + abs(u) * 0.08, 0.072], [u * 0.31 + w(-0.2), -0.21, -0.23 + abs(u) * 0.06, 0.066], [u * 0.29 + w(-0.36), -0.36, -0.218 + abs(u) * 0.05, 0.048], [u * 0.29, -0.48, -0.21 + abs(u) * 0.05, 0.01]], { strands: 4, shade: 0.1 + (i % 3) * 0.13 }),
  );
}
const cap = egg(0, 0.392, -0.03, 0.3, 0.322, 0.3);
const opening = egg(-0.02, 0.2, 0.4, 0.262, 0.485, 0.37);
const hairAt = (x, y, z) => {
  // Fine grooves from crown to ear on the cap
  const groove = sin(Math.atan2(x + 0.085, z + 0.05 + max(0, 0.7 - y) * 0.2) * 26) * 0.0035 * step(z, 0.2, 0.08);
  let d = carve(cap(x, y, z) + groove, opening(x, y, z), 0.03);
  d = max(d, 0.02 - y * 0.2 - 0.06);
  let tone = 0.25;
  let near = d;
  for (const l of locks) {
    const e = distLock(l, x, y, z);
    if (e < near) {
      near = e;
      tone = l.shade;
    }
    d = melt(d, e, 0.012);
  }
  return [d, tone];
};
const hair = (x, y, z) => hairAt(x, y, z)[0];

// ------------------------------------------------------------ the body

const trunk = join(
  0.11,
  egg(0, 1.315, -0.005, 0.172, 0.135, 0.118),
  egg(-0.068, 1.275, 0.055, 0.082, 0.078, 0.078),
  egg(0.068, 1.275, 0.055, 0.082, 0.078, 0.078),
  egg(0, 1.1, 0, 0.136, 0.15, 0.1),
  egg(0, 0.93, -0.005, 0.178, 0.12, 0.132),
  bone(-0.17, 1.395, -0.01, 0.17, 1.395, -0.01, 0.062, 0.062),
);
const shirt = (x, y, z) => carve(max(trunk(x, y, z) - 0.004, 0.93 - y), hypot(x * 0.78, y - 1.53, z - 0.085) - 0.118, 0.012);
const chest = (x, y, z) => melt(trunk(x, y, z), bone(0, 1.36, -0.015, 0, 1.56, -0.02, 0.1, 0.09)(x, y, z), 0.07) + 0.002;

/** Half the width of the open front of the cardigan at a height */
const open = (y) => mix(0.088, 0.05, step(y, 0.8, 1.2)) + step(y, 1.3, 1.47) * 0.045;
const cardigan = (x, y, z) => {
  const flare = step(y, 1.15, 0.78) * 0.028;
  const fold = sin(Math.atan2(x, z) * 9 + y * 5) * 0.0045 * step(y, 1.2, 0.85);
  const d = trunk(x, y, z) - 0.034 - flare - fold;
  let shell = abs(d) - 0.013;
  const gap = z > -0.02 ? open(y) - abs(x - 0.004) : -1;
  shell = max(shell, gap, 0.775 - y, y - 1.475 - abs(x) * 0.12);
  // Edge bands and a ribbed hem stand a little proud
  return shell;
};

const trousers = join(
  0.05,
  (x, y, z) => trunk(x, y, z) - 0.013,
  egg(0, 0.9, -0.004, 0.184, 0.1, 0.14),
  bone(-0.098, 0.84, -0.005, -0.1, 0.6, 0.002, 0.1, 0.07),
  bone(0.098, 0.84, -0.005, 0.1, 0.6, 0.002, 0.1, 0.07),
);
/** One leg, with its pivot at the hip */
const leg = (x, y, z) => {
  const crease = sin(y * 34 + z * 20) * 0.0035 * (step(y, -0.2, -0.36) * step(y, -0.56, -0.42) + step(y, -0.64, -0.74));
  return max(join(0.04, bone(0, -0.02, -0.005, 0, -0.39, 0.003, 0.104, 0.084), bone(0, -0.38, 0.003, 0, -0.75, -0.008, 0.084, 0.1))(x, y, z) + crease, -0.79 - y);
};
const hips = (x, y, z) => max(trousers(x, y, z), 0.7 - y, y - 0.965);
const shoe = (x, y, z) => max(join(0.04, egg(0, -0.822, 0.075, 0.062, 0.048, 0.1), egg(0, -0.8, -0.03, 0.056, 0.06, 0.068))(x, y, z), -0.842 - y);
const sole = (x, y, z) => max(egg(0, -0.848, 0.035, 0.07, 0.03, 0.155)(x, y, z), -0.862 - y, y + 0.83);

/** Upper sleeve from the shoulder, and lower sleeve with the hand from the elbow */
const sleeveUp = (x, y, z) => join(0.05, ball(0, -0.01, 0, 0.083), bone(0, -0.02, 0, 0, -0.27, 0, 0.08, 0.07))(x, y, z) + sin(y * 46) * 0.003 * step(y, -0.17, -0.25);
const sleeveLow = (x, y, z) => max(bone(0, 0, 0, 0, -0.235, 0.004, 0.071, 0.058)(x, y, z) + sin(y * 50) * 0.003 * step(y, -0.06, 0), -0.252 - y);
const hand = join(
  0.018,
  egg(0, -0.305, 0.006, 0.03, 0.05, 0.04),
  bone(0, -0.22, 0.004, 0, -0.275, 0.004, 0.032, 0.029),
  bone(-0.004, -0.335, 0.034, -0.012, -0.395, 0.03, 0.0125, 0.0095),
  bone(-0.004, -0.345, 0.013, -0.014, -0.415, 0.012, 0.013, 0.01),
  bone(-0.004, -0.343, -0.008, -0.014, -0.408, -0.007, 0.0125, 0.0095),
  bone(-0.004, -0.334, -0.026, -0.012, -0.385, -0.023, 0.011, 0.0085),
  bone(0.002, -0.285, 0.04, -0.004, -0.335, 0.062, 0.014, 0.0105),
);

// ------------------------------------------------------------ colours, 0 to 255

const rgb = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const paintHair = (x, y, z) => {
  const tone = hairAt(x, y, z)[1];
  const fine = 0.5 + 0.5 * sin(Math.atan2(x, z) * 60 + y * 14);
  const root = rgb(0x1f1512);
  const mid = rgb(0x3b2a24);
  const tip = rgb(0x66503f);
  const length = step(y, 0.62, -0.35);
  return blend(blend(root, mid, 0.25 + tone * 0.55 + fine * 0.12), tip, length * (0.28 + tone * 0.34) + fine * 0.05);
};
const flat = (hex) => () => rgb(hex);
const paintKnit = (x, y, z) => (y < 0.832 || (y > 0.8 && z > 0 && abs(abs(x - 0.004) - open(y)) < 0.026) ? [196, 186, 186] : [255, 255, 255]);

// ------------------------------------------------------------ surface

/** Surface nets: one vertex in every cell the surface passes through */
function surface(f, [x0, y0, z0, x1, y1, z1], h) {
  const nx = Math.ceil((x1 - x0) / h) + 1;
  const ny = Math.ceil((y1 - y0) / h) + 1;
  const nz = Math.ceil((z1 - z0) / h) + 1;
  const v = new Float32Array(nx * ny * nz);
  // Look at blocks first: one that lies far from the surface needs no closer look
  const B = 4;
  for (let k = 0; k < nz; k += B)
    for (let j = 0; j < ny; j += B)
      for (let i = 0; i < nx; i += B) {
        const middle = f(x0 + (i + B / 2) * h, y0 + (j + B / 2) * h, z0 + (k + B / 2) * h);
        const far = abs(middle) > B * h * 1.9;
        for (let c = k; c < min(k + B, nz); c++)
          for (let b = j; b < min(j + B, ny); b++)
            for (let a = i; a < min(i + B, nx); a++) v[a + nx * (b + ny * c)] = far ? middle : f(x0 + a * h, y0 + b * h, z0 + c * h);
      }
  const id = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [];
  const idx = [];
  const at = (i, j, k) => i + nx * (j + ny * k);
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const c = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => v[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]);
        let n = 0;
        const s = [0, 0, 0];
        for (const [a, b] of edges) {
          if (c[a] < 0 === c[b] < 0) continue;
          const t = c[a] / (c[a] - c[b]);
          for (let q = 0; q < 3; q++) s[q] += mix((a >> q) & 1, (b >> q) & 1, t);
          n++;
        }
        if (!n) continue;
        id[at(i, j, k)] = pos.length / 3;
        pos.push(x0 + (i + s[0] / n) * h, y0 + (j + s[1] / n) * h, z0 + (k + s[2] / n) * h);
      }
  const quad = (a, b, c, d, turn) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (turn) idx.push(a, b, c, a, c, d);
    else idx.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const c = v[at(i, j, k)] < 0;
        if (c !== v[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], c);
        if (c !== v[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], c);
        if (c !== v[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], c);
      }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}

const slope = (f, x, y, z, e = 0.0015) => {
  const n = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)];
  const l = hypot(...n) || 1;
  return n.map((v) => v / l);
};

/** Draws one part: extract, pull on to the exact surface, simplify, then shade and colour. */
function sculpt(name, f, box, h, keep, paint, around = f, depth = 0.1) {
  const { pos, idx } = surface(f, box, h);
  for (let i = 0; i < pos.length; i += 3)
    for (let r = 0; r < 2; r++) {
      const p = [pos[i], pos[i + 1], pos[i + 2]];
      const d = clamp(f(...p), -h, h);
      const n = slope(f, ...p);
      for (let q = 0; q < 3; q++) pos[i + q] -= n[q] * d * 0.7;
    }
  const [small] = MeshoptSimplifier.simplify(idx, pos, 3, Math.floor((idx.length / 3) * keep) * 3, 0.06, []);
  const [remap, count] = MeshoptEncoder.reorderMesh(small, true, true);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < remap.length; i++) if (remap[i] !== 0xffffffff) out.set(pos.subarray(i * 3, i * 3 + 3), remap[i] * 3);
  const tone = new Uint8Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = [out[i * 3], out[i * 3 + 1], out[i * 3 + 2]];
    const n = slope(f, ...p);
    let shut = 0;
    for (let s = 1; s <= 5; s++) {
      const reach = (depth * s) / 5;
      shut += max(0, reach - around(p[0] + n[0] * reach, p[1] + n[1] * reach, p[2] + n[2] * reach)) / reach / s;
    }
    const light = clamp(1 - shut * 0.36, 0.3, 1);
    const c = paint(...p);
    // Shadows on warm things stay warm
    tone.set([c[0] * mix(light, 1, 0.12), c[1] * light, c[2] * light].map((v) => min(255, Math.round(v / 4) * 4)), i * 3);
  }
  console.log(name.padEnd(10), "vertices", String(count).padStart(6), "triangles", String(small.length / 3).padStart(6));
  return { name, pos: out, idx: small, tone };
}

const all = (x, y, z) => min(skinHead(x, y, z), hair(x, y, z));
const torsoAll = (x, y, z) => min(chest(x, y, z), cardigan(x, y, z), shirt(x, y, z), hips(x, y, z));

const parts = [
  sculpt("face", skinHead, [-0.36, -0.2, -0.36, 0.36, 0.74, 0.36], 0.0125, 0.3, flat(0xffffff), all, 0.12),
  sculpt("hair", hair, [-0.48, -0.56, -0.4, 0.48, 0.78, 0.36], 0.0098, 0.16, paintHair, hair, 0.07),
  sculpt("neck", (x, y, z) => max(chest(x, y, z), 1.2 - y), [-0.3, 1.17, -0.2, 0.3, 1.62, 0.22], 0.014, 0.3, flat(0xffffff), torsoAll, 0.1),
  sculpt("shirt", shirt, [-0.3, 0.84, -0.2, 0.3, 1.5, 0.22], 0.0095, 0.16, flat(0xfbf5ec), torsoAll, 0.1),
  sculpt("cardigan", cardigan, [-0.36, 0.74, -0.28, 0.36, 1.53, 0.28], 0.0115, 0.2, paintKnit, torsoAll, 0.09),
  sculpt("hips", hips, [-0.3, 0.66, -0.22, 0.3, 1.03, 0.22], 0.015, 0.4, flat(0xffffff), torsoAll, 0.1),
  sculpt("leg", leg, [-0.16, -0.84, -0.16, 0.16, 0.14, 0.16], 0.015, 0.4, flat(0xffffff), leg, 0.08),
  sculpt("shoe", shoe, [-0.1, -0.88, -0.14, 0.1, -0.7, 0.22], 0.011, 0.5, flat(0xffffff), shoe, 0.05),
  sculpt("sole", sole, [-0.1, -0.9, -0.15, 0.1, -0.8, 0.23], 0.011, 0.4, flat(0xffffff), sole, 0.05),
  sculpt("sleeveUp", sleeveUp, [-0.13, -0.38, -0.13, 0.13, 0.11, 0.13], 0.014, 0.5, flat(0xffffff), sleeveUp, 0.06),
  sculpt("sleeveLow", sleeveLow, [-0.11, -0.29, -0.11, 0.11, 0.1, 0.11], 0.014, 0.5, (x, y) => (y < -0.205 ? [190, 180, 180] : [255, 255, 255]), sleeveLow, 0.06),
  sculpt("hand", (x, y, z) => max(hand(x, y, z), y + 0.235), [-0.07, -0.45, -0.07, 0.07, -0.2, 0.1], 0.0065, 0.45, flat(0xffffff), hand, 0.03),
];

// ------------------------------------------------------------ lines that lie on the clothes

/** Walks a point in from outside until it lies just above the surface */
const lay = (f, [x, y, z], gap) => {
  for (let i = 0; i < 40; i++) {
    const d = f(x, y, z) - gap;
    const n = slope(f, x, y, z);
    [x, y, z] = [x - n[0] * d * 0.8, y - n[1] * d * 0.8, z - n[2] * d * 0.8];
  }
  return [x, y, z].map((v) => Math.round(v * 1e4) / 1e4);
};
const dressed = (x, y, z) => min(trunk(x, y, z) - 0.048 - step(y, 1.15, 0.78) * 0.028, chest(x, y, z));
const strap = [];
for (let i = 0; i < 26; i++) {
  const a = (i / 26) * PI * 2;
  strap.push(lay(dressed, [sin(a) * 0.5 * 0.9 + cos(a) * 0.02, 1.14 + sin(a) * 0.36, cos(a) * 0.5], 0.006));
}
const lines = {
  strap,
  necklace: [-1, -0.8, -0.55, -0.28, 0, 0.28, 0.55, 0.8, 1].map((u) => lay(chest, [u * 0.1, 1.5 - (1 - u * u) * 0.1, 0.3], 0.004)),
  buttons: [0.84, 0.965, 1.09, 1.215, 1.34].map((y) => {
    const x = open(y) + 0.034;
    let z = 0.4;
    while (cardigan(x, y, z) > 0.001) z -= 0.001;
    return [x, y, z].map((v) => Math.round(v * 1e4) / 1e4);
  }),
};

// ------------------------------------------------------------ file: a small header, then positions, colours and triangles as differences

const SCALE = 5000;
const head = { scale: SCALE, lines, parts: parts.map((p) => ({ name: p.name, v: p.pos.length / 3, i: p.idx.length })) };
const chunks = [];
for (const p of parts) {
  const n = p.pos.length / 3;
  const pos = new Int16Array(n * 3);
  const tone = new Uint8Array(n * 3);
  for (let q = 0; q < 3; q++) {
    let last = 0;
    let shade = 0;
    for (let i = 0; i < n; i++) {
      const v = Math.round(p.pos[i * 3 + q] * SCALE);
      pos[q * n + i] = v - last;
      last = v;
      const c = p.tone[i * 3 + q];
      tone[q * n + i] = c - shade;
      shade = c;
    }
  }
  // Corners count back from the newest vertex: 0 is a new one, small numbers are neighbours
  const idx = new Uint16Array(p.idx.length);
  let next = 0;
  for (let i = 0; i < p.idx.length; i++) {
    idx[i] = next - p.idx[i];
    if (p.idx[i] === next) next++;
  }
  // Low and high bytes apart: they compress far better
  const split = (a) => {
    const b = new Uint8Array(a.buffer);
    const o = new Uint8Array(b.length);
    for (let i = 0; i < a.length; i++) {
      o[i] = b[i * 2];
      o[a.length + i] = b[i * 2 + 1];
    }
    return o;
  };
  chunks.push(split(pos), tone, split(idx));
}
const json = Buffer.from(JSON.stringify(head));
const size = Buffer.alloc(4);
size.writeUInt32LE(json.length);
const file = gzipSync(Buffer.concat([size, json, ...chunks]), { level: 9 });
mkdirSync("public/models", { recursive: true });
writeFileSync("public/models/marina.bin", file);
console.log("public/models/marina.bin", Math.round(file.length / 1024), "KB");
