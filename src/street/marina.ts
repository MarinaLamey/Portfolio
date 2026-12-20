import * as T from "three";
import { paintFace, FACE } from "./face";
import { knit } from "./textures";

/**
 * Marina as a small figure. The shapes are sculpted by tools/sculpt-marina.mjs
 * from a photo; here they are unpacked, dressed and brought to life. The engine
 * only says where to be: walking, turning, riding and waving happen here.
 */

type Part = { name: string; v: number; i: number };
type Header = {
  scale: number;
  lines: Record<"strap" | "necklace" | "buttons", T.Vector3Tuple[]>;
  parts: Part[];
};
type Shapes = Record<string, T.BufferGeometry>;

/** Unpacks the model: positions, shading and triangles, all stored as differences. */
async function load(url: string): Promise<{ shapes: Shapes; lines: Header["lines"] }> {
  const packed = (await fetch(url)).body!.pipeThrough(new DecompressionStream("gzip"));
  const data = new Uint8Array(await new Response(packed).arrayBuffer());
  const size = new DataView(data.buffer).getUint32(0, true);
  const head: Header = JSON.parse(new TextDecoder().decode(data.subarray(4, 4 + size)));
  let at = 4 + size;
  const take = (n: number) => data.subarray(at, (at += n));
  const pair = (bytes: Uint8Array, n: number, i: number) => ((bytes[i] | (bytes[n + i] << 8)) << 16) >> 16;

  const shapes: Shapes = {};
  for (const part of head.parts) {
    const n = part.v;
    const p = take(n * 6);
    const c = take(n * 3);
    const t = take(part.i * 2);
    const position = new Float32Array(n * 3);
    const color = new Float32Array(n * 3);
    for (let q = 0; q < 3; q++) {
      let place = 0;
      let shade = 0;
      for (let i = 0; i < n; i++) {
        place += pair(p, n * 3, q * n + i);
        shade = (shade + c[q * n + i]) & 255;
        position[i * 3 + q] = place / head.scale;
        color[i * 3 + q] = Math.pow(shade / 255, 2.2);
      }
    }
    const index = new Uint16Array(part.i);
    let next = 0;
    for (let i = 0; i < part.i; i++) {
      index[i] = next - (pair(t, part.i, i) & 65535);
      if (index[i] === next) next++;
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(position, 3));
    g.setAttribute("color", new T.BufferAttribute(color, 3));
    g.setIndex(new T.BufferAttribute(index, 1));
    g.computeVertexNormals();
    shapes[part.name] = g;
  }
  return { shapes, lines: head.lines };
}

/** Looks straight at the face: the painting is laid on from the front. */
function projectFace(g: T.BufferGeometry) {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) - FACE.left) / FACE.size;
    uv[i * 2 + 1] = (p.getY(i) - FACE.bottom) / FACE.size;
  }
  return g.setAttribute("uv", new T.BufferAttribute(uv, 2));
}

/** Lets light fall on the face as on an egg, so lamps never carve hard shadows around the nose. */
function soften(g: T.BufferGeometry) {
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const a = new T.Vector3();
  const b = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    a.fromBufferAttribute(p, i);
    b.set(a.x, (a.y - 0.26) * 0.7, a.z + 0.1).normalize();
    a.fromBufferAttribute(n, i).lerp(b, a.y > 0 ? 0.78 : 0.3).normalize();
    n.setXYZ(i, a.x, a.y, a.z);
  }
  return g;
}

/** Wraps knitted cloth around an upright shape. */
function wrap(g: T.BufferGeometry, round: number, up: number) {
  const open = g.toNonIndexed();
  const p = open.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    const a = [0, 1, 2].map((k) => Math.atan2(p.getX(i + k), p.getZ(i + k)) / (Math.PI * 2));
    // Triangles across the seam at the back keep to one side of it
    if (Math.max(...a) - Math.min(...a) > 0.5) for (let k = 0; k < 3; k++) if (a[k] < 0) a[k] += 1;
    for (let k = 0; k < 3; k++) uv.set([a[k] * round, p.getY(i + k) * up], (i + k) * 2);
  }
  return open.setAttribute("uv", new T.BufferAttribute(uv, 2));
}

