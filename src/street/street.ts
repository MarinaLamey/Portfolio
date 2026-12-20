import * as T from "three";
import { C, type Kit } from "./kit";

/** What a place moves, called on every frame. */
export type Move = (time: number, state: Moment) => void;
export type Moment = {
  night: number;
  /** Which stop is in view, with the way to the next one as a fraction */
  at: number;
  /** Floor of the cutaway building being read, 0 at the top */
  floor: number;
};

/** A group whose contents move, so they are never merged. */
export const live = (parent: T.Object3D) => {
  const g = new T.Group();
  g.userData.live = true;
  parent.add(g);
  return g;
};
export const placeAt = (scene: T.Scene, x: number) => {
  const g = new T.Group();
  g.position.x = x;
  scene.add(g);
  return g;
};

/** Where the walk ends */
export const LEDGE = { x: 122, y: 2.9, z: 26 };

/** Road, pavement, horizon, neighbours and everything that makes the street lived in. */
export function street(k: Kit, scene: T.Scene): Move {
  const sand = k.mesh(scene, new T.PlaneGeometry(460, 260), 0xd9a077, 50, -0.02, -60);
  sand.rotation.x = -Math.PI / 2;
  k.box(scene, 260, 0.04, 7.5, k.paint(C.road, "asphalt"), 50, 0, 10.6);
  k.box(scene, 260, 0.2, 4.4, k.paint(C.walk, "paver"), 50, 0, 4.7);
  k.box(scene, 260, 0.2, 60, k.paint(C.walk, "paver"), 50, 0, 44.4);
  // Kerbs painted black and white, the Egyptian way
  for (let i = -52; i < 118; i++)
    for (const z of [6.96, 14.28]) k.box(scene, 1.5, 0.25, 0.3, i % 2 ? C.white : 0x3b3340, i * 1.5 + 0.75, 0, z);
  for (let i = -18; i < 42; i++) k.box(scene, 1.6, 0.02, 0.14, C.cream, i * 4, 0.035, 10.6);
  for (const x of [11.5, 45.6, 68.4]) for (let i = 0; i < 6; i++) k.box(scene, 0.55, 0.02, 6.4, C.white, x - 2.3 + i * 0.95, 0.035, 10.6);
  for (const [x, z] of [[6, 9], [33, 12], [62, 9.2], [90, 12]]) {
    k.tube(scene, 0.45, 0.03, 0x4a3c44, x, 0.03, z, 20);
    k.mesh(scene, new T.TorusGeometry(0.32, 0.02, 6, 20), 0x75636b, x, 0.065, z).rotation.x = Math.PI / 2;
  }

  horizon(k, scene);
  neighbours(k, scene);

  for (const [x, z, h, b] of [
    [-7.2, 5, 6.8, 0.8],
    [8.4, 5, 5.8, -0.5],
    [28.2, 5, 6.6, 0.6],
    [45.4, 5, 7.2, -0.6],
    [69.2, 5, 6.6, 0.6],
    [83, 5, 7, -0.7],
    [104.8, 5, 6.6, 0.5],
    [131, 5, 7, -0.6],
  ])
    k.palm(scene, x, z, h, b);
  for (const x of [-12.5, 6.4, 30.2, 47.4, 66.9, 85.2, 106.6, 134]) k.streetLamp(scene, x);

  // Lights strung over the pavement, as on a feast night
  const poles: [number, number][] = [[-12.5, 6.4], [30.2, 47.4], [66.9, 85.2], [106.6, 134]];
  for (const [a, b] of poles) k.bulbs(scene, [a, 4.75, 6.35], [b, 4.75, 6.35], Math.round((b - a) / 1.15), 0.75);

  cafe(k, scene, -15.5);
  cart(k, scene, 48.6, 5.5);
  bench(k, scene, 30.6, 4.4);
  bench(k, scene, 87, 4.4);
  for (const [x, z] of [[-4.6, 3.6], [9.9, 3.4], [26.4, 3.6], [43.9, 3.8], [49, 3.5], [66.2, 3.7], [72.9, 3.4], [103.2, 3.8]]) k.plant(scene, x, 0.2, z, 0.9);

  // The ledge where the walk ends, and who waits there
  k.box(scene, 13, 2.5, 1.8, k.paint(C.terracotta, "brick"), LEDGE.x + 1, 0, LEDGE.z - 0.2);
  k.box(scene, 13.4, 0.16, 2.1, C.cream, LEDGE.x + 1, LEDGE.y - 0.42, LEDGE.z - 0.2);
  k.box(scene, 13.6, 0.26, 2.3, k.paint(C.cream, "stone"), LEDGE.x + 1, LEDGE.y - 0.26, LEDGE.z - 0.2);
  k.plant(scene, LEDGE.x + 5, LEDGE.y, LEDGE.z - 0.2, 1);
  k.fanous(scene, LEDGE.x - 2, LEDGE.y + 0.28, LEDGE.z + 0.2, 1.5);
  const friend = cat(k, scene);
  friend.root.position.set(LEDGE.x + 2.2, LEDGE.y, LEDGE.z);
  friend.root.rotation.y = -2.6;

  const bus = microbus(k, live(scene), "Cairo");
  bus.position.z = 12.4;
  return (time) => {
    bus.position.x = ((time * 3.4 + 24) % 190) - 44;
    friend.wag(time + 1);
  };
}

