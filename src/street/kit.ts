import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { setSurfaceSize, surface, TILE, type Finish } from "./textures";

/** Colours of the street, shared by every building. */
export const C = {
  sand: 0xe9bd90,
  sandDark: 0xc98f63,
  clay: 0xb5573a,
  cream: 0xf7e6cb,
  terracotta: 0xd98a66,
  rose: 0xdca08c,
  teal: 0x2c777d,
  plum: 0x4a1f3d,
  wine: 0x7d1830,
  red: 0xc8394a,
  gold: 0xf2bd58,
  wood: 0x7a4a30,
  woodDark: 0x54301f,
  leaf: 0x4f7d4c,
  road: 0x665059,
  walk: 0xdcb08a,
  slate: 0x33405e,
  blue: 0x8fa6b8,
  white: 0xfff6e8,
  stone: 0xe6dccb,
  ink: 0x2a2030,
};

type Lamp = { m: T.MeshBasicMaterial; on: T.Color; off: T.Color; from: number };
type Paint = T.MeshLambertMaterial;
type Parent = T.Object3D;
export type Kit = ReturnType<typeof createKit>;

/**
 * Building blocks for the street, from a plain box to a carved wooden window.
 * Everything that never moves is merged by material in bake(), where it also
 * gets bevelled edges, its surface texture and soft shading near the ground.
 */
