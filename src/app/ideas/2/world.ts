import * as T from "three";

/** Everything on the street is built here from simple shapes; only the three screenshots are downloaded. */

const C = {
  sand: 0xe9b98a,
  sandDark: 0xc98f63,
  clay: 0xb5573a,
  cream: 0xf7e3c4,
  teal: 0x2f7f86,
  plum: 0x4a1f3d,
  wine: 0x7d1830,
  gold: 0xffc65c,
  wood: 0x7a4a30,
  leaf: 0x4f7d4c,
  road: 0x5b4152,
  walk: 0xdca47c,
  slate: 0x33405e,
  white: 0xfff6e8,
};

type Stop = {
  at: number;
  pos: [number, number, number];
  look: [number, number, number];
  night: number;
  /** Centre of the building. Wide screens keep it to the right of the text, narrow ones in the middle. */
  mid: number;
  /** 1 when a caption covers the bottom of the screen */
  cap: number;
};

/** The walk: where the camera stands, what it looks at and how dark it is. */
const path: Stop[] = [
  { at: 0, pos: [-7, 7.5, 33], look: [13, 8.2, 0], night: 0, mid: 14, cap: 0 },
  { at: 0.2, pos: [-6.5, 3.8, 21.5], look: [-3.9, 2.5, 0], night: 0.12, mid: 0, cap: 1 },
  { at: 0.31, pos: [-3.6, 3.7, 20.5], look: [-3.4, 2.5, 0], night: 0.2, mid: 0, cap: 1 },
  { at: 0.47, pos: [10, 4, 27], look: [13, 4.2, 0], night: 0.62, mid: 18, cap: 1 },
  { at: 0.58, pos: [14, 4.2, 26], look: [13.4, 4.2, 0], night: 0.74, mid: 18, cap: 1 },
  { at: 0.74, pos: [28, 5.6, 29], look: [31, 5.6, 0], night: 0.94, mid: 36.5, cap: 1 },
  { at: 0.84, pos: [32, 5.8, 28], look: [31.4, 5.6, 0], night: 1, mid: 36.5, cap: 1 },
  { at: 1, pos: [21, 10, 42], look: [22, 13.5, -10], night: 1, mid: 25, cap: 0 },
];

const smooth = T.MathUtils.smoothstep;
const lerp = T.MathUtils.lerp;
const clamp = T.MathUtils.clamp;