/** Pyramids, the old town and the Cairo Tower, as flat shapes that turn from rose to plum. */
function horizon(k: Kit, scene: T.Scene) {
  const far = k.glow(0x2a1c3a, 0xd68a6b, 0);
  for (const [x, z, s] of [
    [-18, -84, 20],
    [8, -96, 27],
    [-42, -92, 14],
    [96, -104, 24],
    [122, -110, 33],
  ])
    k.mesh(scene, new T.ConeGeometry(s * 0.95, s, 4), far, x, s / 2 - 0.5, z, false).rotation.y = Math.PI / 4;

  const near = k.glow(0x1f1530, 0xc27860, 0);
  const lit = k.glow(0xd99a52, 0xc27860, 0.35);
  for (let i = 0; i < 52; i++) {
    const h = 4 + k.rand() * 8;
    const w = 3 + k.rand() * 4;
    const x = -50 + i * 4.4;
    const z = -34 - k.rand() * 14;
    k.box(scene, w, h, 4, near, x, 0, z, false);
    k.box(scene, w * 0.4, 0.8, 1, near, x - w * 0.2, h, z, false);
    for (let n = 0; n < 4; n++)
      if (k.rand() > 0.35) k.box(scene, 0.34, 0.5, 0.1, lit, x + (k.rand() - 0.5) * (w - 1), 1.5 + k.rand() * (h - 2.6), z + 2.05, false);
  }
  const flat = (g: T.BufferGeometry, x: number, y: number, z: number) => k.mesh(scene, g, near, x, y, z, false);
  for (const [x, z] of [
    [-9, -30],
    [28, -32],
    [78, -34],
    [112, -31],
  ]) {
    flat(new T.CylinderGeometry(1, 1.3, 10, 8), x, 5, z);
    flat(new T.CylinderGeometry(1.5, 1.1, 0.8, 8), x, 10.2, z);
    flat(new T.CylinderGeometry(0.75, 0.9, 5, 8), x, 13, z);
    flat(new T.CylinderGeometry(1.15, 0.8, 0.6, 8), x, 15.6, z);
    flat(new T.CylinderGeometry(0.42, 0.5, 2.6, 8), x, 17, z);
    flat(new T.SphereGeometry(0.72, 12, 10), x, 18.8, z).scale.y = 1.35;
    flat(new T.CylinderGeometry(0.05, 0.05, 1.6, 6), x, 20.4, z);
    flat(new T.TorusGeometry(0.28, 0.06, 6, 12, 4.6), x, 21.4, z).rotation.z = -0.7;
    flat(new T.SphereGeometry(4, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), x + 7, 9.4, z).scale.y = 1.15;
    flat(new T.CylinderGeometry(4.1, 4.1, 1.2, 22), x + 7, 8.9, z);
    k.box(scene, 11, 8.4, 8, near, x + 7, 0, z, false);
  }
  // The Cairo Tower
  flat(new T.CylinderGeometry(0.9, 1.7, 24, 12), 62, 12, -46);
  flat(new T.CylinderGeometry(2, 1, 2.2, 12), 62, 25, -46);
  flat(new T.CylinderGeometry(1.3, 2, 0.8, 12), 62, 26.5, -46);
  flat(new T.CylinderGeometry(0.12, 0.4, 7, 8), 62, 30, -46);
}

