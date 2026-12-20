import * as T from "three";
import { C, type Kit } from "./kit";
import { cat, live, microbus, placeAt, stripes, type Move } from "./street";

export { street, LEDGE, type Moment, type Move } from "./street";
export { works, floorY, liftY, LIFT } from "./works";

/** N-Negm Cartilla: a shop with its window full. */
export function shop(k: Kit, scene: T.Scene): Move {
  const g = placeAt(scene, 0);
  const wood = k.paint(C.woodDark, "wood");
  const z = 2.9;
  k.box(g, 11, 7.6, 7, k.paint(C.sand), 0, 0, -0.6);
  k.corners(g, 0, -0.6, 11, 7, 7.6);
  k.cornice(g, 0, 7.6, -0.6, 11, 7);
  k.roof(g, -1.6, 8.2, -0.8, 7.6);
  k.box(g, 11.2, 0.2, 0.3, C.cream, 0, 5.62, z + 0.05);
  for (const [i, x] of [-3.9, -1.3, 1.3, 3.9].entries()) k.win(g, x, 6, z, 0.9, 0.72, { arch: true, flowers: i % 2 === 1 });

  // The window: wooden frame, the shop itself on the glass, goods underneath
  k.box(g, 6.7, 4.1, 0.2, wood, -1.5, 0.2, z + 0.06);
  for (const x of [-4.75, 1.75]) {
    k.box(g, 0.34, 4.1, 0.34, wood, x, 0.2, z + 0.14);
    k.box(g, 0.48, 0.22, 0.46, wood, x, 0.2, z + 0.16);
    k.box(g, 0.48, 0.2, 0.46, wood, x, 4.05, z + 0.16);
  }
  const s = k.screen("/images/work/n-negm-product-desktop.jpg", 5.75);
  s.position.set(-1.5, 2.58, z + 0.2);
  g.add(s);
  k.box(g, 6.2, 0.1, 0.85, wood, -1.5, 0.68, z + 0.5);
  k.box(g, 6.2, 0.45, 0.7, k.paint(C.wood, "wood"), -1.5, 0.22, z + 0.42);
  const tints = [0xd8475e, C.gold, 0xf4a3b4, C.teal, 0x8c1f2d, 0xf0a06a];
  for (let i = 0; i < 13; i++) {
    const x = -4.3 + i * 0.47;
    if (i % 3 === 0) {
      k.tube(g, 0.07, 0.16, C.gold, x, 0.78, z + 0.6, 12);
      k.tube(g, 0.055, 0.15, tints[i % 6], x, 0.94, z + 0.6, 12, 0.035);
    } else if (i % 3 === 1) {
      k.box(g, 0.32, 0.05, 0.24, C.ink, x, 0.78, z + 0.6);
      for (const dx of [-0.08, 0, 0.08]) k.box(g, 0.06, 0.02, 0.16, tints[(i + Math.round(dx * 12) + 6) % 6], x + dx, 0.83, z + 0.6, false);
    } else {
      k.tube(g, 0.1, 0.2, tints[(i + 2) % 6], x, 0.78, z + 0.6, 14);
      k.tube(g, 0.045, 0.09, C.white, x, 0.98, z + 0.6, 10);
    }
  }

  k.door(g, 3.65, z, 1.7, 2.25, C.teal);
  for (const x of [2.35, 4.95]) k.fanous(g, x, 2.75, z + 0.42, 1.35);
  stripes(k, g, -0.05, 4.62, z + 0.12, 10.4, 1.65, C.red);
  k.box(g, 8.7, 1.12, 0.26, wood, 0, 4.56, z + 0.12);
  const name = k.sign("N-Negm Cartilla", 8.3, 0.92, "#8c1f2d", "#ffe7c9");
  name.position.set(0, 5.12, z + 0.27);
  g.add(name);
  for (const x of [-3.2, 0, 3.2]) {
    k.tube(g, 0.025, 0.5, C.ink, x, 5.74, z + 0.5, 6);
    k.mesh(g, new T.ConeGeometry(0.2, 0.2, 14), C.ink, x, 5.76, z + 0.62);
    k.halo(g, x, 5.5, z + 0.6, 1.8);
  }

  // Deliveries at the door
  const crates = [0xc98a52, 0xb57843, 0xd49a62];
  for (const [i, [x, y]] of ([[5.35, 0.2], [6.1, 0.2], [5.7, 0.8]] as [number, number][]).entries()) {
    k.box(g, 0.68, 0.58, 0.62, k.paint(crates[i], "wood"), x, y, 4);
    k.box(g, 0.7, 0.06, 0.1, C.cream, x, y + 0.26, 4.28);
  }
  k.plant(g, -5.2, 0.2, 3.9, 1.1);

  const local = cat(k, g);
  local.root.position.set(4.5, 8.22, 3);
  return (time) => local.wag(time);
}

