import * as T from "three";
import { C, type Kit } from "./kit";
import { live, placeAt, type Move } from "./street";
import type { Finish } from "./textures";

export const FLOOR = 3.4;
export const WORKS_X = 57;
export const LIFT = { x: WORKS_X + 7.35, z: 1.6 };
/** Height of a floor, counted from the top */
export const floorY = (f: number) => (5 - f) * FLOOR + 0.35;

/** The lift waits on the ground, rises to the top floor, then follows the reader down. */
export function liftY(stop: number, floor: number) {
  return T.MathUtils.lerp(floorY(5), floorY(floor), T.MathUtils.smootherstep(stop, 4.72, 5));
}

/** The stack as a building without its front wall: six layers, six rooms, one lift. */
export function works(k: Kit, scene: T.Scene): Move {
  const g = placeAt(scene, WORKS_X);
  const W = 12.4;
  const H = FLOOR * 6;
  const brick = k.paint(0xc58163, "brick");
  const trim = k.paint(C.cream, "stone");
  const steel = k.paint(0x27303f);

  // Shell
  k.box(g, W + 4.4, H + 0.5, 0.4, k.paint(C.plum, "brick"), 1.3, 0, -3.2);
  k.box(g, 0.5, H + 0.5, 6.4, brick, -W / 2 - 0.25, 0, -0.1);
  k.box(g, 0.4, H + 0.5, 2.2, brick, W / 2 + 0.2, 0, -2.1);
  k.box(g, 0.5, H + 0.5, 6.4, brick, W / 2 + 2.25, 0, -0.1);
  for (const x of [-W / 2 - 0.25, W / 2 + 2.25])
    for (let i = 0; i < 33; i++) k.box(g, i % 2 ? 0.58 : 0.72, 0.5, 0.2, trim, x, 0.2 + i * 0.62, 3.06);
  k.cornice(g, 1, H + 0.35, -0.1, W + 3.3, 6.6);
  k.box(g, 2.3, 1.7, 3, brick, W / 2 + 1.15, H + 0.9, -0.6);
  k.box(g, 2.6, 0.14, 3.3, trim, W / 2 + 1.15, H + 2.6, -0.6);
  for (const x of [-W / 2 + 0.8, W / 2 - 1]) k.plant(g, x, H + 0.95, 1.6, 1);
  const roof = k.sign("The stack", 7.4, 1.5, "#4a1f3d", "#ffd98a");
  roof.position.set(-0.6, H + 2.25, 2.66);
  g.add(roof);
  k.box(g, 7.8, 1.9, 0.2, C.gold, -0.6, H + 1.3, 2.5);
  for (const x of [-3.2, 2]) k.box(g, 0.16, 1, 0.16, steel, x, H + 0.5, 2.3);
  for (let i = 0; i < 8; i++) k.halo(g, -4 + i, H + 3.3, 2.9, 1.2);

  const walls = [0xf4c0ab, 0xf6d891, 0xa9d0c6, 0xeeb08d, 0xa2bbd9, 0xe2c19b];
  const rooms: T.MeshLambertMaterial[][] = [];
  for (let f = 0; f < 6; f++) {
    const y = floorY(f);
    const used = new Set<T.MeshLambertMaterial>();
    const p = (c: number, finish: Finish = "plaster") => {
      const m = k.paint(c, finish, `room${f}`);
      used.add(m);
      return m;
    };
    const put = (w: number, h: number, d: number, c: number, x: number, dy: number, z: number, finish?: Finish) =>
      k.box(g, w, h, d, p(c, finish), x, y + dy, z, false);
    const can = (r: number, h: number, c: number, x: number, dy: number, z: number, sides = 20, top = r) => {
      const t = k.tube(g, r, h, p(c), x, y + dy, z, sides, top);
      t.castShadow = t.receiveShadow = false;
      return t;
    };
    const dot = (r: number, c: number, x: number, dy: number, z: number) => k.ball(g, r, p(c), x, y + dy, z, false);

    // Slab, floor, wall with skirting, ceiling beams and two hanging lamps
    k.box(g, W, 0.3, 6.2, trim, 0, y - 0.3, -0.1);
    k.box(g, W + 0.1, 0.1, 0.14, C.gold, 0, y - 0.2, 3.02);
    put(W, FLOOR - 0.3, 0.1, walls[f], 0, 0, -2.9);
    put(W, 0.05, 5.9, f === 5 ? C.stone : C.wood, 0, 0, -0.1, f === 5 ? "paver" : "wood");
    put(W, 0.2, 0.06, C.white, 0, 0.05, -2.82);
    put(W, 0.08, 0.06, C.white, 0, FLOOR - 0.5, -2.82);
    for (const x of [-4, 0, 4]) put(0.22, 0.16, 5.8, C.woodDark, x, FLOOR - 0.46, -0.1, "wood");
    for (const x of [-2, 2.6]) {
      put(0.03, 0.5, 0.03, C.ink, x, FLOOR - 0.95, 0.7);
      const shade = k.mesh(g, new T.ConeGeometry(0.34, 0.3, 18, 1, true), p(C.ink), x, y + FLOOR - 1, 0.7, false);
      (shade.material as T.Material).side = T.DoubleSide;
      k.ball(g, 0.1, k.glow(0xffe3a8, 0xf4e6cc, 0.05), x, y + FLOOR - 1.1, 0.7, false);
      k.halo(g, x, y + FLOOR - 1.1, 0.85, 2.3);
    }
    if (f < 5) {
      for (let i = 0; i <= 24; i++) k.box(g, 0.035, 0.62, 0.035, steel, -W / 2 + 0.2 + i * 0.5, y, 2.9, false);
      k.box(g, W - 0.3, 0.06, 0.07, C.gold, 0, y + 0.62, 2.9, false);
    }
    const rug = (c: number, x: number, w: number) => {
      put(w, 0.03, 2, c, x, 0.05, 1);
      put(w - 0.3, 0.035, 1.7, C.cream, x, 0.05, 1);
      put(w - 0.45, 0.04, 1.55, c, x, 0.05, 1);
    };
    const desk = (x: number, z: number) => {
      put(2.5, 0.1, 1.05, C.wood, x, 0.92, z, "wood");
      for (const s of [-1.1, 1.1]) put(0.1, 0.92, 0.9, C.woodDark, x + s, 0, z, "wood");
      put(0.8, 0.6, 0.85, C.woodDark, x + 0.7, 0.3, z, "wood");
      put(0.5, 0.08, 0.5, C.ink, x - 0.2, 0.5, z + 1);
      put(0.5, 0.6, 0.08, C.ink, x - 0.2, 0.62, z + 1.24);
      can(0.04, 0.5, C.ink, x - 0.2, 0.05, z + 1, 8);
      can(0.26, 0.05, C.ink, x - 0.2, 0.04, z + 1, 14);
    };
    const monitor = (x: number, z: number, c: number) => {
      put(1.15, 0.7, 0.07, C.ink, x, 1.22, z);
      put(1.03, 0.58, 0.04, c, x, 1.28, z + 0.04);
      for (const i of [0, 1, 2]) put(0.5 - i * 0.12, 0.05, 0.03, C.white, x - 0.2, 1.7 - i * 0.12, z + 0.07);
      put(0.1, 0.22, 0.08, C.ink, x, 1.02, z);
    };

    if (f === 0) {
      // Interface: a page being composed on the wall
      put(6.4, 2.42, 0.1, C.ink, -1.6, 0.36, -2.8);
      put(6.2, 2.22, 0.12, C.white, -1.6, 0.46, -2.76);
      put(6.2, 0.3, 0.16, C.red, -1.6, 2.38, -2.75);
      for (const i of [0, 1, 2]) dot(0.05, [C.gold, C.white, C.teal][i], -4.45 + i * 0.18, 2.53, -2.66);
      put(2.7, 1.2, 0.18, C.teal, -3.1, 0.98, -2.73);
      put(2, 0.5, 0.2, 0x5fa7aa, -3.1, 1.1, -2.72);
      dot(0.18, C.gold, -2.2, 1.95, -2.68);
      for (const i of [0, 1, 2]) {
        put(0.82, 0.8, 0.18, [C.gold, C.red, C.slate][i], -0.95 + i * 0.95, 1.38, -2.73);
        put(0.6, 0.06, 0.2, C.white, -0.95 + i * 0.95, 1.48, -2.72);
      }
      put(2.7, 0.12, 0.18, C.slate, 0, 1.04, -2.73);
      put(1.8, 0.12, 0.18, C.slate, -0.45, 0.8, -2.73);
      put(0.8, 0.24, 0.2, C.red, 0.95, 0.6, -2.72);
      desk(4.1, -1.2);
      monitor(3.8, -1.4, 0xf4a3b4);
      rug(C.red, -1.6, 4.6);
      k.plant(g, 5.6, y + 0.05, 1.6, 0.9);
    }
    if (f === 1) {
      // State: everything has its place on the shelf
      put(5.8, 2.75, 0.55, C.woodDark, -2.8, 0.05, -2.5, "wood");
      const tones = [C.red, C.gold, C.teal, C.white, C.slate, 0xf0a06a];
      for (let r = 0; r < 3; r++) {
        put(5.6, 0.07, 0.6, C.wood, -2.8, 0.1 + r * 0.9, -2.4, "wood");
        for (let i = 0; i < 6; i++) {
          const x = -5.1 + i * 0.92;
          put(0.72, 0.62, 0.5, tones[(i * 5 + r * 2) % 6], x, 0.17 + r * 0.9, -2.25);
          put(0.3, 0.14, 0.04, C.cream, x, 0.4 + r * 0.9, -1.98);
        }
      }
      can(1.05, 0.2, C.plum, 3.4, 0.05, -0.5, 28);
      can(0.85, 0.12, C.gold, 3.4, 0.25, -0.5, 28);
      can(0.14, 1.5, C.gold, 3.4, 0.3, -0.5);
      dot(0.26, C.gold, 3.4, 1.85, -0.5);
      rug(C.teal, -2.6, 4.2);
      k.plant(g, 5.6, y + 0.05, -1.9, 1);
    }
    if (f === 2) {
      // APIs & auth: three counters, and a lock that decides who passes
      for (const i of [0, 1, 2]) {
        const x = -4.7 + i * 2.35;
        const c = [C.teal, C.red, C.slate][i];
        put(2, 1.05, 0.9, c, x, 0.05, -1.3);
        for (const d of [-0.6, 0, 0.6]) put(0.5, 0.7, 0.06, C.cream, x + d, 0.2, -0.84);
        put(2.15, 0.1, 1.15, C.woodDark, x, 1.1, -1.25, "wood");
        for (const s of [-0.95, 0.95]) put(0.06, 1.1, 0.06, C.gold, x + s, 1.2, -1.5);
        put(2, 0.4, 0.12, C.gold, x, 2.25, -1.5);
        put(1.6, 0.1, 0.14, C.ink, x, 2.4, -1.46);
        dot(0.09, C.gold, x + 0.6, 1.28, -1);
      }
      put(2.1, 1.55, 0.7, C.gold, 3.7, 0.5, -1.9);
      put(1.8, 1.25, 0.1, 0xd99f3e, 3.7, 0.65, -1.53);
      k.mesh(g, new T.TorusGeometry(0.66, 0.15, 12, 28, Math.PI), p(C.slate), 3.7, y + 2.02, -1.9, false);
      for (const s of [-0.66, 0.66]) can(0.15, 0.2, C.slate, 3.7 + s, 1.9, -1.9);
      k.mesh(g, new T.CylinderGeometry(0.17, 0.17, 0.08, 18), p(C.ink), 3.7, y + 1.36, -1.46, false).rotation.x = Math.PI / 2;
      put(0.12, 0.42, 0.08, C.ink, 3.7, 0.9, -1.46);
      put(2.5, 0.45, 1, C.stone, 3.7, 0.05, -1.9, "stone");
      rug(C.slate, -2.4, 5.4);
    }
    if (f === 3) {
      // Services: machines that pass messages along a belt
      for (const i of [0, 1, 2]) {
        const x = -4.2 + i * 3.4;
        put(1.9, 1.75, 1.4, [C.slate, C.teal, C.plum][i], x, 0.05, -2);
        put(2.05, 0.12, 1.5, C.gold, x, 1.8, -2);
        can(0.3, 0.8, C.cream, x - 0.5, 1.9, -2.1, 18, 0.22);
        can(0.36, 0.08, C.gold, x - 0.5, 2.4, -2.1);
        put(0.75, 0.5, 0.08, C.ink, x + 0.3, 1.05, -1.28);
        for (const d of [0, 1, 2]) dot(0.07, [C.red, C.gold, 0x7fd0c0][d], x - 0.65 + d * 0.22, 0.55, -1.27);
        const dial = k.mesh(g, new T.CylinderGeometry(0.2, 0.2, 0.06, 18), p(C.white), x - 0.5, y + 1.3, -1.28, false);
        dial.rotation.x = Math.PI / 2;
        put(0.03, 0.16, 0.03, C.red, x - 0.5, 1.3, -1.23);
      }
      put(11.6, 0.14, 1.05, C.ink, 0, 0.98, 0.3);
      put(11.6, 0.2, 0.08, C.gold, 0, 0.86, 0.84);
      for (let i = 0; i < 12; i++)
        k.mesh(g, new T.CylinderGeometry(0.1, 0.1, 1, 12), p(C.blue), -5.5 + i, y + 0.9, 0.3, false).rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) {
        put(0.12, 0.86, 0.12, C.slate, -5 + i * 2, 0, 0.72);
        put(0.12, 0.86, 0.12, C.slate, -5 + i * 2, 0, -0.1);
      }
      const pipe = new T.CatmullRomCurve3([new T.Vector3(-6, 2.75, -2.6), new T.Vector3(-1, 2.75, -2.6), new T.Vector3(0, 2.5, -2.6), new T.Vector3(1, 2.75, -2.6), new T.Vector3(6, 2.75, -2.6)]);
      k.mesh(g, new T.TubeGeometry(pipe, 30, 0.08, 8), p(C.red), 0, y, 0, false);
    }
    if (f === 4) {
      // Data: drums and cabinets
      for (const i of [0, 1, 2])
        for (const j of [0, 1, 2]) {
          const x = -4.4 + i * 2.35;
          can(0.96, 0.62, [C.teal, C.gold, C.red][i], x, 0.05 + j * 0.78, -1.6, 32);
          can(1.02, 0.09, C.white, x, 0.05 + j * 0.78 + 0.62, -1.6, 32);
          can(0.98, 0.07, C.white, x, 0.05 + j * 0.78 + 0.28, -1.6, 32);
        }
      for (const i of [0, 1, 2]) {
        const x = 2.5 + i * 1.2;
        put(1.08, 2.5, 1.05, C.ink, x, 0.05, -2.1);
        for (let r = 0; r < 5; r++) put(0.92, 0.34, 0.06, C.slate, x, 0.2 + r * 0.46, -1.56);
      }
      put(6, 0.14, 2.4, C.stone, -2, 0.02, -1.6, "stone");
      rug(C.slate, 3.6, 3.2);
    }
    if (f === 5) {
      // Delivery: containers on their way out
      const t = [C.red, C.teal, C.gold, C.slate, 0xf0a06a];
      (
        [
          [-4.6, 0],
          [-2.2, 0],
          [-4.6, 1.08],
          [-2.2, 1.08],
          [-3.4, 2.1],
        ] as const
      ).forEach(([x, dy], i) => {
        put(2.2, 0.98, 1.45, t[i], x, dy + 0.05, -1.7);
        for (let d = 0; d < 9; d++) put(0.07, 0.8, 1.5, t[i], x - 0.92 + d * 0.23, dy + 0.14, -1.7);
        for (const s of [-1.05, 1.05]) put(0.1, 1, 1.5, C.cream, x + s, dy + 0.04, -1.7);
      });
      const van = (w: number, h: number, d: number, r: number, c: number | T.Material, x: number, dy: number, z: number) =>
        k.soft(g, w, h, d, r, typeof c === "number" ? p(c) : c, x, y + dy, z, false);
      van(3, 1.65, 1.7, 0.14, C.white, 2.5, 0.5, -0.5);
      van(1.4, 1.2, 1.62, 0.26, C.red, 4.6, 0.5, -0.5);
      van(0.08, 0.55, 1.3, 0.03, k.glow(0xffe2ae, 0x7d98a3, 0.2), 5.28, 1.05, -0.5);
      van(0.6, 0.5, 0.06, 0.03, k.glow(0xffe2ae, 0x7d98a3, 0.2), 4.7, 1.06, 0.32);
      for (const a of [0, Math.PI / 4]) k.box(g, 0.6, 0.6, 0.05, p(C.gold), 2.4, y + 1.05, 0.38, false).rotation.z = a;
      for (const x of [1.6, 4.5])
        for (const z of [-1.3, 0.3]) {
          k.mesh(g, new T.CylinderGeometry(0.42, 0.42, 0.24, 22), p(C.ink), x, y + 0.46, z, false).rotation.x = Math.PI / 2;
          k.mesh(g, new T.CylinderGeometry(0.2, 0.2, 0.26, 14), p(C.stone), x, y + 0.46, z, false).rotation.x = Math.PI / 2;
        }
      put(0.7, 0.5, 0.6, 0xc98a52, -0.4, 0.05, 0.6, "wood");
      put(0.6, 0.44, 0.5, 0xd49a62, -0.35, 0.55, 0.6, "wood");
    }
    rooms.push([...used]);
  }

  // Lift shaft: rails and a frame on every floor
  for (const x of [W / 2 + 0.55, W / 2 + 1.85]) k.box(g, 0.09, H, 0.09, steel, x, 0.3, -0.5);
  for (let f = 0; f < 6; f++) k.box(g, 1.9, 0.12, 0.14, C.gold, W / 2 + 1.15, floorY(f) - 0.16, 2.2);

  // What moves inside
  const moving = live(g);
  const inRoom = (c: number, f: number) => {
    const m = k.paint(c, "plaster", `room${f}`);
    if (!rooms[f].includes(m)) rooms[f].push(m);
    return m;
  };
  const orbit = new T.Group();
  orbit.position.set(3.4, floorY(1) + 1.85, -0.5);
  [C.red, C.gold, C.teal, C.white].forEach((c, i) => {
    const a = (i / 4) * Math.PI * 2;
    k.mesh(orbit, new T.SphereGeometry(0.26, 20, 16), inRoom(c, 1), Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1, false);
  });
  k.mesh(orbit, new T.TorusGeometry(1.1, 0.025, 8, 48), inRoom(C.gold, 1), 0, 0, 0, false).rotation.x = Math.PI / 2;
  moving.add(orbit);
  const parcels = [C.red, C.gold, C.white, 0xf0a06a, C.teal].map((c) => {
    const b = new T.Group();
    k.soft(b, 0.64, 0.5, 0.62, 0.05, inRoom(c, 3), 0, 0, 0, false);
    k.box(b, 0.66, 0.08, 0.14, inRoom(C.cream, 3), 0, 0.22, 0.26, false);
    k.box(b, 0.12, 0.52, 0.64, inRoom(C.cream, 3), 0, 0, 0, false);
    b.position.set(0, floorY(3) + 1.13, 0.3);
    moving.add(b);
    return b;
  });
  const gears = [0, 1, 2].map((i) => {
    const gear = new T.Group();
    gear.position.set(-3.75 + i * 3.4, floorY(3) + 2.35, -1.9);
    k.mesh(gear, new T.CylinderGeometry(0.36, 0.36, 0.16, 20), inRoom(C.gold, 3), 0, 0, 0, false).rotation.x = Math.PI / 2;
    k.mesh(gear, new T.CylinderGeometry(0.12, 0.12, 0.2, 12), inRoom(C.ink, 3), 0, 0, 0, false).rotation.x = Math.PI / 2;
    for (let t = 0; t < 8; t++) {
      const a = (t / 8) * Math.PI * 2;
      const tooth = k.box(gear, 0.16, 0.2, 0.15, inRoom(C.gold, 3), 0, 0, 0, false);
      tooth.position.set(Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0);
      tooth.rotation.z = a - Math.PI / 2;
    }
    moving.add(gear);
    return gear;
  });
  const leds = new T.InstancedMesh(k.cube, new T.MeshBasicMaterial({ toneMapped: false }), 45);
  const m = new T.Matrix4();
  for (let i = 0; i < 45; i++)
    leds.setMatrixAt(
      i,
      m.makeScale(0.12, 0.07, 0.05).setPosition(2.2 + Math.floor(i / 15) * 1.2 + (i % 3) * 0.2, floorY(4) + 0.36 + Math.floor((i % 15) / 3) * 0.46, -1.5),
    );
  moving.add(leds);

  const lift = new T.Group();
  moving.add(lift);
  const glass = new T.MeshBasicMaterial({ color: 0xffe2ab, transparent: true, opacity: 0.13, toneMapped: false, depthWrite: false });
  k.box(lift, 1.75, 0.12, 2.6, C.gold, 0, -0.12, 0, false);
  k.box(lift, 1.75, 0.16, 2.6, C.gold, 0, 2.72, 0, false);
  k.box(lift, 1.6, 2.7, 0.06, 0x9c6450, 0, 0.02, -1.25, false);
  for (const x of [-0.82, 0.82]) for (const z of [-1.2, 1.24]) k.box(lift, 0.07, 2.75, 0.07, C.gold, x, 0, z, false);
  k.box(lift, 1.6, 0.05, 0.05, C.gold, 0, 0.95, 1.24, false);
  k.box(lift, 1.6, 2.7, 2.4, glass, 0, 0.02, 0, false);
  k.mesh(lift, new T.CylinderGeometry(0.24, 0.24, 0.05, 18), k.glow(0xfff0c8, 0xf6e6cf, 0), 0, 2.66, 0, false);
  lift.position.set(LIFT.x - WORKS_X, 0.3, LIFT.z - 0.9);

  const tint = new T.Color();
  let blink = -1;
  return (time, { night, at: stop, floor }) => {
    const inside = T.MathUtils.smoothstep(stop, 4.2, 4.9) * (1 - T.MathUtils.smoothstep(stop, 6.2, 7));
    rooms.forEach((set, f) => {
      const here = inside * T.MathUtils.clamp(1.25 - Math.abs(f - floor), 0, 1);
      const e = night * (0.13 + 0.07 * (1 - inside)) + here * 0.46;
      for (const mat of set) {
        mat.emissiveIntensity = e;
        if (mat.userData.twin) mat.userData.twin.emissiveIntensity = e;
      }
    });
    orbit.rotation.y = time * 0.9;
    parcels.forEach((b, i) => (b.position.x = ((time * 0.9 + i * 2.3) % 11.4) - 5.7));
    gears.forEach((gear, i) => (gear.rotation.z = time * (i % 2 ? -1.1 : 1.1)));
    lift.position.y = liftY(stop, floor);
    const now = Math.floor(time * 3);
    if (now !== blink) {
      blink = now;
      for (let i = 0; i < 45; i++) leds.setColorAt(i, tint.set((i * 7 + now * 5) % 11 < 6 ? 0x8ff0c0 : i % 4 ? 0x2d5a58 : 0xffb45a));
      leds.instanceColor!.needsUpdate = true;
    }
  };
}