type Style = {
  x: number;
  w: number;
  h: number;
  c: number;
  wall?: "plaster" | "brick" | "stone";
  look: "arches" | "old" | "flats" | "grand";
  shop?: [name: string, bg: string, fg: string, awning: number];
  tower?: boolean;
};

/** The houses between the stops. No two are the same. */
function neighbours(k: Kit, scene: T.Scene) {
  const houses: Style[] = [
    { x: -10.6, w: 9, h: 9.5, c: C.terracotta, look: "old", shop: ["Books", "#2c4a5e", "#ffe7c9", C.teal] },
    { x: -20.6, w: 10, h: 6.6, c: C.cream, look: "arches", shop: ["Negm Café", "#5a2b1d", "#ffd98a", C.red] },
    { x: -31, w: 10, h: 11, c: C.rose, look: "flats" },
    { x: -42, w: 11, h: 8, c: C.sandDark, look: "old" },
    { x: 8, w: 3.9, h: 9, c: 0xe0a67c, look: "old" },
    { x: 28.2, w: 2.9, h: 7.6, c: C.cream, look: "arches" },
    { x: 46, w: 4.6, h: 9, c: C.rose, look: "flats" },
    { x: 68.6, w: 4, h: 11, c: C.cream, look: "old" },
    { x: 78.6, w: 14.5, h: 8, c: C.terracotta, look: "grand", tower: true },
    { x: 106.5, w: 8, h: 9.5, c: 0xcf9a78, look: "old" },
    { x: 116, w: 10, h: 7.6, c: C.cream, look: "arches", tower: true },
    { x: 127, w: 11, h: 11, c: C.rose, look: "flats" },
    { x: 139.5, w: 12, h: 7.6, c: C.sandDark, look: "old" },
    { x: 152, w: 11, h: 10, c: C.cream, look: "grand" },
  ];
  for (const s of houses) {
    const g = placeAt(scene, s.x);
    const front = 2.1;
    k.box(g, s.w, s.h, 7, k.paint(s.c, s.wall ?? "plaster"), 0, 0, -1.4);
    k.corners(g, 0, -1.4, s.w, 7, s.h);
    k.cornice(g, 0, s.h, -1.4, s.w, 7);
    k.roof(g, 0, s.h + 0.6, -1.4, s.w, s.tower);
    k.box(g, s.w + 0.2, 0.2, 0.3, C.cream, 0, 3.55, front + 0.05);
    k.box(g, s.w + 0.34, 0.08, 0.44, C.cream, 0, 3.75, front + 0.05);

    const cols = Math.max(1, Math.floor(s.w / (s.look === "flats" ? 2.9 : 2.5)));
    const rows = Math.floor((s.h - 3.6) / 2.7);
    const gap = s.w / cols;
    const shutter = k.pick([C.teal, 0x5d7f5b, 0x8a3b2f, 0x3f5f7d]);
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < cols; i++) {
        const x = -s.w / 2 + gap * (i + 0.5);
        const y = 4.35 + r * 2.7;
        if (s.look === "old" && cols > 1 && i === (r % 2 ? cols - 1 : 0)) k.mashrabiya(g, x, y - 0.1, front, 1.55, 1.75);
        else if (s.look === "old") k.win(g, x, y, front, 0.95, 1.35, { shutters: shutter, flowers: r === 0, cooler: k.rand() > 0.78 });
        else if (s.look === "arches") k.win(g, x, y, front, 1, 1.05, { arch: true, flowers: i % 2 === 0 });
        else if (s.look === "grand") k.win(g, x, y, front, 1.05, 1.5, { shutters: shutter, balcony: i % 2 ? "stone" : undefined, laundry: i === 3 });
        else k.win(g, x, y, front, 1.2, 1.4, { balcony: (i + r) % 2 ? undefined : "iron", laundry: (i + r) % 4 === 0, cooler: (i + r) % 2 === 1 });
      }

    if (s.shop) {
      const [name, bg, fg, awning] = s.shop;
      shopFront(k, g, front, s.w - 1.4, name, bg, fg, awning);
    } else if (s.w > 7) {
      k.door(g, -s.w * 0.2, front, 1.4, 2, shutter);
      k.win(g, s.w * 0.2, 1.3, front, 1.1, 1.3, { shutters: shutter });
      for (const x of [-s.w * 0.2 - 1.4, -s.w * 0.2 + 1.4]) k.fanous(g, x, 2.5, front + 0.3, 1.1);
    } else k.door(g, 0, front, 1.3, 1.9, shutter);
  }
}