/** NegmCinema: gold, velvet and a marquee full of bulbs. */
export function cinema(k: Kit, scene: T.Scene): Move {
  const g = placeAt(scene, 18);
  const z = 2.9;
  const gold = k.paint(C.gold);
  const neon = k.glow(0xffb35c, 0xf1d7a2, 0.1);
  k.box(g, 15, 10.5, 9, k.paint(C.wine), 0, 0, -1.6);
  k.box(g, 15.3, 0.8, 9.3, k.paint(0x4a1020, "stone"), 0, 0, -1.6);

  // Stepped crown with fins
  k.box(g, 15.7, 0.35, 9.6, gold, 0, 10.5, -1.6);
  k.box(g, 11, 1, 1.4, k.paint(C.wine), 0, 10.85, 2.1);
  k.box(g, 11.3, 0.18, 1.6, gold, 0, 11.85, 2.1);
  k.box(g, 7, 0.9, 1.2, k.paint(C.wine), 0, 12.03, 2.1);
  k.box(g, 7.3, 0.2, 1.4, gold, 0, 12.93, 2.1);
  for (let i = 0; i < 9; i++) k.box(g, 0.22, 2.6 - Math.abs(i - 4) * 0.42, 0.3, gold, -2.4 + i * 0.6, 10.85, 2.85);
  for (const a of [0, Math.PI / 4]) k.box(g, 1.15, 1.15, 0.3, k.glow(0xffdf90, 0xf2bd58, 0.1), 0, 13.2, 2.4).rotation.z = a;
  k.halo(g, 0, 13.8, 2.8, 5);

  // Ribbed pilasters with light running up them
  for (const x of [-7, -5.15, 5.15, 7]) {
    k.box(g, 0.95, 10.2, 0.5, k.paint(0x93233d), x, 0.3, z + 0.15);
    for (const d of [-0.28, 0, 0.28]) k.box(g, 0.12, 9.6, 0.14, k.paint(0xb03550), x + d, 0.8, z + 0.44);
    k.box(g, 1.2, 0.4, 0.7, gold, x, 10.1, z + 0.2);
    k.box(g, 1.2, 0.3, 0.7, gold, x, 0.3, z + 0.2);
  }
  for (const x of [-6.08, 6.08]) {
    k.box(g, 0.1, 8.8, 0.1, neon, x, 1.2, z + 0.12, false);
    for (let i = 0; i < 5; i++) k.halo(g, x, 2 + i * 1.8, z + 0.3, 2.2);
  }

  // The screen between velvet curtains
  k.box(g, 9.3, 5.9, 0.3, gold, 0, 3.3, z + 0.02);
  k.box(g, 8.9, 5.5, 0.34, 0x1c0a14, 0, 3.5, z + 0.04);
  const film = k.screen("/images/work/negmcinema-home-desktop.jpg", 7.7);
  film.position.set(0, 6.1, z + 0.24);
  g.add(film);
  const velvet = k.paint(0xb3203a);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) k.tube(g, 0.17, 5.3, velvet, s * (4.3 - i * 0.2), 3.55, z + 0.3 + (i % 2) * 0.08, 10, 0.13);
    k.box(g, 0.75, 0.14, 0.5, gold, s * 4.02, 5.4, z + 0.36);
  }
  for (let i = 0; i < 14; i++) {
    const swag = k.mesh(g, new T.CylinderGeometry(0.34, 0.34, 0.1, 14, 1, false, Math.PI / 2, Math.PI), velvet, -4.2 + i * 0.646, 8.95, z + 0.4);
    swag.rotation.x = -Math.PI / 2;
    swag.scale.z = 1.3;
  }
  k.box(g, 9.5, 0.24, 0.7, gold, 0, 8.92, z + 0.3);
  const title = k.sign("NegmCinema", 4.4, 0.98, "#5a0f22", "#ffd98a");
  title.position.set(0, 9.74, z + 0.22);
  g.add(title);
  k.box(g, 4.7, 1.2, 0.2, gold, 0, 9.14, z + 0.08);

  // Marquee over the doors
  k.box(g, 13.2, 1.05, 3, gold, 0, 2.3, 4.3);
  k.box(g, 13.5, 0.12, 3.2, k.paint(0xd99f3e), 0, 2.24, 4.3);
  k.box(g, 13.5, 0.12, 3.2, k.paint(0xd99f3e), 0, 3.34, 4.3);
  const marquee = k.sign("NegmCinema: now showing", 12.6, 0.8, "#fff3d9", "#6d1226");
  marquee.position.set(0, 2.83, 5.83);
  g.add(marquee);
  for (let i = 0; i < 9; i++) {
    k.mesh(g, new T.CylinderGeometry(0.14, 0.14, 0.05, 14), k.glow(0xffe6b0, 0xe8d3ae, 0.05), -5.6 + i * 1.4, 2.22, 4.5, false);
    k.halo(g, -5.6 + i * 1.4, 2.1, 5, 2.4);
  }
  for (const s of [-1, 1]) {
    const rod = k.box(g, 0.07, 3.1, 0.07, gold, s * 5.8, 3.3, 4.2);
    rod.rotation.x = -0.62;
  }

  // Doors, posters and the red carpet
  for (const x of [-2.4, -0.8, 0.8, 2.4]) {
    k.box(g, 1.46, 2, 0.14, gold, x, 0.2, z + 0.02);
    k.box(g, 1.24, 1.82, 0.1, k.glow(0xffc27a, 0x7f4a44, 0.1), x, 0.28, z + 0.08, false);
    k.box(g, 0.07, 1.82, 0.12, gold, x, 0.28, z + 0.12);
    for (const d of [-0.14, 0.14]) k.box(g, 0.05, 0.5, 0.09, C.white, x + d, 0.95, z + 0.18);
  }
  for (const [i, x] of [-4.25, 4.25].entries()) {
    k.box(g, 1.15, 1.7, 0.12, gold, x, 0.42, z + 0.4);
    k.box(g, 1, 1.54, 0.12, k.glow(i ? 0x2f8f96 : 0xe07a3a, i ? 0x2c777d : 0xc4703c, 0), x, 0.5, z + 0.43, false);
    for (const a of [0, Math.PI / 4]) k.box(g, 0.42, 0.42, 0.05, k.glow(0xffe2a0, 0xf6dca6, 0), x, 1.1, z + 0.5, false).rotation.z = a;
    k.box(g, 0.7, 0.08, 0.05, C.white, x, 0.78, z + 0.5, false);
  }
  k.box(g, 3.6, 0.05, 4.1, k.paint(0xc92a40), 0, 0.2, 5);
  for (const s of [-1, 1]) {
    for (const pz of [4.4, 6.2]) {
      k.tube(g, 0.16, 0.06, gold, s * 2.05, 0.2, pz, 16);
      k.tube(g, 0.04, 0.9, gold, s * 2.05, 0.24, pz, 10);
      k.ball(g, 0.08, gold, s * 2.05, 1.18, pz);
    }
    const rope = new T.QuadraticBezierCurve3(new T.Vector3(s * 2.05, 1.02, 4.4), new T.Vector3(s * 2.05, 0.5, 5.3), new T.Vector3(s * 2.05, 1.02, 6.2));
    k.mesh(g, new T.TubeGeometry(rope, 12, 0.045, 8), velvet, 0, 0, 0);
  }

  // Tall blade sign
  k.box(g, 2, 6.6, 0.55, gold, 8.6, 4.3, 3.5);
  for (const y of [4.6, 10.6]) k.box(g, 1.4, 0.16, 0.3, C.ink, 7.7, y, 3.2);
  const blade = k.sign("NEGMCINEMA", 1.6, 6, "#c22538", "#ffe9bf", true);
  blade.position.set(8.6, 7.6, 3.8);
  g.add(blade);

  const spots: [number, number, number][] = [];
  for (let i = 0; i <= 31; i++) for (const y of [2.36, 3.31]) spots.push([-6.5 + i * 0.419, y, 5.88]);
  for (let i = 0; i <= 15; i++) for (const x of [7.68, 9.52]) spots.push([x, 4.45 + i * 0.42, 3.82]);
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(0.095, 10, 8), new T.MeshBasicMaterial({ toneMapped: false }), spots.length);
  const m = new T.Matrix4();
  spots.forEach((p, i) => {
    bulbs.setMatrixAt(i, m.makeTranslation(...p));
    if (i % 2) k.halo(g, p[0], p[1], p[2] + 0.1, 0.9);
  });
  live(g).add(bulbs);
  const tint = new T.Color();
  let step = -1;
  return (time, { night }) => {
    const now = Math.floor(time * 5);
    if (now === step) return;
    step = now;
    for (let i = 0; i < spots.length; i++)
      bulbs.setColorAt(i, tint.set((i + now) % 3 ? 0xffe9a8 : 0xc9853e).multiplyScalar(0.8 + night * 0.2));
    bulbs.instanceColor!.needsUpdate = true;
  };
}