export function createMarina(scene: T.Scene) {
  const root = new T.Group();
  root.visible = false;
  scene.add(root);
  const body = new T.Group();
  const chest = new T.Group();
  const head = new T.Group();
  const hipL = new T.Group();
  const hipR = new T.Group();
  const limb = () => {
    const shoulder = new T.Group();
    const elbow = new T.Group();
    elbow.position.y = -0.27;
    shoulder.add(elbow);
    return { shoulder, elbow };
  };
  const left = limb();
  const right = limb();
  root.add(body);
  body.add(chest, hipL, hipR);
  chest.add(head, left.shoulder, right.shoulder);
  head.position.set(0, 1.505, 0.005);
  hipL.position.set(-0.098, 0.862, 0);
  hipR.position.set(0.098, 0.862, 0);
  left.shoulder.position.set(-0.225, 1.385, -0.01);
  right.shoulder.position.set(0.225, 1.385, -0.01);

  const ground = new T.Mesh(
    new T.CircleGeometry(0.42, 28),
    new T.MeshBasicMaterial({ color: 0x1a0d1c, transparent: true, opacity: 0.32, depthWrite: false }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.02;
  root.add(ground);

  const dress = ({ shapes, lines }: Awaited<ReturnType<typeof load>>) => {
    /** A little of its own colour in the shadows keeps cloth and skin alive at night. */
    const cloth = (color: number, rough: number, own = 0.1) =>
      new T.MeshStandardMaterial({ color, roughness: rough, vertexColors: true, emissive: color, emissiveIntensity: own });
    const painted = paintFace();
    const M = {
      skin: new T.MeshStandardMaterial({ color: 0xb98a6b, roughness: 0.75, vertexColors: true, emissive: 0xe9ae87, emissiveIntensity: 0.3 }),
      face: new T.MeshStandardMaterial({ map: painted, color: 0xc9c9c9, roughness: 0.75, vertexColors: true, emissive: 0xffffff, emissiveMap: painted, emissiveIntensity: 0.34 }),
      hair: new T.MeshStandardMaterial({ color: 0xb4a8a4, roughness: 0.62, vertexColors: true, emissive: 0x1c120d, emissiveIntensity: 0.25 }),
      knit: new T.MeshStandardMaterial({ map: knit(), roughness: 0.96, vertexColors: true, side: T.DoubleSide, emissive: 0x5a1526, emissiveIntensity: 0.14 }),
      white: cloth(0xffffff, 0.9, 0.06),
      denim: cloth(0x3b4a6b, 0.92),
      shoe: cloth(0xf6efe4, 0.65, 0.05),
      sole: cloth(0xb98a5e, 0.85),
      gold: new T.MeshStandardMaterial({ color: 0xe8b65a, roughness: 0.28, metalness: 0.5, emissive: 0x7a4d12, emissiveIntensity: 0.55 }),
      rim: new T.MeshStandardMaterial({ color: 0x4a2f26, roughness: 0.4 }),
      silver: new T.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.25, metalness: 0.35, emissive: 0x555049, emissiveIntensity: 0.4 }),
      leather: new T.MeshStandardMaterial({ color: 0x9b6038, roughness: 0.62, emissive: 0x3c2110, emissiveIntensity: 0.3 }),
      lens: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.035, depthWrite: false }),
    };
    const put = (parent: T.Object3D, g: T.BufferGeometry, m: T.Material, at: T.Vector3Tuple = [0, 0, 0]) => {
      const o = new T.Mesh(g, m);
      o.position.set(...at);
      parent.add(o);
      return o;
    };
    const wire = (points: T.Vector3Tuple[], r: number, closed = false) =>
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), closed), points.length * 5, r, 7, closed);

    put(head, projectFace(soften(shapes.face)), M.face);
    put(head, shapes.hair, M.hair);
    put(chest, shapes.neck, M.skin);
    put(chest, shapes.shirt, M.white);
    put(chest, wrap(shapes.cardigan, 9, 7), M.knit);
    put(body, shapes.hips, M.denim);
    for (const hip of [hipL, hipR]) {
      put(hip, shapes.leg, M.denim);
      put(hip, shapes.shoe, M.shoe);
      put(hip, shapes.sole, M.sole);
    }
    const up = wrap(shapes.sleeveUp, 4, 7);
    const low = wrap(shapes.sleeveLow, 4, 7);
    for (const [side, l] of [left, right].entries()) {
      put(l.shoulder, up, M.knit);
      put(l.elbow, low, M.knit);
      put(l.elbow, shapes.hand, M.skin).scale.x = side ? 1 : -1;
    }

    // Round glasses: gold above, darker below
    for (const s of [-1, 1]) {
      const lens = new T.Group();
      lens.position.set(s * 0.12, 0.33, 0.315);
      lens.rotation.y = s * 0.2;
      lens.scale.y = 0.95;
      head.add(lens);
      put(lens, new T.TorusGeometry(0.097, 0.0056, 10, 36, Math.PI), M.gold);
      put(lens, new T.TorusGeometry(0.097, 0.0056, 10, 36, Math.PI), M.rim).rotation.z = Math.PI;
      put(lens, new T.CircleGeometry(0.095, 32), M.lens);
      put(head, wire([[s * 0.209, 0.346, 0.292], [s * 0.224, 0.35, 0.235], [s * 0.25, 0.348, 0.12], [s * 0.27, 0.34, 0.0]], 0.0056), M.gold);
    }
    put(head, wire([[-0.026, 0.345, 0.325], [0, 0.358, 0.335], [0.026, 0.345, 0.325]], 0.006), M.gold);

    // Clover on a chain, silver buttons, and the bag on its strap
    put(chest, wire(lines.necklace, 0.0038), M.gold);
    const [x, y, z] = lines.necklace[4];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leaf = put(chest, new T.SphereGeometry(0.0125, 12, 10), M.gold, [x + Math.cos(a) * 0.0125, y - 0.016 + Math.sin(a) * 0.0125, z + 0.004]);
      leaf.scale.z = 0.5;
    }
    for (const at of lines.buttons) {
      const button = put(chest, new T.SphereGeometry(0.0185, 16, 12), M.silver, at);
      button.scale.z = 0.6;
    }
    put(chest, wire(lines.strap, 0.0085, true), M.leather);
    const bag = new T.Group();
    bag.position.set(-0.295, 0.8, 0.045);
    bag.rotation.set(0.04, -1.25, 0.05);
    chest.add(bag);
    const flap = new T.Shape();
    flap.moveTo(-0.1, 0.07);
    flap.quadraticCurveTo(0, 0.095, 0.1, 0.07);
    flap.lineTo(0.108, -0.045);
    flap.quadraticCurveTo(0.1, -0.09, 0.055, -0.092);
    flap.lineTo(-0.055, -0.092);
    flap.quadraticCurveTo(-0.1, -0.09, -0.108, -0.045);
    flap.closePath();
    put(bag, new T.ExtrudeGeometry(flap, { depth: 0.045, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 10 }), M.leather, [0, 0, -0.022]);
    put(bag, new T.TorusGeometry(0.017, 0.004, 8, 18), M.gold, [0, -0.012, 0.04]);
    root.visible = true;
  };
  root.scale.setScalar(1.16);

  let turn = 0;
  let stride = 0;
  let wave = 0;
  const last = new T.Vector3();

  return {
    root,
    /** Fetches the model. The street asks for it once it is standing itself. */
    arrive: () =>
      load("/models/marina.bin")
        .then(dress)
        .catch(() => {
          // Old browsers without DecompressionStream simply have no figure on the street.
        }),
    /** Moves to a point. `greet` makes the figure wave when standing; `eye` is where the visitor is. */
    update(time: number, dt: number, to: T.Vector3, greet: boolean, eye: T.Vector3) {
      const speed = dt > 0 ? (to.x - last.x) / dt : 0;
      last.copy(to);
      root.position.copy(to);
      const walking = Math.min(1, Math.abs(speed) / 2);
      const rest = 1 - walking;
      const look = Math.atan2(eye.x - to.x, eye.z - to.z);
      const facing = walking > 0.15 ? Math.sign(speed) * (Math.PI / 2) * 0.84 : look * 0.7;
      turn = dt > 0 ? turn + (facing - turn) * (1 - Math.exp(-9 * dt)) : facing;
      root.rotation.y = turn;
      stride += Math.min(Math.abs(speed) * 1.5, 13) * dt;
      const swing = Math.sin(stride) * walking;
      const breath = Math.sin(time * 1.7);

      // Standing: weight on one leg, the other a little to the side
      body.rotation.z = rest * 0.022;
      body.position.set(rest * 0.012, Math.abs(swing) * 0.035 + breath * 0.0025, 0);
      hipL.rotation.set(swing * 0.62, rest * -0.22, rest * -0.075);
      hipR.rotation.set(-swing * 0.62, rest * 0.12, rest * -0.01);
      chest.rotation.set(0, swing * 0.07, rest * -0.032);

      wave += ((greet && walking < 0.1 ? 1 : 0) - wave) * (dt > 0 ? 1 - Math.exp(-5 * dt) : 1);
      left.shoulder.rotation.set(-swing * 0.5 + rest * 0.04, 0, -0.16);
      left.elbow.rotation.set(-0.2 - walking * 0.25, 0, 0.1);
      const calm = 1 - wave;
      right.shoulder.rotation.set(swing * 0.5 * calm - wave * 0.62, 0, 0.16 * calm + wave * 0.72);
      right.elbow.rotation.set((-0.2 - walking * 0.25) * calm, 0, -0.1 * calm + wave * (1.95 + Math.sin(time * 6.5) * 0.24));

      head.rotation.set(
        breath * 0.008,
        (Math.sin(time * 0.6) * 0.09 + look * 0.22) * rest,
        rest * 0.045 + Math.sin(time * 0.9) * 0.018,
      );
    },
    /** Takes a place at once, without walking there. */
    jump(to: T.Vector3) {
      last.copy(to);
    },
  };
}