function shopFront(k: Kit, g: T.Object3D, z: number, w: number, name: string, bg: string, fg: string, awning: number) {
  const wood = k.paint(C.woodDark, "wood");
  k.box(g, w, 3.1, 0.14, wood, 0, 0.2, z + 0.02);
  for (const s of [-1, 1]) {
    const x = s * w * 0.28;
    k.box(g, w * 0.36, 1.7, 0.08, k.glow(0xffd08a, 0x8b7f86, 0.12), x, 0.95, z + 0.1, false);
    for (const t of [-0.5, 0, 0.5]) k.box(g, 0.07, 1.7, 0.08, wood, x + t * w * 0.36, 0.95, z + 0.16);
    k.box(g, w * 0.38, 0.55, 0.12, k.paint(C.wood, "wood"), x, 0.35, z + 0.1);
    for (let i = 0; i < 5; i++) k.box(g, 0.22, 0.2 + k.rand() * 0.3, 0.12, k.pick([C.red, C.gold, C.teal, C.cream]), x - w * 0.14 + i * w * 0.07, 0.96, z + 0.18);
  }
  k.box(g, w * 0.16, 2.3, 0.1, k.paint(awning, "wood"), 0, 0.2, z + 0.14);
  k.box(g, w * 0.11, 1.1, 0.06, k.glow(0xffd9a0, 0x93888e, 0.12), 0, 1.2, z + 0.2, false);
  stripes(k, g, 0, 2.95, z + 0.1, w + 0.3, 1.3, awning);
  k.box(g, Math.min(w, 5) + 0.3, 0.95, 0.16, wood, 0, 3.02, z + 0.2);
  const s = k.sign(name, Math.min(w, 5), 0.78, bg, fg);
  s.position.set(0, 3.49, z + 0.3);
  g.add(s);
  for (const x of [-w / 2, w / 2]) k.fanous(g, x, 2.35, z + 0.9, 1.1);
}

/** A striped awning with a scalloped edge. */
export function stripes(k: Kit, g: T.Object3D, x: number, y: number, z: number, w: number, d: number, c: number) {
  const n = Math.round(w / 0.52);
  const each = w / n;
  for (let i = 0; i < n; i++) {
    const paint = i % 2 ? C.white : c;
    const px = x - w / 2 + each * (i + 0.5);
    k.box(g, each, 0.06, d, paint, px, y - 0.2, z + d / 2).rotation.x = 0.34;
    const edge = k.mesh(g, new T.CylinderGeometry(each / 2, each / 2, 0.05, 12, 1, false, Math.PI / 2, Math.PI), paint, px, y - 0.4, z + d - 0.04);
    edge.rotation.x = -Math.PI / 2;
  }
}

function table(k: Kit, g: T.Object3D, x: number, z: number) {
  k.tube(g, 0.5, 0.06, k.paint(C.gold), x, 0.92, z, 24);
  k.tube(g, 0.05, 0.7, C.ink, x, 0.22, z, 8);
  k.tube(g, 0.3, 0.05, C.ink, x, 0.2, z, 16);
  for (const [dx, dz] of [[-0.14, 0.1], [0.18, -0.08]]) {
    k.tube(g, 0.06, 0.13, 0xa3432a, x + dx, 0.99, z + dz, 10, 0.075);
    k.tube(g, 0.12, 0.02, C.white, x + dx, 0.98, z + dz, 14);
  }
}
function chair(k: Kit, g: T.Object3D, x: number, z: number, turn: number) {
  const c = new T.Group();
  c.position.set(x, 0.2, z);
  c.rotation.y = turn;
  g.add(c);
  const wood = k.paint(C.wood, "wood");
  k.box(c, 0.48, 0.07, 0.48, k.paint(0xc99a5b, "lattice"), 0, 0.44, 0);
  for (const a of [-0.2, 0.2]) {
    k.box(c, 0.05, 0.44, 0.05, wood, a, 0, 0.2);
    k.box(c, 0.05, 1, 0.05, wood, a, 0, -0.2);
  }
  for (const y of [0.66, 0.82, 0.94]) k.box(c, 0.44, 0.06, 0.04, wood, 0, y, -0.2);
}