/** The studio: brick and steel, with the Kanban board as its shop window and Marina on the roof. */
export function studio(k: Kit, scene: T.Scene): Move {
  const g = placeAt(scene, 36.5);
  const z = 2.8;
  const steel = k.paint(C.slate);
  k.box(g, 13, 14.5, 8, k.paint(0x9fb0bd, "brick"), 0, 0, -1.2);
  k.box(g, 13.3, 0.9, 8.3, k.paint(C.slate, "stone"), 0, 0, -1.2);
  k.cornice(g, 0, 14.5, -1.2, 13, 8, C.stone);
  for (const x of [-6.3, 6.3]) k.box(g, 0.7, 14.2, 0.3, k.paint(0x8497a6, "brick"), x, 0.3, z + 0.1);

  // Loft windows on steel frames, with plants behind the glass
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 4; i++) {
      const x = -4.35 + i * 2.9;
      const y = 10 + r * 2.15;
      k.box(g, 2.35, 1.75, 0.16, steel, x, y, z + 0.02);
      k.box(g, 2.15, 1.55, 0.06, k.glow(k.pick([0xffcf7d, 0xffc068, 0xffe0a8]), 0x76808c, 0.25), x, y + 0.1, z + 0.1, false);
      for (const d of [-0.36, 0.36]) k.box(g, 0.06, 1.55, 0.1, steel, x + d, y + 0.1, z + 0.14);
      k.box(g, 2.15, 0.06, 0.1, steel, x, y + 1.05, z + 0.14);
      k.box(g, 2.6, 0.12, 0.34, C.stone, x, y - 0.1, z + 0.14);
      if ((i + r) % 2) k.plant(g, x + 0.6, y + 0.02, z + 0.2, 0.42);
    }
  k.box(g, 13.3, 0.3, 0.5, C.stone, 0, 9.4, z + 0.1);

  // The board
  k.box(g, 11.6, 7.4, 0.3, steel, 0, 1.5, z + 0.06);
  k.box(g, 11.9, 0.16, 0.7, steel, 0, 8.9, z + 0.3);
  const board = k.screen("/images/work/kanban-board-desktop.jpg", 10.7);
  board.position.set(0, 5.15, z + 0.24);
  g.add(board);
  k.box(g, 5.2, 0.9, 0.16, C.gold, 0, 8.5, z + 0.66);
  const name = k.sign("Kanban Dashboard", 5, 0.74, "#33405e", "#ffe7c9");
  name.position.set(0, 8.95, z + 0.77);
  g.add(name);
  for (const x of [-4.4, 4.4]) {
    k.box(g, 0.06, 0.06, 1, C.ink, x, 9.1, z + 0.6);
    k.mesh(g, new T.ConeGeometry(0.26, 0.28, 16), C.ink, x, 9.02, z + 1.1);
    k.halo(g, x, 8.75, z + 1.1, 2.6, 0xfff0d0);
  }
  for (const x of [-5.4, -3.6, 3.6, 5.4]) k.plant(g, x, 0.2, 3.7, 0.85);

  // Roof garden, and Marina above it all
  const top = 15.1;
  for (let i = 0; i < 9; i++) k.plant(g, -5.6 + i * 1.4, top, 2, 0.75);
  k.box(g, 12.6, 0.06, 0.06, C.ink, 0, top + 1, 2.55);
  for (let i = 0; i <= 18; i++) k.box(g, 0.04, 1, 0.04, C.ink, -6.3 + i * 0.7, top, 2.55);
  for (const x of [-1.9, 1.9]) {
    k.box(g, 0.24, 2.2, 0.24, steel, x, top, 0.1);
    const brace = k.box(g, 0.12, 2.6, 0.12, steel, x, top, -0.9);
    brace.rotation.x = 0.62;
  }
  k.box(g, 6.5, 8, 0.3, steel, 0, 16.2, 0.1);
  k.box(g, 6.25, 7.75, 0.3, C.cream, 0, 16.33, 0.14);
  const face = k.screen("/images/marina-portrait-v2.jpg", 5.9, 0.8);
  face.position.set(0, 20.2, 0.32);
  g.add(face);
  k.box(g, 7, 0.08, 0.9, steel, 0, 16.05, 0.6);
  for (const x of [-2.2, 0, 2.2]) {
    k.box(g, 0.07, 0.07, 1.2, C.ink, x, 24.15, 0.75);
    const shade = k.mesh(g, new T.ConeGeometry(0.28, 0.32, 16), C.ink, x, 24.1, 1.35);
    shade.rotation.x = 0.5;
    k.halo(g, x, 23.9, 1.3, 3, 0xfff0d0);
  }

  // Task cards climb from the pavement on to the board and settle in the columns.
  const deck = live(g);
  const cards = [0xff6b5e, 0xffc65c, 0x7fd0c0, 0xfff6e8].map((c, i) => {
    const m = new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.3 });
    const card = new T.Group();
    deck.add(card);
    card.position.x = -3.9 + i * 2.6;
    k.soft(card, 1.9, 1.1, 0.14, 0.06, m, 0, -0.55, 0, false);
    k.box(card, 1.1, 0.1, 0.03, C.ink, -0.25, 0.18, 0.08, false);
    k.box(card, 1.4, 0.07, 0.03, C.slate, -0.1, -0.06, 0.08, false);
    k.box(card, 0.5, 0.14, 0.03, C.white, -0.55, -0.34, 0.08, false);
    k.mesh(card, new T.SphereGeometry(0.1, 12, 10), C.red, 0.68, -0.28, 0.08, false);
    return card;
  });
  return (time, { at: stop }) => {
    const p = T.MathUtils.smootherstep(stop, 2.4, 3.15);
    cards.forEach((card, i) => {
      const t = T.MathUtils.clamp(p * 1.8 - i * 0.22, 0, 1);
      card.position.y = T.MathUtils.lerp(0.85, 2.75 + (i % 2) * 1.35, t) + Math.sin(time * 1.3 + i) * 0.07;
      card.position.z = T.MathUtils.lerp(4.6, 3.6, t);
      card.rotation.set(
        T.MathUtils.lerp(-0.5, 0, t),
        (1 - t) * (i - 1.5) * 0.35 + Math.sin(time * 0.8 + i) * 0.05,
        0,
      );
    });
  };
}