export function buildWorld(
  canvas: HTMLCanvasElement,
  section: HTMLElement,
  font: string,
  onStop: (n: number) => void,
  onReady: () => void,
) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = innerWidth < 760;
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch {
    return;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new T.Scene();
  const fog = new T.Fog(0xf2a56b, 38, 120);
  scene.fog = fog;
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 300);

  // ---------- helpers
  const cube = new T.BoxGeometry(1, 1, 1);
  const paints = new Map<number, T.MeshLambertMaterial>();
  const paint = (c: number) => {
    let m = paints.get(c);
    if (!m) paints.set(c, (m = new T.MeshLambertMaterial({ color: c })));
    return m;
  };
  /** Surfaces that change colour as night falls: windows, signs, the skyline. */
  const lamps: { m: T.MeshBasicMaterial; on: T.Color; off: T.Color; from: number }[] = [];
  const glow = (on: number, off: number, from = 0.15) => {
    const m = new T.MeshBasicMaterial({ color: off, toneMapped: false });
    lamps.push({ m, on: new T.Color(on), off: new T.Color(off), from });
    return m;
  };
  const mesh = (parent: T.Object3D, g: T.BufferGeometry, m: number | T.Material, x: number, y: number, z: number) => {
    const b = new T.Mesh(g, typeof m === "number" ? paint(m) : m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    parent.add(b);
    return b;
  };
  /** A box standing on y. */
  const box = (
    parent: T.Object3D,
    w: number,
    h: number,
    d: number,
    m: number | T.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const b = mesh(parent, cube, m, x, y + h / 2, z);
    b.scale.set(w, h, d);
    return b;
  };
  const sign = (text: string, w: number, h: number, bg: string, fg: string, vertical = false) => {
    const c = document.createElement("canvas");
    c.width = vertical ? Math.round((1024 * w) / h) : 1024;
    c.height = vertical ? 1024 : Math.round((1024 * h) / w);
    const x = c.getContext("2d")!;
    x.fillStyle = bg;
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = fg;
    x.textAlign = "center";
    x.textBaseline = "middle";
    if (vertical) {
      const step = c.height / (text.length + 0.4);
      x.font = `800 ${Math.min(step * 0.95, c.width * 0.9)}px ${font}`;
      [...text].forEach((ch, i) => x.fillText(ch, c.width / 2, step * (i + 0.72)));
    } else {
      x.font = `700 100px ${font}`;
      const size = Math.min((c.width * 88) / x.measureText(text).width, c.height * 0.72);
      x.font = `700 ${size}px ${font}`;
      x.fillText(text, c.width / 2, c.height / 2 + size * 0.04);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new T.MeshBasicMaterial({ map: t, toneMapped: false });
    lamps.push({ m, on: new T.Color(0xffffff), off: new T.Color(0xe2d2c2), from: 0.1 });
    return new T.Mesh(new T.PlaneGeometry(w, h), m);
  };
  const loads: Promise<unknown>[] = [];
  const loader = new T.TextureLoader();
  const screen = (src: string, w: number, ratio = 1.6) => {
    const m = new T.MeshBasicMaterial({ toneMapped: false });
    loads.push(
      loader
        .loadAsync(`/_next/image?url=${encodeURIComponent(src)}&w=${small ? 828 : 1200}&q=75`)
        .then((t) => {
          t.colorSpace = T.SRGBColorSpace;
          t.anisotropy = 8;
          m.map = t;
          m.needsUpdate = true;
        })
        .catch(() => {}),
    );
    lamps.push({ m, on: new T.Color(0xffffff), off: new T.Color(0xe8ded4), from: 0 });
    return new T.Mesh(new T.PlaneGeometry(w, w / ratio), m);
  };
  const windows = (
    parent: T.Object3D,
    cols: number,
    rows: number,
    x0: number,
    y0: number,
    dx: number,
    dy: number,
    z: number,
    w: number,
    h: number,
  ) => {
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        const lit = rand() > 0.4;
        const x = x0 + c * dx;
        const y = y0 + r * dy;
        box(parent, w, h, 0.12, lit ? glow(0xffcf7d, 0x7d5b5c, 0.2 + rand() * 0.45) : 0x5c4456, x, y, z);
        box(parent, w + 0.24, 0.12, 0.3, C.cream, x, y - 0.14, z);
      }
  };

  // ---------- sky, sun, stars
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { night: { value: 0 } },
    vertexShader:
      "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 p; uniform float night;
      void main(){
        float h = clamp(p.y * 1.7 + .04, 0., 1.);
        vec3 day = mix(vec3(1., .62, .36), mix(vec3(.96, .62, .52), vec3(.36, .5, .66), smoothstep(.25, 1., h)), smoothstep(0., .45, h));
        vec3 dark = mix(vec3(.36, .2, .36), vec3(.035, .05, .14), smoothstep(0., .5, h));
        gl_FragColor = vec4(mix(day, dark, night), 1.);
      }`,
  });
  scene.add(new T.Mesh(new T.SphereGeometry(200, 32, 20), sky));

  const dots: number[] = [];
  for (let i = 0; i < 700; i++) {
    const a = rand() * Math.PI * 2;
    const y = 0.06 + rand() * 0.93;
    const r = Math.sqrt(1 - y * y);
    dots.push(Math.cos(a) * r * 180, y * 180, Math.sin(a) * r * 180);
  }
  const starMat = new T.PointsMaterial({
    color: 0xfff1d6,
    size: small ? 3 : 2.4,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    fog: false,
  });
  scene.add(new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(dots, 3)), starMat));

  const sun = new T.Mesh(
    new T.CircleGeometry(9, 48),
    new T.MeshBasicMaterial({ color: 0xffe6b0, fog: false, toneMapped: false }),
  );
  sun.position.set(58, 14, -150);
  scene.add(sun);

  // The guiding star, "negm": two crossed squares.
  const negm = new T.Group();
  const gold = new T.MeshBasicMaterial({ color: 0xffd98a, fog: false, toneMapped: false, transparent: true });
  for (const a of [0, Math.PI / 4]) {
    const s = new T.Mesh(new T.PlaneGeometry(5, 5), gold);
    s.rotation.z = a;
    negm.add(s);
  }
  negm.position.set(small ? 40 : 53, 46, -90);
  scene.add(negm);

  const hemi = new T.HemisphereLight(0xffe0c2, 0x8a5a5a, 1.5);
  const key = new T.DirectionalLight(0xffc28a, 3.1);
  key.position.set(-26, 26, 34);
  key.target.position.set(20, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -44, right: 44, top: 30, bottom: -24, near: 1, far: 110 });
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.05;
  scene.add(hemi, key, key.target);

  const pools: { light: T.PointLight; power: number }[] = [];
  const pool = (x: number, y: number, z: number, color: number, power: number) => {
    const light = new T.PointLight(color, 0, 18, 1.6);
    light.position.set(x, y, z);
    pools.push({ light, power });
    scene.add(light);
  };
  pool(0.5, 3.2, 7, 0xffc27a, 60);
  pool(18, 4.5, 8, 0xff9a6a, 95);
  pool(36.5, 4, 7, 0xa9c4ff, 70);

  // ---------- ground and distance
  const ground = mesh(scene, new T.PlaneGeometry(400, 260), 0xd9a077, 20, -0.02, -60);
  ground.rotation.x = -Math.PI / 2;
  box(scene, 190, 0.04, 7.5, C.road, 20, 0, 10.6);
  box(scene, 190, 0.22, 4.4, C.walk, 20, 0, 4.7);
  box(scene, 190, 0.24, 0.3, C.cream, 20, 0, 6.95);
  box(scene, 190, 0.22, 60, C.walk, 20, 0, 44.4);
  for (let i = -12; i < 26; i++) box(scene, 1.6, 0.03, 0.16, C.cream, i * 4, 0.03, 10.6);

  const far = glow(0x2a1c3a, 0xd68a6b, 0);
  for (const [x, z, s] of [
    [-18, -84, 20],
    [8, -96, 27],
    [-42, -92, 14],
  ]) {
    const p = new T.Mesh(new T.ConeGeometry(s * 0.95, s, 4), far);
    p.position.set(x, s / 2 - 0.5, z);
    p.rotation.y = Math.PI / 4;
    scene.add(p);
  }
  const near = glow(0x1f1530, 0xc27860, 0);
  const flat = (g: T.BufferGeometry, x: number, y: number, z: number) => {
    const b = new T.Mesh(g, near);
    b.position.set(x, y, z);
    scene.add(b);
    return b;
  };
  for (let i = 0; i < 34; i++) {
    const h = 4 + rand() * 8;
    flat(cube, -50 + i * 4.4, h / 2, -34 - rand() * 14).scale.set(3 + rand() * 4, h, 4);
  }
  for (const [x, z] of [
    [-9, -30],
    [28, -32],
    [58, -34],
  ]) {
    flat(new T.CylinderGeometry(0.9, 1.2, 14, 8), x, 7, z);
    flat(new T.CylinderGeometry(1.4, 1.4, 0.5, 8), x, 14.2, z);
    flat(new T.CylinderGeometry(0.6, 0.7, 5, 8), x, 17, z);
    flat(new T.SphereGeometry(0.95, 10, 8), x, 20.1, z);
    flat(new T.ConeGeometry(0.18, 2, 6), x, 21.8, z);
    flat(new T.SphereGeometry(4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), x + 7, 9, z);
    flat(cube, x + 7, 4.5, z).scale.set(10, 9, 8);
  }

  // ---------- 1. the shop
  const shop = new T.Group();
  scene.add(shop);
  box(shop, 11, 7.6, 7, C.sand, 0, 0, -0.6);
  box(shop, 11.6, 0.5, 7.6, C.cream, 0, 7.6, -0.6);
  box(shop, 7, 2.4, 4, C.sandDark, -1.4, 8.1, -1.4);
  windows(shop, 4, 1, -3.6, 5.75, 2.4, 1, 2.95, 1.1, 1.2);
  box(shop, 6.5, 4, 0.3, C.clay, -1.5, 0.25, 2.95);
  const shopScreen = screen("/images/work/n-negm-product-desktop.jpg", 5.9);
  shopScreen.position.set(-1.5, 2.28, 3.14);
  shop.add(shopScreen);
  box(shop, 2.2, 3.6, 0.2, C.teal, 3.7, 0.2, 2.98);
  box(shop, 1.5, 2.3, 0.1, glow(0xffdca0, 0x8fb5b3), 3.7, 1.2, 3.1);
  box(shop, 9, 1.2, 0.25, C.wine, 0, 4.42, 3.05);
  const shopSign = sign("N-Negm Cartilla", 8.6, 0.95, "#8c1f2d", "#ffe7c9");
  shopSign.position.set(0, 5.02, 3.2);
  shop.add(shopSign);
  for (let i = 0; i < 14; i++) {
    const s = box(shop, 0.74, 0.1, 1.5, i % 2 ? C.white : 0xc8394a, -4.8 + i * 0.74, 4.2, 3.75);
    s.rotation.x = 0.3;
  }
  [0xe9667a, 0xf3c15f, 0x7fb3a8, 0xf0a06a, 0xb24a63, 0xfbe3c8].forEach((c, i) =>
    box(shop, 0.62, 0.55, 0.62, c, 4.9 + (i % 3) * 0.7, 0.22 + (i > 2 ? 0.55 : 0), 3.9),
  );

  // ---------- 2. the cinema
  const cinema = new T.Group();
  cinema.position.x = 18;
  scene.add(cinema);
  box(cinema, 15, 10.5, 9, C.wine, 0, 0, -1.6);
  box(cinema, 15.6, 0.6, 9.6, C.gold, 0, 10.5, -1.6);
  for (const x of [-6.8, -4.9, 4.9, 6.8]) box(cinema, 0.6, 10.5, 0.5, 0x9c2640, x, 0, 3);
  box(cinema, 8.7, 5.5, 0.35, 0x1c0a14, 0, 3.4, 2.95);
  const film = screen("/images/work/negmcinema-home-desktop.jpg", 8.1);
  film.position.set(0, 6.15, 3.16);
  cinema.add(film);
  box(cinema, 13.4, 0.95, 3, C.gold, 0, 2.35, 4.3);
  const marquee = sign("NegmCinema: now showing", 13, 0.82, "#fff3d9", "#6d1226");
  marquee.position.set(0, 2.83, 5.82);
  cinema.add(marquee);
  for (const x of [-2.7, -0.9, 0.9, 2.7]) {
    box(cinema, 1.5, 2.1, 0.15, glow(0xffc27a, 0x7a3a38), x, 0.22, 3);
    box(cinema, 0.08, 2.1, 0.22, C.gold, x, 0.22, 3.05);
  }
  box(cinema, 3.4, 0.05, 3.9, 0xd22c40, 0, 0.22, 5);
  box(cinema, 1.9, 6.4, 0.5, C.gold, 8.6, 4.4, 3.5);
  const blade = sign("NEGM", 1.65, 6.1, "#c22538", "#ffe9bf", true);
  blade.position.set(8.6, 7.6, 3.78);
  cinema.add(blade);
  const spots: [number, number, number][] = [];
  for (let i = 0; i <= 30; i++) for (const y of [2.38, 3.28]) spots.push([-6.6 + i * 0.44, y, 5.88]);
  for (let i = 0; i <= 14; i++) for (const x of [7.7, 9.5]) spots.push([x, 4.5 + i * 0.443, 3.82]);
  const bulbs = new T.InstancedMesh(
    new T.SphereGeometry(0.1, 8, 6),
    new T.MeshBasicMaterial({ toneMapped: false }),
    spots.length,
  );
  const m4 = new T.Matrix4();
  spots.forEach((p, i) => bulbs.setMatrixAt(i, m4.makeTranslation(...p)));
  cinema.add(bulbs);

  // ---------- 3. the studio with the board
  const studio = new T.Group();
  studio.position.x = 36.5;
  scene.add(studio);
  box(studio, 13, 14.5, 8, 0x8fa6b8, 0, 0, -1.2);
  box(studio, 13.6, 0.5, 8.6, C.cream, 0, 14.5, -1.2);
  box(studio, 13.3, 0.3, 0.6, C.cream, 0, 9.2, 2.9);
  windows(studio, 5, 2, -4.8, 10.1, 2.4, 2.1, 2.85, 1.5, 1.3);
  box(studio, 11.2, 7.1, 0.35, C.slate, 0, 1.6, 2.9);
  const board = screen("/images/work/kanban-board-desktop.jpg", 10.6);
  board.position.set(0, 5.15, 3.1);
  studio.add(board);
  // Marina, above the rooftops
  for (const x of [-1.5, 1.5]) box(studio, 0.16, 1.4, 0.16, C.slate, x, 15, -0.4);
  box(studio, 5.2, 6.4, 0.3, C.cream, 0, 16, -0.4);
  const face = screen("/images/marina-portrait-v2.jpg", 4.8, 0.8);
  face.position.set(0, 19.2, -0.23);
  studio.add(face);

  // Cards climb from the pavement on to the board and settle in the columns.
  const cards = [0xff6b5e, 0xffc65c, 0x7fd0c0, 0xfff6e8].map((c, i) => {
    const m = new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.3 });
    const card = box(studio, 1.9, 1.05, 0.16, m, -3.8 + i * 2.5, 0, 4);
    card.castShadow = false;
    return card;
  });

  // ---------- neighbours, so the street feels lived in
  const side = (x: number, w: number, h: number, c: number) => {
    const g = new T.Group();
    g.position.x = x;
    scene.add(g);
    box(g, w, h, 7, c, 0, 0, -1.4);
    box(g, w + 0.5, 0.4, 7.5, C.cream, 0, h, -1.4);
    const cols = Math.max(1, Math.floor(w / 2.4));
    windows(g, cols, Math.floor((h - 2) / 2.2), (-(cols - 1) * 2.4) / 2, 2.6, 2.4, 2.2, 2.15, 1.1, 1.2);
    box(g, 1.3, 2.1, 0.15, C.teal, 0, 0.2, 2.12);
  };
  side(-10.6, 9, 9.5, 0xd98e6c);
  side(-20.6, 10, 6.5, C.cream);
  side(-31, 10, 11, C.sandDark);
  side(8, 3.9, 9, 0xd49a70);
  side(28.2, 2.9, 7.6, C.cream);
  side(48.4, 10, 9, 0xd98e6c);
  side(59.5, 11, 12, C.sandDark);
  side(71, 11, 7.6, C.cream);

  const palm = (x: number, z: number, h: number, bend: number) => {
    const g = new T.Group();
    for (let i = 0; i < 7; i++) {
      const y = (h / 7) * (i + 0.5);
      mesh(g, new T.CylinderGeometry(0.16, 0.2, h / 7 + 0.05, 7), C.wood, Math.sin(i / 7) * bend, y, 0);
    }
    for (let i = 0; i < 9; i++) {
      const arm = new T.Group();
      for (let k = 0; k < 3; k++) {
        const l = box(arm, 1, 0.07, 0.42 - k * 0.1, C.leaf, 0.5 + k * 0.85, -k * k * 0.22, 0);
        l.rotation.z = -0.15 - k * 0.32;
      }
      arm.rotation.y = (i / 9) * Math.PI * 2;
      arm.position.set(Math.sin(1) * bend, h, 0);
      g.add(arm);
    }
    g.position.set(x, 0.2, z);
    scene.add(g);
  };
  palm(-7.2, 5.4, 6.8, 0.6);
  palm(8.6, 5.6, 5.6, -0.4);
  palm(28.2, 5.5, 6.4, 0.5);
  palm(45, 5.5, 7.4, -0.6);
  palm(54, 5.4, 6, 0.3);
  for (const x of [-12, 6.9, 29.4, 46.8]) {
    box(scene, 0.14, 4.6, 0.14, C.slate, x, 0.2, 6.4);
    box(scene, 0.9, 0.12, 0.14, C.slate, x + 0.35, 4.7, 6.4);
    mesh(scene, new T.SphereGeometry(0.24, 12, 10), glow(0xffe0a0, 0xf6e6cf), x + 0.75, 4.55, 6.4);
  }

  // A microbus, as on every street in Cairo
  const bus = new T.Group();
  scene.add(bus);
  box(bus, 4.6, 1.5, 1.9, C.white, 0, 0.45, 0);
  box(bus, 4.1, 0.95, 1.8, glow(0xffd58f, 0x6f8c96, 0.3), -0.15, 1.2, 0.08);
  box(bus, 4.5, 0.25, 1.9, C.white, -0.05, 2.1, 0);
  box(bus, 4.65, 0.3, 1.95, C.teal, 0, 0.75, 0);
  for (const x of [-1.4, -0.4, 0.6, 1.6]) box(bus, 0.12, 0.95, 1.95, C.white, x, 1.2, 0.02);
  for (const x of [-1.4, 1.4])
    for (const z of [-0.9, 0.9])
      mesh(bus, new T.CylinderGeometry(0.42, 0.42, 0.25, 14), 0x2a2030, x, 0.42, z).rotation.x = Math.PI / 2;
  for (const z of [-0.6, 0.6]) box(bus, 0.08, 0.25, 0.35, glow(0xfff2c8, 0xd8ccb8, 0.1), 2.33, 0.75, z);
  bus.position.z = 10.2;
  bus.traverse((o) => (o.castShadow = false));

  // A cat on the shop roof
  const cat = new T.Group();
  const fur = 0x2b1a24;
  box(cat, 0.75, 0.38, 0.32, fur, 0, 0.2, 0);
  box(cat, 0.34, 0.34, 0.34, fur, 0.48, 0.42, 0);
  for (const z of [-0.1, 0.1]) box(cat, 0.1, 0.14, 0.08, fur, 0.48, 0.74, z);
  for (const x of [-0.28, 0.25]) box(cat, 0.1, 0.24, 0.26, fur, x, 0, 0);
  const tail = box(cat, 0.09, 0.6, 0.09, fur, -0.42, 0.4, 0);
  cat.position.set(4.2, 8.1, 2.4);
  cat.scale.setScalar(1.3);
  scene.add(cat);

  // ---------- camera, light and time of day
  const ps = path.map((s) => new T.Vector3(...s.pos));
  const ls = path.map((s) => new T.Vector3(...s.look));
  const pos = new T.Vector3();
  const look = new T.Vector3();
  const tint = new T.Color();
  const fogDay = new T.Color(0xf2a56b);
  const fogNight = new T.Color(0x2b1c3c);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let shown = 0;
  let current = -1;
  let aspect = 1;

  const place = (p: number) => {
    let i = 0;
    while (i < path.length - 2 && p > path[i + 1].at) i++;
    const a = path[i];
    const b = path[i + 1];
    const t = T.MathUtils.smootherstep((p - a.at) / (b.at - a.at), 0, 1);
    pos.lerpVectors(ps[i], ps[i + 1], t);
    look.lerpVectors(ls[i], ls[i + 1], t);
    // On narrow screens step back until the building fits.
    const narrow = clamp((1.3 - aspect) / 0.85, 0, 1);
    const back = lerp(1, 1.62, narrow);
    const cap = lerp(a.cap, b.cap, t);
    const mid = lerp(a.mid, b.mid, t);
    pos.x = lerp(pos.x, mid - (1 - cap) * 12, narrow);
    look.x = lerp(look.x, mid, narrow);
    pos.z *= back;
    pos.x += mouse.x * 1.1;
    pos.y += -mouse.y * 0.5 + (back - 1) * 1.2;
    look.y += narrow * lerp(5, -2.6, cap);
    camera.position.copy(pos);
    camera.lookAt(look);

    const night = lerp(a.night, b.night, t);
    sky.uniforms.night.value = night;
    fog.color.copy(fogDay).lerp(fogNight, night);
    hemi.intensity = lerp(1.5, 0.75, night);
    hemi.color.set(0xffe0c2).lerp(tint.set(0x7c86d6), night);
    hemi.groundColor.set(0x8a5a5a).lerp(tint.set(0x33243f), night);
    key.intensity = lerp(3.1, 0.35, night);
    key.color.set(0xffc28a).lerp(tint.set(0x9fb2ff), night);
    starMat.opacity = smooth(night, 0.4, 0.95);
    gold.opacity = smooth(night, 0.45, 0.9);
    sun.position.y = 14 - night * 46;
    for (const l of pools) l.light.intensity = l.power * smooth(night, 0.05, 0.6);
    for (const l of lamps) l.m.color.copy(l.off).lerp(l.on, smooth(night, l.from, l.from + 0.3));

    const s = p < 0.1 ? 0 : p < 0.38 ? 1 : p < 0.65 ? 2 : p < 0.91 ? 3 : 4;
    if (s !== current) {
      current = s;
      onStop(s);
    }
    return night;
  };

  const live = (time: number, night: number) => {
    bus.position.x = ((time * 3.2 + 22) % 110) - 34;
    tail.rotation.z = Math.sin(time * 2) * 0.35;
    negm.rotation.z = time * 0.12;
    for (let i = 0; i < spots.length; i++) {
      const on = (i + Math.floor(time * 5)) % 3 !== 0;
      bulbs.setColorAt(i, tint.set(on ? 0xffe9a8 : 0xc9853e).multiplyScalar(0.72 + night * 0.28));
    }
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
    const p = T.MathUtils.smootherstep((shown - 0.62) / 0.14, 0, 1);
    cards.forEach((card, i) => {
      const t = clamp(p * 1.8 - i * 0.22, 0, 1);
      card.position.y = lerp(0.75, 2.6 + (i % 2) * 1.35, t) + Math.sin(time * 1.3 + i) * 0.07;
      card.position.z = lerp(5.2, 3.75, t);
      card.rotation.set(lerp(-0.5, 0, t), (1 - t) * (i - 1.5) * 0.35 + Math.sin(time * 0.8 + i) * 0.05, 0);
    });
  };

  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    aspect = w / h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  const progress = () => {
    const r = section.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight), 0, 1);
  };

  let raf = 0;
  let gone = false;
  let before = performance.now();
  let time = 0;
  const frame = (now: number) => {
    const dt = Math.min((now - before) / 1000, 0.05);
    before = now;
    time += dt;
    shown += (progress() - shown) * (still ? 1 : 1 - Math.exp(-5 * dt));
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-3 * dt));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-3 * dt));
    live(still ? 4 : time, place(shown));
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || still) return;
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  };

  size();
  shown = progress();
  addEventListener("resize", size);
  addEventListener("pointermove", move, { passive: true });
  void Promise.all(loads).then(() => {
    if (gone) return;
    renderer.shadowMap.needsUpdate = true;
    raf = requestAnimationFrame(frame);
    onReady();
  });

  return () => {
    gone = true;
    cancelAnimationFrame(raf);
    removeEventListener("resize", size);
    removeEventListener("pointermove", move);
    scene.traverse((o) => {
      if (o instanceof T.Mesh) o.geometry.dispose();
    });
    renderer.dispose();
  };
}