/** Ahwa: coffee, small tables and time. */
function cafe(k: Kit, scene: T.Scene, x: number) {
  const g = placeAt(scene, x);
  for (const [tx, tz] of [[-6.6, 4.1], [-4.2, 4.8], [-1.9, 4]]) {
    table(k, g, tx, tz);
    chair(k, g, tx - 0.95, tz, Math.PI / 2);
    chair(k, g, tx + 0.95, tz, -Math.PI / 2);
  }
}

/** The fruit cart on the corner. */
function cart(k: Kit, scene: T.Scene, x: number, z: number) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  scene.add(g);
  const wood = k.paint(C.wood, "wood");
  k.box(g, 2.3, 0.5, 1.15, k.paint(C.teal, "wood"), 0, 0.85, 0);
  k.box(g, 2.45, 0.08, 1.3, wood, 0, 1.35, 0);
  for (const a of [-1.05, 1.05]) for (const b of [-0.5, 0.5]) k.box(g, 0.06, 1.35, 0.06, wood, a, 1.35, b);
  stripes(k, g, 0, 2.95, -0.7, 2.7, 1.4, C.gold);
  for (const a of [-0.75, 0.75]) {
    const wheel = k.mesh(g, new T.TorusGeometry(0.36, 0.05, 8, 20), C.ink, a, 0.56, 0.64);
    wheel.castShadow = true;
    for (let i = 0; i < 4; i++) k.box(g, 0.035, 0.7, 0.035, wood, a, 0.21, 0.64).rotation.z = (i * Math.PI) / 4;
  }
  const fruit = [0xe8862e, 0xd8362f, 0xf0c53e, 0x7fa83e];
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 3 - (r === 2 ? 1 : 0); i++)
        k.ball(g, 0.125, fruit[c], -0.84 + c * 0.56 + (i - 1) * 0.17, 1.52 + (r === 2 ? 0.14 : 0), -0.3 + r * 0.24);
  k.fanous(g, 0, 2.45, 0.5, 1);
}

function bench(k: Kit, scene: T.Scene, x: number, z: number) {
  const g = new T.Group();
  g.position.set(x, 0.2, z);
  scene.add(g);
  const wood = k.paint(C.wood, "wood");
  for (let i = 0; i < 4; i++) k.box(g, 2, 0.06, 0.12, wood, 0, 0.46, -0.2 + i * 0.15);
  for (let i = 0; i < 3; i++) k.box(g, 2, 0.12, 0.05, wood, 0, 0.62 + i * 0.17, -0.32);
  for (const s of [-0.82, 0.82]) {
    k.box(g, 0.08, 0.46, 0.5, C.ink, s, 0, 0);
    k.box(g, 0.07, 1.06, 0.07, C.ink, s, 0, -0.34);
  }
}