export function busStop(k: Kit, scene: T.Scene): Move {
  const g = placeAt(scene, 77);
  const steel = k.paint(0x27303f);
  const roofTop = new T.Shape();
  roofTop.moveTo(-3.6, 0);
  roofTop.quadraticCurveTo(0, 0.85, 3.6, 0);
  roofTop.lineTo(3.6, 0.14);
  roofTop.quadraticCurveTo(0, 0.99, -3.6, 0.14);
  k.mesh(g, new T.ExtrudeGeometry(roofTop, { depth: 2.4, bevelEnabled: false, curveSegments: 16 }), C.teal, 0, 3.05, 2.9);
  for (const x of [-3.2, 3.2])
    for (const z of [3.1, 5.1]) {
      k.tube(g, 0.07, 2.95, steel, x, 0.2, z, 10);
      k.tube(g, 0.13, 0.1, steel, x, 0.2, z, 10);
    }
  k.box(g, 6.2, 1.9, 0.05, k.glow(0xffe3b0, 0xa9c7c4, 0.3), 0, 0.85, 3.1, false);
  for (const x of [-3.1, -1.05, 1.05, 3.1]) k.box(g, 0.07, 2, 0.1, steel, x, 0.8, 3.12);
  k.box(g, 6.3, 0.08, 0.1, steel, 0, 2.78, 3.12);
  for (let i = 0; i < 4; i++) k.box(g, 3.6, 0.06, 0.13, k.paint(C.wood, "wood"), -0.8, 0.7, 3.5 + i * 0.16);
  for (const x of [-2.3, 0.7]) k.box(g, 0.08, 0.5, 0.6, steel, x, 0.2, 3.74);

  // Lit route map on the side: one line, its stops, and the one we are at
  k.box(g, 1.9, 1.7, 0.1, steel, 2.1, 0.95, 3.2);
  k.box(g, 1.7, 1.5, 0.06, C.white, 2.1, 1.05, 3.26, false);
  k.box(g, 1.3, 0.06, 0.03, C.red, 2.1, 1.72, 3.31, false);
  for (let i = 0; i < 5; i++) k.mesh(g, new T.CylinderGeometry(0.08, 0.08, 0.04, 16), i === 4 ? C.gold : C.red, 1.48 + i * 0.31, 1.75, 3.33, false).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) k.box(g, 1.2 - i * 0.22, 0.06, 0.02, C.slate, 2.1 - i * 0.1, 1.5 - i * 0.15, 3.3, false);

  k.box(g, 2.7, 1.1, 0.16, C.gold, 0, 3.85, 5.3);
  const name = k.sign("Bus stop", 2.5, 0.92, "#2c777d", "#fff3d9");
  name.position.set(0, 4.4, 5.4);
  g.add(name);
  k.tube(g, 0.07, 4.4, steel, 4.7, 0.2, 5.5, 10);
  k.tube(g, 0.2, 0.2, steel, 4.7, 0.2, 5.5, 12, 0.12);
  k.box(g, 2.3, 0.86, 0.1, C.gold, 4.7, 3.87, 5.5);
  const years = k.sign("2020 – now", 2.14, 0.7, "#c22538", "#fff3d9");
  years.position.set(4.7, 4.3, 5.57);
  g.add(years);
  k.tube(g, 0.26, 0.75, k.paint(C.leaf), -4.3, 0.2, 4.6, 16, 0.3);
  for (const x of [-2, 0, 2]) {
    k.box(g, 0.9, 0.05, 0.16, k.glow(0xffe9c0, 0xe8dcc6, 0.1), x, 3.2, 4, false);
    k.halo(g, x, 3.1, 4.2, 2.6);
  }
  const bus = microbus(k, live(g), "Next stop");
  bus.position.set(8.2, 0, 8.45);
  return (time) => {
    bus.position.y = Math.abs(Math.sin(time * 9)) * 0.015;
  };
}

