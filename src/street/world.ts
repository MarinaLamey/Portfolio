import * as T from "three";
import { createKit } from "./kit";
import { createMarina } from "./marina";
import * as places from "./places";
import { route } from "./route";

const { clamp, lerp, smoothstep, smootherstep } = T.MathUtils;

/**
 * Negm Street. The page scrolls as a page does; this file reads which section is on
 * screen and puts the camera, the light and Marina in the matching place.
 */
export function buildWorld(canvas: HTMLCanvasElement, font: { body: string; sign: string }, onReady: () => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = innerWidth < 760;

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
  const fog = new T.Fog(0xf2a56b, 40, 125);
  scene.fog = fog;
  const camera = new T.PerspectiveCamera(38, 1, 0.5, 320);
  const k = createKit(font, small);

  // ---------- sky, sun, stars and the one called Negm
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
  const heaven = new T.Group();
  heaven.userData.live = true;
  scene.add(heaven);
  heaven.add(new T.Mesh(new T.SphereGeometry(210, 32, 20), sky));

  const dots: number[] = [];
  for (let i = 0; i < 800; i++) {
    const a = k.rand() * Math.PI * 2;
    const y = 0.05 + k.rand() * 0.94;
    const r = Math.sqrt(1 - y * y);
    dots.push(Math.cos(a) * r * 190, y * 190, Math.sin(a) * r * 190);
  }
  const starMat = new T.PointsMaterial({
    color: 0xfff1d6,
    size: small ? 3 : 2.4,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    fog: false,
  });
  heaven.add(new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(dots, 3)), starMat));
  const sun = new T.Mesh(
    new T.CircleGeometry(9, 48),
    new T.MeshBasicMaterial({ color: 0xffe6b0, fog: false, toneMapped: false }),
  );
  heaven.add(sun);
  const gold = new T.MeshBasicMaterial({ color: 0xffd98a, fog: false, toneMapped: false, transparent: true });
  const negm = new T.Group();
  for (const a of [0, Math.PI / 4]) {
    const s = new T.Mesh(new T.PlaneGeometry(5, 5), gold);
    s.rotation.z = a;
    negm.add(s);
  }
  heaven.add(negm);

  // ---------- light
  const hemi = new T.HemisphereLight(0xffe0c2, 0x8a5a5a, 1.5);
  const key = new T.DirectionalLight(0xffc28a, 3.1);
  key.position.set(-26, 26, 34);
  key.target.position.set(20, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1536 : 4096);
  Object.assign(key.shadow.camera, { left: -46, right: 46, top: 32, bottom: -26, near: 1, far: 120 });
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.04;
  key.shadow.radius = 2.5;
  const lampA = new T.PointLight(0xffc27a, 0, 24, 1.5);
  const marqueeLight = new T.PointLight(0xff9a6a, 0, 18, 1.6);
  marqueeLight.position.set(18, 4.5, 8);
  scene.add(hemi, key, key.target, lampA, marqueeLight);

  // ---------- the street
  const moves = [
    places.street(k, scene),
    places.shop(k, scene),
    places.cinema(k, scene),
    places.studio(k, scene),
    places.works(k, scene),
    places.busStop(k, scene),
    places.gallery(k, scene),
  ];
  k.bake(scene);
  const halo = k.light(scene);
  const marina = createMarina(scene);

  // ---------- where we are on the page
  const sections = route.map((s) => document.querySelector<HTMLElement>(`[data-stop="${s.id}"]`)!);
  const stackAt = route.findIndex((s) => s.id === "stack");
  /** Stop and way to the next one (at), and how far through the current section we are (q). */
  const read = () => {
    const vh = innerHeight;
    let i = 0;
    const boxes = sections.map((el) => el.getBoundingClientRect());
    while (i < boxes.length - 1 && boxes[i + 1].top <= 0.5) i++;
    const b = boxes[i];
    const t = i < boxes.length - 1 ? clamp((vh - b.bottom) / vh, 0, 1) : 0;
    const q = b.height > vh + 1 ? clamp(-b.top / (b.height - vh), 0, 1) : 0;
    const s = boxes[stackAt];
    const floor = clamp((-s.top + vh * 0.5) / (s.height / 6) - 0.5, 0, 5);
    return { at: i + t, q: t > 0 ? 1 : q, floor };
  };

  const now = { at: 0, q: 0, floor: 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const pos = new T.Vector3();
  const look = new T.Vector3();
  const a3 = new T.Vector3();
  const b3 = new T.Vector3();
  const spot = new T.Vector3();
  const tint = new T.Color();
  const fogDay = new T.Color(0xf2a56b);
  const fogNight = new T.Color(0x2b1c3c);
  let aspect = 1;

  const place = () => {
    const i = Math.min(Math.floor(now.at), route.length - 1);
    const a = route[i];
    const b = route[Math.min(i + 1, route.length - 1)];
    const t = smootherstep(now.at - i, 0, 1);
    const f = now.floor;
    const rise = places.floorY(f);

    const eye = (s: (typeof route)[number], q: number, v: T.Vector3) => {
      v.set(...s.pos);
      if (s.to) v.lerp(b3.set(...s.to), q);
      if (s.id === "stack") v.y += rise;
      return v;
    };
    const aim = (s: (typeof route)[number], q: number, v: T.Vector3) => {
      v.set(...s.look);
      if (s.lookTo) v.lerp(b3.set(...s.lookTo), q);
      if (s.id === "stack") v.y += rise;
      return v;
    };
    eye(a, now.q, pos).lerp(eye(b, 0, a3), t);
    aim(a, now.q, look).lerp(aim(b, 0, a3), t);

    // Narrow screens: the place in the middle, further away, above the panel.
    const narrow = clamp((1.3 - aspect) / 0.85, 0, 1);
    const cap = lerp(a.cap, b.cap, t);
    const mid = lerp(a.mid, b.mid, t);
    pos.x = lerp(pos.x, mid - (1 - cap) * 9, narrow);
    look.x = lerp(look.x, mid, narrow);
    pos.z *= lerp(1, 1.45, narrow);
    look.y += narrow * lerp(5, -3.4, cap);
    pos.x += mouse.x * 0.9;
    pos.y -= mouse.y * 0.4;
    camera.position.copy(pos);
    camera.lookAt(look);

    // ---------- time of day
    const night = lerp(a.night, b.night, t);
    heaven.position.set(pos.x, 0, 0);
    sky.uniforms.night.value = night;
    halo.night.value = smoothstep(night, 0.1, 0.75);
    sun.position.set(64, 14 - night * 46, -150);
    negm.position.set(lerp(24, 44, smoothstep(now.at, 8, 9)) - narrow * 34, lerp(47, 31, narrow), -90);
    fog.color.copy(fogDay).lerp(fogNight, night);
    hemi.intensity = lerp(1.5, 0.8, night);
    hemi.color.set(0xffe0c2).lerp(tint.set(0x7c86d6), night);
    hemi.groundColor.set(0x8a5a5a).lerp(tint.set(0x33243f), night);
    key.intensity = lerp(3.1, 0.4, night);
    key.color.set(0xffc28a).lerp(tint.set(0x9fb2ff), night);
    starMat.opacity = smoothstep(night, 0.4, 0.95);
    gold.opacity = smoothstep(night, 0.45, 0.9);
    lampA.position.set(...a.lamp.pos).lerp(b3.set(...b.lamp.pos), t);
    if (a.id === "stack" || b.id === "stack") lampA.position.y += rise * (a.id === "stack" ? 1 - t : t);
    lampA.color.set(a.lamp.color).lerp(tint.set(b.lamp.color), t);
    lampA.intensity = lerp(a.lamp.power, b.lamp.power, t);
    marqueeLight.intensity = 80 * smoothstep(night, 0.1, 0.6);
    for (const l of k.lamps) l.m.color.copy(l.off).lerp(l.on, smoothstep(night, l.from, l.from + 0.3));

    // ---------- Marina
    const raw = now.at - i;
    const stand = (s: (typeof route)[number], v: T.Vector3) => {
      v.set(...s.marina);
      if (s.marinaNarrow) v.x = lerp(v.x, s.marinaNarrow, narrow);
      return v;
    };
    stand(a, spot).lerp(stand(b, a3), raw);
    if (b.id === "stack" && raw > 0) {
      // Along the pavement, into the lift, up to the top floor
      spot.x = lerp(a.marina[0], places.LIFT.x, smoothstep(raw, 0, 0.7));
      spot.z = lerp(a.marina[2], places.LIFT.z - 0.7, smoothstep(raw, 0.7, 0.84));
      spot.y = Math.max(0.22, raw > 0.84 ? places.liftY(now.at, f) : 0.22);
    } else if (a.id === "stack") {
      const out = smoothstep(raw, 0.06, 0.3);
      spot.z = lerp(places.LIFT.z - 0.7, b.marina[2], out);
      spot.x = lerp(places.LIFT.x, b.marina[0], smoothstep(raw, 0.28, 0.95));
      spot.y = raw > 0 ? lerp(places.floorY(f), 0.22, out) : places.floorY(f);
    }
    return { night, at: now.at, floor: f, greet: Boolean((raw < 0.02 ? a : raw > 0.98 ? b : null)?.greet) };
  };

  // ---------- size and quality
  const sharp = Math.min(devicePixelRatio, small ? 1.6 : 1.75);
  let density = sharp;
  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    aspect = w / h;
    renderer.setPixelRatio(density);
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    halo.scale.value = renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
  };

  let raf = 0;
  let gone = false;
  let before = performance.now();
  let time = 0;
  let slow = 0;
  let pace = 16;
  let paceBefore = 0;
  let capped = false;
  const frame = (stamp: number) => {
    const gap = stamp - before;
    const dt = Math.min(gap / 1000, 0.05);
    before = stamp;
    time += dt;
    const goal = read();
    const ease = 1 - Math.exp(-4.2 * dt);
    // A jump to a far section moves there directly instead of racing down the street.
    if (Math.abs(goal.at - now.at) > 2.2) {
      Object.assign(now, goal);
      place();
      marina.jump(spot);
    }
    now.at += (goal.at - now.at) * ease;
    now.q += (goal.q - now.q) * ease;
    now.floor += (goal.floor - now.floor) * ease;
    if (Math.abs(goal.at - now.at) < 0.0005) now.at = goal.at;
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-3 * dt));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-3 * dt));
    const state = place();
    for (const move of moves) move(time, state);
    negm.rotation.z = time * 0.12;
    marina.update(time, dt, spot, state.greet, camera.position);
    renderer.render(scene, camera);

    // Slow graphics: draw fewer pixels rather than fewer frames.
    if (gap < 200 && !capped) {
      pace += (gap - pace) * 0.08;
      slow = gap > 26 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40) {
        paceBefore ||= pace;
        slow = 0;
        if (density > 0.8) density = Math.max(0.8, density * 0.8);
        else {
          // No quicker with far fewer pixels: a battery saver sets the pace, so be sharp again.
          capped = true;
          if (pace > paceBefore * 0.85 && pace < 36) density = sharp;
        }
        size();
      }
    }
    raf = requestAnimationFrame(frame);
  };

  /** Reduced motion: one picture per section, no travelling and no loops. */
  const picture = () => {
    const goal = read();
    Object.assign(now, { at: Math.round(goal.at), q: 0, floor: Math.round(goal.floor) });
    const state = place();
    for (const move of moves) move(4, state);
    marina.jump(spot);
    marina.update(4, 0, spot, false, camera.position);
    renderer.render(scene, camera);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  };
  const onResize = () => {
    size();
    if (still) picture();
  };

  size();
  Object.assign(now, read());
  place();
  marina.jump(spot);
  addEventListener("resize", onResize);
  if (still) addEventListener("scroll", picture, { passive: true });
  else addEventListener("pointermove", onMove, { passive: true });
  void k.ready().then(() => {
    if (gone) return;
    renderer.shadowMap.needsUpdate = true;
    if (still) picture();
    else {
      before = performance.now();
      raf = requestAnimationFrame(frame);
    }
    onReady();
    for (const more of [marina.arrive(), k.loadRest()])
      void more.then(() => {
        if (still && !gone) picture();
      });
  });

  return () => {
    gone = true;
    cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
    removeEventListener("scroll", picture);
    removeEventListener("pointermove", onMove);
    scene.traverse((o) => {
      if (o instanceof T.Mesh) o.geometry.dispose();
    });
    renderer.dispose();
  };
}