/** A microbus, as on every street in Cairo. */
export function microbus(k: Kit, parent: T.Object3D, name: string) {
  const bus = new T.Group();
  parent.add(bus);
  const glass = k.glow(0xffd58f, 0x7d98a3, 0.3);
  k.soft(bus, 4.8, 1.25, 2, 0.26, C.white, 0, 0.42, 0, false);
  k.soft(bus, 4.25, 1.2, 1.9, 0.3, C.white, -0.2, 1.3, 0, false);
  k.box(bus, 4.84, 0.26, 2.03, C.teal, 0, 0.86, 0, false);
  k.box(bus, 4.82, 0.07, 2.02, C.gold, 0, 1.15, 0, false);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.soft(bus, 0.86, 0.66, 0.06, 0.025, glass, -1.72 + i * 1, 1.56, s * 0.95, false);
  const shield = k.soft(bus, 0.06, 0.74, 1.62, 0.025, glass, 1.92, 1.5, 0, false);
  shield.rotation.z = 0.12;
  k.soft(bus, 0.06, 0.6, 1.5, 0.025, glass, -2.32, 1.58, 0, false);
  for (const z of [-0.68, 0.68]) {
    k.mesh(bus, new T.CylinderGeometry(0.16, 0.16, 0.08, 16), k.glow(0xfff2c8, 0xe6dccb, 0.1), 2.4, 0.86, z, false).rotation.z = Math.PI / 2;
    k.box(bus, 0.06, 0.16, 0.22, k.glow(0xff5a4a, 0xa8303a, 0.1), -2.41, 0.78, z, false);
  }
  k.soft(bus, 0.16, 0.2, 2.06, 0.07, C.slate, 2.4, 0.42, 0, false);
  k.soft(bus, 0.16, 0.2, 2.06, 0.07, C.slate, -2.4, 0.42, 0, false);
  for (let i = 0; i < 4; i++) k.box(bus, 0.04, 0.04, 0.9, C.slate, 2.42, 0.64 + i * 0.07, 0, false);
  for (const x of [-1.45, 1.45])
    for (const z of [-0.92, 0.92]) {
      k.mesh(bus, new T.CylinderGeometry(0.44, 0.44, 0.26, 22), C.ink, x, 0.44, z, false).rotation.x = Math.PI / 2;
      k.mesh(bus, new T.CylinderGeometry(0.22, 0.22, 0.28, 14), C.stone, x, 0.44, z, false).rotation.x = Math.PI / 2;
    }
  // Roof rack with luggage
  for (const z of [-0.7, 0.7]) k.box(bus, 3.4, 0.05, 0.05, C.slate, -0.3, 2.62, z, false);
  for (const x of [-1.8, -0.3, 1.2]) k.box(bus, 0.05, 0.14, 1.4, C.slate, x, 2.5, 0, false);
  k.soft(bus, 1, 0.42, 0.9, 0.1, 0x9c5a35, -1.1, 2.64, 0, false);
  k.soft(bus, 0.8, 0.34, 0.8, 0.1, C.red, 0.2, 2.64, 0.05, false);
  const s = k.sign(name, 1.7, 0.34, "#f2bd58", "#2a1330");
  s.position.set(-0.1, 1.02, 1.06);
  bus.add(s);
  return bus;
}

/** The black cat of the street. There may be two. */
export function cat(k: Kit, parent: T.Object3D) {
  const root = live(parent);
  const fur = k.paint(0x2b1f2a);
  const body = k.mesh(root, new T.CapsuleGeometry(0.2, 0.42, 6, 14), fur, 0, 0.4, 0, false);
  body.rotation.z = Math.PI / 2;
  const head = k.mesh(root, new T.SphereGeometry(0.22, 18, 14), fur, 0.46, 0.62, 0, false);
  head.scale.set(0.95, 0.9, 1);
  for (const z of [-0.12, 0.12]) {
    k.mesh(root, new T.ConeGeometry(0.075, 0.17, 4), fur, 0.46, 0.84, z, false);
    k.mesh(root, new T.SphereGeometry(0.042, 10, 8), k.glow(0xffd24a, 0xe8c75a, 0), 0.65, 0.65, z * 0.75, false);
    for (const x of [-0.26, 0.28]) k.mesh(root, new T.CapsuleGeometry(0.055, 0.2, 4, 8), fur, x, 0.16, z * 0.8, false);
  }
  k.mesh(root, new T.SphereGeometry(0.025, 8, 6), 0xd98a86, 0.68, 0.59, 0, false);
  const tail = new T.Group();
  tail.position.set(-0.38, 0.46, 0);
  root.add(tail);
  const curve = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(-0.22, 0.22, 0), new T.Vector3(-0.16, 0.56, 0), new T.Vector3(-0.32, 0.8, 0)]);
  k.mesh(tail, new T.TubeGeometry(curve, 16, 0.05, 8), fur, 0, 0, 0, false);
  root.scale.setScalar(1.35);
  return {
    root,
    wag(time: number) {
      tail.rotation.z = Math.sin(time * 1.7) * 0.28;
      tail.rotation.x = Math.sin(time * 1.1) * 0.2;
      head.rotation.y = Math.sin(time * 0.5) * 0.3;
    },
  };
}