/** A small museum with the real certificates on its wall. */
export function gallery(k: Kit, scene: T.Scene): Move {
  const g = placeAt(scene, 94);
  const stone = k.paint(C.stone, "stone");
  const smooth = k.paint(C.white);
  k.box(g, 16.5, 9, 7, stone, 0, 0, -1.2);
  for (let i = 0; i < 3; i++) k.box(g, 18.2 - i * 0.5, 0.2, 5.4 - i * 0.7, k.paint(C.white, "stone"), 0, 0.1 + i * 0.17, 1.6);

  // Fluted columns at both ends
  for (const x of [-7.75, 7.75]) {
    k.box(g, 1.35, 0.26, 1.35, smooth, x, 0.6, 3.15);
    k.tube(g, 0.58, 0.16, smooth, x, 0.86, 3.15, 24);
    k.tube(g, 0.47, 7.2, smooth, x, 1, 3.15, 24, 0.4);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      k.tube(g, 0.055, 7, smooth, x + Math.cos(a) * 0.45, 1.1, 3.15 + Math.sin(a) * 0.45, 6, 0.045);
    }
    k.tube(g, 0.42, 0.22, smooth, x, 8.15, 3.15, 24, 0.66);
    k.box(g, 1.4, 0.24, 1.4, smooth, x, 8.37, 3.15);
  }
  k.box(g, 17.4, 0.5, 5.6, smooth, 0, 8.6, 1.1);
  k.box(g, 17.5, 0.14, 5.8, C.gold, 0, 9.1, 1.1);
  k.cornice(g, 0, 9.24, 1.1, 17.2, 5.6, C.white);
  const gable = new T.Shape([new T.Vector2(-8.9, 0), new T.Vector2(8.9, 0), new T.Vector2(0, 3.3)]);
  const inner = new T.Shape([new T.Vector2(-7.4, 0.3), new T.Vector2(7.4, 0.3), new T.Vector2(0, 2.95)]);
  k.mesh(g, new T.ExtrudeGeometry(gable, { depth: 5.4, bevelEnabled: false }), smooth, 0, 9.86, -1.6);
  k.mesh(g, new T.ExtrudeGeometry(inner, { depth: 0.1, bevelEnabled: false }), k.paint(C.sand, "stone"), 0, 9.86, 3.78);
  for (const a of [0, Math.PI / 4]) k.box(g, 1, 1, 0.2, C.gold, 0, 10.65, 3.95).rotation.z = a;

  k.box(g, 5.4, 1.1, 0.14, C.gold, 0, 7.25, 2.36);
  const name = k.sign("Certificates", 5.2, 0.92, "#7d1830", "#ffe7c9");
  name.position.set(0, 7.8, 2.46);
  g.add(name);
  const hang = (src: string, w: number, ratio: number, x: number, y: number) => {
    const h = w / ratio;
    k.box(g, w + 0.44, h + 0.44, 0.12, k.paint(0xb98432), x, y - h / 2 - 0.22, 2.34);
    k.box(g, w + 0.28, h + 0.28, 0.12, C.gold, x, y - h / 2 - 0.14, 2.39);
    const s = k.screen(src, w, ratio, true, 640);
    s.position.set(x, y, 2.47);
    g.add(s);
    k.box(g, 0.06, 0.06, 0.5, C.ink, x, y + h / 2 + 0.34, 2.6);
    k.box(g, Math.min(1.2, w * 0.4), 0.1, 0.14, k.glow(0xffe9c0, 0xe8dcc6, 0.1), x, y + h / 2 + 0.3, 2.84, false);
    k.halo(g, x, y + h / 2 + 0.2, 2.95, w * 0.85, 0xffe3b0);
  };
  hang("/images/certificates/mi-appreciation.png", 4.5, 1.295, -4, 4.5);
  hang("/images/certificates/iti-react.webp", 2.6, 1.426, 0.5, 5.5);
  hang("/images/certificates/iti-typescript.webp", 2.6, 1.422, 4, 5.5);
  hang("/images/certificates/iti-nodejs.webp", 2.6, 1.411, 0.5, 2.85);
  hang("/images/certificates/ibm-web-development.png", 2.9, 2.66, 4.1, 2.95);
  for (const x of [-6.6, 6.5]) k.plant(g, x, 0.6, 3.1, 1.5);
  for (const x of [-2.4, 2.2]) {
    k.tube(g, 0.2, 0.06, C.gold, x, 0.6, 3.9, 14);
    k.tube(g, 0.04, 0.9, C.gold, x, 0.62, 3.9, 10);
    k.ball(g, 0.08, C.gold, x, 1.56, 3.9);
  }
  const rope = new T.QuadraticBezierCurve3(new T.Vector3(-2.4, 1.4, 3.9), new T.Vector3(0, 0.85, 3.9), new T.Vector3(2.2, 1.4, 3.9));
  k.mesh(g, new T.TubeGeometry(rope, 14, 0.05, 8), 0xb3203a, 0, 0, 0);
  return () => {};
}