export function createKit(font: { body: string; sign: string }, small: boolean) {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const pick = <V>(list: V[]) => list[Math.floor(rand() * list.length)];

  const cube = new T.BoxGeometry(1, 1, 1);
  const paints = new Map<string, Paint>();
  const glows = new Map<string, T.MeshBasicMaterial>();
  const lamps: Lamp[] = [];
  const halos: { at: T.Vector3; size: number; color: T.Color }[] = [];
  const first: Promise<unknown>[] = [];
  const waiting: (() => Promise<unknown>)[] = [];
  const loader = new T.TextureLoader();

  // ------------------------------------------------------------ materials

  /** Paint on a surface. `room` gives a floor of the cutaway building its own copy, so it can be lit alone. */
  const paint = (c: number, finish: Finish = "plaster", room = "") => {
    const id = `${c}/${finish}/${room}`;
    let m = paints.get(id);
    if (!m) {
      m = new T.MeshLambertMaterial({ color: c });
      m.userData.finish = finish;
      if (room) {
        m.emissive.set(c);
        m.emissiveIntensity = 0;
      }
      paints.set(id, m);
    }
    return m;
  };
  /** Surfaces that change colour as night falls: windows, lamps, the skyline. */
  const glow = (on: number, off: number, from = 0.15) => {
    const id = `${on}/${off}/${from.toFixed(2)}`;
    let m = glows.get(id);
    if (!m) {
      m = new T.MeshBasicMaterial({ color: off, toneMapped: false });
      glows.set(id, m);
      lamps.push({ m, on: new T.Color(on), off: new T.Color(off), from });
    }
    return m;
  };
  /** Window glass: some rooms are lit at night, some are not. */
  const glass = () =>
    rand() > 0.38 ? glow(pick([0xffcf7d, 0xffc068, 0xffdc9c]), 0x6f6a78, 0.2 + Math.floor(rand() * 4) * 0.14) : glow(0x2b2740, 0x5d5a6c, 0.3);

  // ------------------------------------------------------------ shapes

  const mesh = (parent: Parent, g: T.BufferGeometry, m: number | T.Material, x: number, y: number, z: number, shadow = true) => {
    const b = new T.Mesh(g, typeof m === "number" ? paint(m) : m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = shadow;
    parent.add(b);
    return b;
  };
  /** A box standing on y. */
  const box = (
    parent: Parent,
    w: number,
    h: number,
    d: number,
    m: number | T.Material,
    x: number,
    y: number,
    z: number,
    shadow = true,
  ) => {
    const b = mesh(parent, cube, m, x, y + h / 2, z, shadow);
    b.scale.set(w, h, d);
    return b;
  };
  /** A softly rounded block, for things that are not buildings. */
  const soft = (
    parent: Parent,
    w: number,
    h: number,
    d: number,
    r: number,
    m: number | T.Material,
    x: number,
    y: number,
    z: number,
    shadow = true,
  ) => mesh(parent, new RoundedBoxGeometry(w, h, d, 3, r), m, x, y + h / 2, z, shadow);
  const tube = (
    parent: Parent,
    r: number,
    h: number,
    m: number | T.Material,
    x: number,
    y: number,
    z: number,
    sides = 16,
    top = r,
  ) => mesh(parent, new T.CylinderGeometry(top, r, h, small ? Math.ceil(sides * 0.6) : sides), m, x, y + h / 2, z);
  const ball = (parent: Parent, r: number, m: number | T.Material, x: number, y: number, z: number, shadow = true) =>
    mesh(parent, new T.SphereGeometry(r, small ? 9 : 14, small ? 6 : 10), m, x, y, z, shadow);
  /** The soft glow around a light, seen only in the dark. */
  const halo = (parent: Parent, x: number, y: number, z: number, size: number, color = 0xffc36a) => {
    parent.updateWorldMatrix(true, false);
    halos.push({ at: new T.Vector3(x, y, z).applyMatrix4(parent.matrixWorld), size, color: new T.Color(color) });
  };

  // ------------------------------------------------------------ lettering and pictures

  /** Lettering painted on a canvas. */
  const sign = (text: string, w: number, h: number, bg: string, fg: string, upright = false) => {
    const c = document.createElement("canvas");
    const [long, short] = upright ? [h, w] : [w, h];
    c.width = 1024;
    c.height = Math.round((1024 * short) / long);
    const x = c.getContext("2d")!;
    x.fillStyle = bg;
    x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = fg;
    x.globalAlpha = 0.55;
    x.lineWidth = Math.max(3, c.height * 0.025);
    const inset = c.height * 0.075;
    x.strokeRect(inset, inset, c.width - inset * 2, c.height - inset * 2);
    x.globalAlpha = 1;
    x.fillStyle = fg;
    x.textAlign = "center";
    x.textBaseline = "alphabetic";
    x.font = `100px ${font.sign}`;
    const probe = x.measureText(text);
    const tall = probe.actualBoundingBoxAscent + probe.actualBoundingBoxDescent;
    const size = Math.min((c.width * 88) / probe.width, (c.height * 70) / tall);
    x.font = `${size}px ${font.sign}`;
    const box = x.measureText(text);
    x.fillText(text, c.width / 2, c.height / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new T.MeshBasicMaterial({ map: t, toneMapped: false });
    lamps.push({ m, on: new T.Color(0xffffff), off: new T.Color(0xe2d2c2), from: 0.1 });
    const s = new T.Mesh(new T.PlaneGeometry(long, short), m);
    if (upright) s.rotation.z = -Math.PI / 2;
    s.userData.keep = true;
    return s;
  };

  /** A picture from the site, through the Next.js image optimizer. `late` ones never hold up the opening. */
  const screen = (src: string, w: number, ratio = 1.6, late = false, px = small ? 828 : 1200) => {
    const m = new T.MeshBasicMaterial({ toneMapped: false, color: late ? 0xf1e8da : 0xffffff });
    const load = () =>
      loader
        .loadAsync(`/_next/image?url=${encodeURIComponent(src)}&w=${px}&q=75`)
        .then((t) => {
          t.colorSpace = T.SRGBColorSpace;
          t.anisotropy = 8;
          m.map = t;
          m.needsUpdate = true;
        })
        .catch(() => {});
    if (late) waiting.push(load);
    else first.push(load());
    lamps.push({ m, on: new T.Color(0xffffff), off: new T.Color(0xe8ded4), from: 0 });
    const s = new T.Mesh(new T.PlaneGeometry(w, w / ratio), m);
    s.userData.keep = true;
    return s;
  };

  // ------------------------------------------------------------ architecture

  type Win = {
    arch?: boolean;
    shutters?: number;
    balcony?: "iron" | "stone";
    laundry?: boolean;
    cooler?: boolean;
    frame?: number;
    trim?: number;
    flowers?: boolean;
  };
  /** A window set into a wall whose face is at z. x is its centre, y its sill. */
  const win = (g: Parent, x: number, y: number, z: number, w: number, h: number, o: Win = {}) => {
    const trim = o.trim ?? C.cream;
    const frame = paint(o.frame ?? C.woodDark, "wood");
    const pane = glass();
    box(g, w + 0.34, h + 0.2, 0.1, trim, x, y - 0.06, z + 0.02);
    box(g, w, h, 0.08, pane, x, y, z + 0.07, false);
    for (const s of [-1, 1]) box(g, 0.08, h, 0.1, frame, x + (s * (w - 0.08)) / 2, y, z + 0.11);
    box(g, w, 0.08, 0.1, frame, x, y, z + 0.11);
    box(g, w, 0.08, 0.1, frame, x, y + h - 0.08, z + 0.11);
    box(g, 0.06, h, 0.08, frame, x, y, z + 0.12);
    box(g, w, 0.055, 0.08, frame, x, y + h * 0.62, z + 0.12);
    box(g, w + 0.52, 0.13, 0.36, trim, x, y - 0.17, z + 0.12);
    if (o.arch) {
      const half = new T.CylinderGeometry(w / 2, w / 2, 0.08, 20, 1, false, -Math.PI / 2, Math.PI);
      mesh(g, half, pane, x, y + h, z + 0.07, false).rotation.x = -Math.PI / 2;
      mesh(g, new T.TorusGeometry(w / 2 + 0.1, 0.1, 6, 18, Math.PI), trim, x, y + h, z + 0.07);
      mesh(g, new T.TorusGeometry(w / 2 - 0.04, 0.045, 6, 18, Math.PI), frame, x, y + h, z + 0.13);
      for (const a of [0.25, 0.5, 0.75]) {
        const ray = box(g, 0.05, w / 2, 0.07, frame, x, y + h, z + 0.12);
        ray.position.x = x + Math.cos(a * Math.PI) * (w / 4);
        ray.position.y = y + h + Math.sin(a * Math.PI) * (w / 4);
        ray.rotation.z = a * Math.PI - Math.PI / 2;
      }
      box(g, 0.24, 0.34, 0.26, trim, x, y + h + w / 2 - 0.04, z + 0.08);
    } else {
      box(g, w + 0.46, 0.18, 0.26, trim, x, y + h + 0.06, z + 0.08);
      box(g, w + 0.62, 0.07, 0.34, trim, x, y + h + 0.24, z + 0.1);
    }
    if (o.shutters !== undefined) {
      const leaf = paint(o.shutters, "wood");
      for (const s of [-1, 1]) {
        const sx = x + s * (w / 2 + w * 0.26 + 0.06);
        box(g, w * 0.5, h, 0.08, leaf, sx, y, z + 0.1);
        for (let i = 0; i < 7; i++) box(g, w * 0.38, 0.05, 0.05, leaf, sx, y + h * (0.1 + i * 0.125), z + 0.16);
      }
    }
    if (o.balcony) balcony(g, x, y - 0.2, z, w + 1.1, o.balcony, o.laundry);
    if (o.flowers) {
      box(g, w * 0.9, 0.22, 0.26, paint(C.clay, "brick"), x, y - 0.04, z + 0.32);
      for (let i = 0; i < 6; i++)
        ball(g, 0.11 + rand() * 0.05, i % 2 ? C.leaf : pick([0xe9667a, C.gold, 0xf4a3b4]), x - w * 0.38 + i * w * 0.15, y + 0.24 + rand() * 0.08, z + 0.34);
    }
    if (o.cooler) {
      box(g, 0.86, 0.56, 0.42, C.stone, x + w / 2 + 0.75, y - 0.1, z + 0.24);
      mesh(g, new T.CylinderGeometry(0.21, 0.21, 0.04, 16), C.ink, x + w / 2 + 0.66, y + 0.18, z + 0.46).rotation.x = Math.PI / 2;
      for (const d of [-0.28, 0.28]) box(g, 0.05, 0.16, 0.4, C.ink, x + w / 2 + 0.75 + d, y - 0.25, z + 0.22);
    }
  };

  const balcony = (g: Parent, x: number, y: number, z: number, w: number, kind: "iron" | "stone", laundry = false) => {
    const d = 1.05;
    box(g, w, 0.16, d, C.cream, x, y - 0.14, z + d / 2);
    box(g, w + 0.14, 0.07, d + 0.08, C.cream, x, y - 0.2, z + d / 2);
    for (const s of [-1, 1]) {
      box(g, 0.16, 0.42, 0.5, C.cream, x + s * w * 0.36, y - 0.6, z + 0.25);
      box(g, 0.14, 0.22, 0.3, C.cream, x + s * w * 0.36, y - 0.78, z + 0.15);
    }
    if (kind === "iron") {
      const iron = paint(C.ink);
      box(g, w, 0.06, 0.06, iron, x, y + 0.86, z + d - 0.05);
      box(g, w, 0.04, 0.04, iron, x, y + 0.1, z + d - 0.05);
      const n = Math.round(w / 0.2);
      for (let i = 0; i <= n; i++) box(g, 0.035, 0.84, 0.035, iron, x - w / 2 + (i * w) / n, y + 0.02, z + d - 0.05);
      for (const s of [-1, 1]) {
        box(g, 0.05, 0.06, d, iron, x + (s * w) / 2, y + 0.86, z + d / 2);
        for (let i = 1; i < 5; i++) box(g, 0.035, 0.84, 0.035, iron, x + (s * w) / 2, y + 0.02, z + i * 0.2);
      }
      for (let i = 0; i < Math.floor(w / 0.7); i++)
        mesh(g, new T.TorusGeometry(0.13, 0.02, 6, 14), iron, x - w / 2 + 0.5 + i * 0.7, y + 0.5, z + d - 0.05);
    } else {
      box(g, w, 0.14, 0.2, C.cream, x, y + 0.72, z + d - 0.1);
      const n = Math.round(w / 0.34);
      for (let i = 0; i <= n; i++) {
        const px = x - w / 2 + 0.08 + (i * (w - 0.16)) / n;
        tube(g, 0.075, 0.36, C.cream, px, y + 0.02, z + d - 0.1, 8, 0.045);
        tube(g, 0.045, 0.36, C.cream, px, y + 0.37, z + d - 0.1, 8, 0.07);
      }
    }
    plant(g, x - w / 2 + 0.3, y, z + 0.45, 0.55);
    if (laundry) {
      box(g, w, 0.015, 0.015, C.ink, x, y + 1.02, z + d + 0.26);
      const n = Math.floor(w / 0.48);
      for (let i = 0; i < n; i++) {
        const hgt = 0.5 + rand() * 0.45;
        box(g, 0.36, hgt, 0.025, pick([C.white, 0xe9667a, 0x8fc1c9, C.gold, 0xf3b7a0]), x - w / 2 + 0.3 + i * 0.48, y + 1.02 - hgt, z + d + 0.26);
      }
    }
  };

  /** Mashrabiya: the carved wooden bay window of old Cairo. */
  const mashrabiya = (g: Parent, x: number, y: number, z: number, w: number, h: number) => {
    const carved = paint(C.wood, "lattice");
    const dark = paint(C.woodDark, "wood");
    const d = 0.85;
    box(g, w - 0.2, h - 0.2, 0.1, glow(0xffb95e, 0x3a2a26, 0.25), x, y + 0.1, z + d - 0.12, false);
    box(g, w, h, d, carved, x, y, z + d / 2 - 0.02);
    for (const t of [0, 0.36, 0.72, 1]) box(g, w + 0.12, 0.12, d + 0.1, dark, x, y + t * h - 0.06, z + d / 2);
    const n = Math.max(2, Math.round(w / 0.9));
    for (let i = 0; i <= n; i++) box(g, 0.1, h, 0.1, dark, x - w / 2 + (i * w) / n, y, z + d);
    for (let i = 0; i < 4; i++) box(g, w - i * 0.34, 0.14, d - i * 0.19, dark, x, y - 0.2 - i * 0.14, z + (d - i * 0.19) / 2);
    box(g, w + 0.4, 0.12, d + 0.3, dark, x, y + h + 0.06, z + d / 2 + 0.05);
    box(g, w + 0.2, 0.22, d + 0.1, dark, x, y + h + 0.18, z + d / 2);
    halo(g, x, y + h / 2, z + d + 0.2, w * 1.6, 0xff9a3c);
  };

  /** Stepped moulding with small teeth, along the top of a wall. */
  const cornice = (g: Parent, x: number, y: number, z: number, w: number, d: number, c = C.cream) => {
    box(g, w + 0.16, 0.16, d + 0.16, c, x, y, z);
    const n = Math.floor(w / 0.42);
    for (let i = 0; i < n; i++) box(g, 0.18, 0.2, 0.2, c, x - w / 2 + 0.2 + (i * (w - 0.4)) / (n - 1), y + 0.16, z + d / 2 + 0.14);
    box(g, w + 0.5, 0.14, d + 0.5, c, x, y + 0.36, z);
    box(g, w + 0.74, 0.12, d + 0.74, c, x, y + 0.5, z);
  };
  /** Larger blocks of stone at the corners and along the foot of a wall. */
  const corners = (g: Parent, x: number, z: number, w: number, d: number, h: number, c = C.cream) => {
    const stone = paint(c, "stone");
    for (const s of [-1, 1])
      for (let i = 0; i < Math.floor(h / 0.62); i++)
        box(g, i % 2 ? 0.46 : 0.7, 0.52, 0.16, stone, x + s * (w / 2 - (i % 2 ? 0.2 : 0.32)), 0.75 + i * 0.62, z + d / 2 + 0.04);
    box(g, w + 0.24, 0.7, d + 0.24, paint(C.sandDark, "stone"), x, 0, z);
    box(g, w + 0.34, 0.1, d + 0.34, stone, x, 0.7, z);
  };

  /** What lives on Cairo roofs: tanks, dishes, sheds, washing and a pigeon tower. */
  const roof = (g: Parent, x: number, y: number, z: number, w: number, tower = false) => {
    for (const s of [-1, 1]) box(g, 0.2, 0.5, 4.6, C.cream, x + s * (w / 2 - 0.1), y, z);
    box(g, w, 0.5, 0.2, C.cream, x, y, z + 2.4);
    const tank = x - w * 0.28;
    for (const a of [-0.45, 0.45]) for (const b of [-0.4, 0.4]) box(g, 0.08, 0.7, 0.08, C.ink, tank + a, y, z + b);
    mesh(g, new T.CylinderGeometry(0.62, 0.62, 1.5, 18), C.blue, tank, y + 1.3, z).rotation.z = Math.PI / 2;
    for (const a of [-0.5, 0, 0.5]) mesh(g, new T.TorusGeometry(0.63, 0.035, 6, 20), C.slate, tank + a, y + 1.3, z).rotation.y = Math.PI / 2;
    const dish = x + w * 0.16;
    tube(g, 0.05, 1, C.ink, dish, y, z + 1.2, 8);
    const bowl = mesh(g, new T.SphereGeometry(0.62, 18, 8, 0, Math.PI * 2, 0, 0.95), C.white, dish, y + 1.1, z + 1.2);
    bowl.rotation.set(-2.2, 0, 0.35);
    (bowl.material as Paint).side = T.DoubleSide;
    if (tower) {
      const px = x + w * 0.32;
      for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) box(g, 0.14, 3, 0.14, paint(C.wood, "wood"), px + a, y, z - 0.6 + b);
      for (let i = 0; i < 4; i++) {
        box(g, 2.2 - i * 0.18, 0.62, 2.2 - i * 0.18, paint(i % 2 ? C.red : C.white, "wood"), px, y + 3 + i * 0.62, z - 0.6);
        for (const a of [-0.5, 0, 0.5]) box(g, 0.2, 0.26, 0.05, C.ink, px + a, y + 3.2 + i * 0.62, z + 0.5 - i * 0.09);
      }
      mesh(g, new T.ConeGeometry(1.5, 1.1, 4), paint(C.wood, "wood"), px, y + 6, z - 0.6).rotation.y = Math.PI / 4;
    } else {
      box(g, 2, 1.7, 1.9, paint(C.sandDark, "brick"), x + w * 0.3, y, z - 1);
      box(g, 2.3, 0.14, 2.2, C.cream, x + w * 0.3, y + 1.7, z - 1);
    }
  };

  /** A door with an arch, panels and a lantern on each side. */
  const door = (g: Parent, x: number, z: number, w: number, h: number, c: number, y = 0.2) => {
    const leaf = paint(c, "wood");
    box(g, w + 0.56, h + 0.1, 0.16, paint(C.cream, "stone"), x, y, z + 0.02);
    mesh(g, new T.CylinderGeometry(w / 2 + 0.28, w / 2 + 0.28, 0.16, 24, 1, false, -Math.PI / 2, Math.PI), paint(C.cream, "stone"), x, y + h, z + 0.02).rotation.x = -Math.PI / 2;
    mesh(g, new T.CylinderGeometry(w / 2, w / 2, 0.14, 24, 1, false, -Math.PI / 2, Math.PI), glow(0xffc877, 0x8a8f92, 0.15), x, y + h, z + 0.07, false).rotation.x = -Math.PI / 2;
    for (const a of [0.25, 0.5, 0.75]) {
      const ray = box(g, 0.05, w / 2, 0.06, leaf, x + Math.cos(a * Math.PI) * (w / 4), 0, z + 0.15);
      ray.position.y = y + h + Math.sin(a * Math.PI) * (w / 4);
      ray.rotation.z = a * Math.PI - Math.PI / 2;
    }
    for (const s of [-1, 1]) {
      box(g, w / 2 - 0.03, h, 0.14, leaf, x + (s * w) / 4, y, z + 0.1);
      for (const t of [0.08, 0.4, 0.7]) box(g, w / 2 - 0.22, h * (t === 0.7 ? 0.22 : 0.24), 0.05, leaf, x + (s * w) / 4, y + h * t, z + 0.19);
      ball(g, 0.05, C.gold, x + s * 0.12, y + h * 0.46, z + 0.22);
    }
    box(g, w + 0.8, 0.16, 0.7, paint(C.cream, "stone"), x, y - 0.14, z + 0.4);
  };

  /** Fanous: the Cairo lantern of coloured glass. */
  const fanous = (g: Parent, x: number, y: number, z: number, s = 1, color = 0xffb04a) => {
    const brass = paint(C.gold);
    mesh(g, new T.CylinderGeometry(0.15 * s, 0.11 * s, 0.34 * s, 6), glow(color, 0xd9a860, 0.05), x, y, z, false);
    mesh(g, new T.ConeGeometry(0.19 * s, 0.2 * s, 6), brass, x, y + 0.27 * s, z);
    mesh(g, new T.CylinderGeometry(0.13 * s, 0.16 * s, 0.07 * s, 6), brass, x, y - 0.2 * s, z);
    mesh(g, new T.TorusGeometry(0.05 * s, 0.012 * s, 6, 10), brass, x, y + 0.4 * s, z);
    halo(g, x, y, z + 0.1, 1.5 * s, color);
  };

  /** A string of bulbs hanging between two points. */
  const bulbs = (g: Parent, a: T.Vector3Tuple, b: T.Vector3Tuple, n: number, sag: number, color = 0xffc869) => {
    const from = new T.Vector3(...a);
    const to = new T.Vector3(...b);
    const mid = from.clone().lerp(to, 0.5);
    mid.y -= sag * 2;
    const curve = new T.QuadraticBezierCurve3(from, mid, to);
    mesh(g, new T.TubeGeometry(curve, 24, 0.018, 4), C.ink, 0, 0, 0, false);
    for (let i = 1; i < n; i++) {
      const p = curve.getPoint(i / n);
      ball(g, 0.085, glow(0xffe2a6, 0xe9d6b8, 0.02), p.x, p.y - 0.1, p.z, false);
      halo(g, p.x, p.y - 0.1, p.z + 0.05, 0.9, color);
    }
  };

  const plant = (g: Parent, x: number, y: number, z: number, s = 1) => {
    tube(g, 0.26 * s, 0.46 * s, paint(C.clay), x, y, z, 14, 0.36 * s);
    tube(g, 0.4 * s, 0.08 * s, paint(C.clay), x, y + 0.42 * s, z, 14);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const leaf = mesh(g, new T.SphereGeometry(0.3 * s, 8, 6), i % 2 ? C.leaf : 0x6b9a58, x + Math.cos(a) * 0.2 * s, y + (0.78 + (i % 3) * 0.14) * s, z + Math.sin(a) * 0.2 * s);
      leaf.scale.set(0.55, 1.25, 0.55);
      leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    }
  };

  // One palm frond: a curved spine with leaflets down both sides.
  const frond = (() => {
    const p: number[] = [];
    const at = (t: number) => new T.Vector3(t * 2.5, 0.62 * Math.sin(t * 2.1) - t * t * 1.5, 0);
    const n = 13;
    for (let i = 0; i < n; i++) {
      const a = at(i / n);
      const b = at((i + 0.75) / n);
      const reach = 0.16 + 0.62 * Math.sin(Math.PI * (0.12 + (i / n) * 0.88));
      for (const s of [-1, 1]) {
        const tip = at(Math.min(1.08, (i + 2.1) / n)).add(new T.Vector3(0, -reach * 0.42, s * reach));
        p.push(...a.toArray(), ...(s > 0 ? tip : b).toArray(), ...(s > 0 ? b : tip).toArray());
        p.push(...a.toArray(), ...(s > 0 ? b : tip).toArray(), ...(s > 0 ? tip : b).toArray());
      }
    }
    const g = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return g;
  })();
  const palm = (parent: Parent, x: number, z: number, h: number, bend: number) => {
    const g = new T.Group();
    g.position.set(x, 0.2, z);
    parent.add(g);
    const n = Math.round(h / 0.34);
    const lean = (t: number) => bend * t * t;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      tube(g, 0.24 - t * 0.09, 0.36, paint(i % 2 ? 0x8a5a3c : 0x76492f, "wood"), lean(t), t * h, 0, 9, 0.3 - t * 0.1);
    }
    for (let i = 0; i < 17; i++) {
      const low = i % 2;
      const f = mesh(g, frond, low ? C.leaf : 0x6d9a55, lean(1), h + 0.15, 0);
      f.rotation.order = "YZX";
      f.rotation.set(0, (i / 17) * Math.PI * 2 * 1.02, low ? -0.35 : 0.28);
      f.scale.setScalar(low ? 0.92 : 1);
    }
    for (let i = 0; i < 9; i++) ball(g, 0.1, 0x9c4a24, lean(1) + Math.cos(i * 2.1) * 0.28, h - 0.2 - (i % 3) * 0.14, Math.sin(i * 2.1) * 0.28);
    // Bed around the foot of the trunk
    tube(g, 0.75, 0.22, paint(C.cream, "stone"), 0, 0, 0, 18);
    tube(g, 0.62, 0.06, 0x6a4630, 0, 0.2, 0, 18);
  };

  const streetLamp = (parent: Parent, x: number, z = 6.35) => {
    const iron = paint(0x27303f);
    tube(parent, 0.24, 0.34, iron, x, 0.2, z, 10, 0.16);
    tube(parent, 0.085, 4.2, iron, x, 0.4, z, 10, 0.06);
    for (const y of [1.2, 3.6]) tube(parent, 0.13, 0.1, iron, x, y, z, 10);
    box(parent, 1.5, 0.07, 0.07, iron, x, 4.4, z);
    for (const s of [-1, 1]) {
      mesh(parent, new T.TorusGeometry(0.28, 0.025, 6, 14, Math.PI), iron, x + s * 0.34, 4.4, z).rotation.z = Math.PI;
      fanous(parent, x + s * 0.72, 4.02, z, 1.35);
    }
    ball(parent, 0.1, C.gold, x, 4.68, z);
  };

  // ------------------------------------------------------------ finishing

  /** Bevels a box, so its edges catch the light. */
  const bevel = (o: T.Mesh) => {
    // Too small to see on a phone, and the costliest part of building the street.
    if (small) return null;
    const { x, y, z } = o.scale;
    const thin = Math.min(x, y, z);
    if (thin < 0.09 || Math.max(x, y, z) < 0.3) return null;
    const g = new RoundedBoxGeometry(x, y, z, 1, Math.min(0.055, thin * 0.24));
    const unscaled = o.matrixWorld.clone().multiply(new T.Matrix4().makeScale(1 / x, 1 / y, 1 / z));
    return g.applyMatrix4(unscaled);
  };

  /** Lays the surface over a part in world metres, and darkens it a little towards the ground. */
  const dress = (g: T.BufferGeometry, tile: number) => {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const tall = Math.max(0.001, max.y - min.y);
    const uv = new Float32Array(p.count * 2);
    const tone = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
      const [u, v] = ay > ax && ay > az ? [x, z] : ax > az ? [z, y] : [x, y];
      uv[i * 2] = u / tile;
      uv[i * 2 + 1] = v / tile;
      const s = (0.8 + 0.2 * T.MathUtils.smoothstep(y, 0.1, 3)) * (0.9 + 0.14 * ((y - min.y) / tall));
      tone.set([s, s * (0.985 + 0.015 * s), s], i * 3);
    }
    g.setAttribute("uv", new T.BufferAttribute(uv, 2));
    g.setAttribute("color", new T.BufferAttribute(tone, 3));
  };

  /** Merges everything that stands still. Objects under a group with userData.live are left alone. */
  const bake = (scene: T.Scene) => {
    if (small) setSurfaceSize(256);
    scene.updateMatrixWorld(true);
    const groups = new Map<string, { m: T.Material; shadow: boolean; parts: T.BufferGeometry[] }>();
    const done: T.Mesh[] = [];
    const walk = (o: T.Object3D) => {
      if (o.userData.live || o.userData.keep) return;
      if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) {
        const m = o.material as T.Material;
        const id = `${m.uuid}${o.castShadow}`;
        const g = groups.get(id) ?? { m, shadow: o.castShadow, parts: [] };
        const shape = o.geometry as T.BufferGeometry;
        const part =
          (m.userData.finish && shape === cube && bevel(o)) ||
          (shape.index ? shape.toNonIndexed() : shape.clone()).applyMatrix4(o.matrixWorld);
        part.deleteAttribute("uv");
        if (m.userData.finish) dress(part, TILE[m.userData.finish as Finish]);
        g.parts.push(part);
        groups.set(id, g);
        done.push(o);
      }
      o.children.forEach(walk);
    };
    scene.children.slice().forEach(walk);
    done.forEach((o) => o.removeFromParent());

    // Things that move keep plain paint: the textured copies expect merged geometry.
    const twins = new Map<T.Material, Paint>();
    scene.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const m = o.material as Paint;
      if (!m.userData?.finish) return;
      let twin = twins.get(m);
      if (!twin) {
        twin = m.clone();
        twin.userData = {};
        m.userData.twin = twin;
        twins.set(m, twin);
      }
      o.material = twin;
    });
    for (const m of paints.values()) {
      m.map = surface(m.userData.finish as Finish);
      m.vertexColors = true;
    }

    for (const g of groups.values()) {
      const merged = new T.Mesh(mergeGeometries(g.parts), g.m);
      merged.castShadow = merged.receiveShadow = g.shadow;
      scene.add(merged);
      g.parts.forEach((p) => p.dispose());
    }
  };

  /** All halos in one draw call. Returns what sets their strength. */
  const light = (scene: T.Scene) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(halos.flatMap((h) => h.at.toArray()), 3));
    g.setAttribute("tint", new T.Float32BufferAttribute(halos.flatMap((h) => h.color.toArray()), 3));
    g.setAttribute("size", new T.Float32BufferAttribute(halos.map((h) => h.size), 1));
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { night: { value: 0 }, scale: { value: 1 } },
      vertexShader: `attribute vec3 tint; attribute float size; uniform float scale; varying vec3 c;
        void main(){ c = tint; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = size * scale / -p.z; }`,
      fragmentShader: `varying vec3 c; uniform float night;
        void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.4); gl_FragColor = vec4(c * a * night * .85, 1.); }`,
    });
    const points = new T.Points(g, m);
    points.frustumCulled = false;
    scene.add(points);
    return m.uniforms;
  };

  return {
    rand, pick, cube, paint, glow, mesh, box, soft, tube, ball, halo, sign, screen,
    win, balcony, mashrabiya, cornice, corners, roof, door, fanous, bulbs, plant, palm, streetLamp,
    bake, light, lamps, small,
    /** Pictures needed before the opening is shown */
    ready: () => Promise.all(first),
    /** Pictures further down the street */
    loadRest: () => Promise.all(waiting.map((load) => load())),
  };
}
