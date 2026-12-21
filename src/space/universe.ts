import * as T from "three";

const { clamp, smoothstep } = T.MathUtils;

/**
 * The universe behind the page: a spiral galaxy around one bright star (Negm, the star of the name),
 * and stardust that, seen up close, is made of code. Scrolling the page flies the camera through it.
 * Everything is one draw call of points and one of the star, so it stays light on phones.
 */
export function buildUniverse(canvas: HTMLCanvasElement, font: string, onReady: () => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = innerWidth < 760 || matchMedia("(pointer: coarse)").matches;

  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  } catch {
    return;
  }
  renderer.setClearColor(0x05060c, 1);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(50, 1, 0.1, 600);

  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const gauss = () => (rand() + rand() + rand() + rand() - 2) / 2;

  // ---------- code characters, drawn once into a small atlas
  const glyphs = ["{", "}", "<", ">", "/", ";", "=", "0", "1", "(", ")", "*", "#", "&", "[", "]"];
  const atlas = document.createElement("canvas");
  atlas.width = atlas.height = 512;
  const g = atlas.getContext("2d")!;
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `400 88px ${font}`;
  glyphs.forEach((ch, i) => g.fillText(ch, (i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 68));
  const atlasTex = new T.CanvasTexture(atlas);

  // ---------- the galaxy and the sky around it
  const R = 30;
  const count = small ? 7000 : 16000;
  const sky = small ? 1800 : 3500;
  const pos = new Float32Array((count + sky) * 3);
  const col = new Float32Array((count + sky) * 3);
  const size = new Float32Array(count + sky);
  const glyph = new Float32Array(count + sky);
  const phase = new Float32Array(count + sky);
  const gold = new T.Color(0xffd08a);
  const white = new T.Color(0xf4f1ff);
  const blue = new T.Color(0x8fb4ff);
  const violet = new T.Color(0xa58bff);
  const c = new T.Color();
  for (let i = 0; i < count; i++) {
    const arm = i % 3;
    const r = Math.pow(rand(), 0.62) * R;
    const twist = r * 0.36;
    const a = (arm / 3) * Math.PI * 2 + twist + gauss() * (0.35 + (1 - r / R) * 0.5);
    const lift = gauss() * (0.25 + 1.6 * Math.exp(-r / 5));
    pos.set([Math.cos(a) * r + gauss() * 0.7, lift, Math.sin(a) * r + gauss() * 0.7], i * 3);
    const t = r / R;
    c.copy(gold).lerp(white, smoothstep(t, 0.05, 0.35)).lerp(rand() > 0.5 ? blue : violet, smoothstep(t, 0.3, 1) * (0.5 + rand() * 0.5));
    col.set([c.r, c.g, c.b], i * 3);
    size[i] = 0.24 + Math.pow(rand(), 3) * 1.1;
    // Some of the dust is code
    glyph[i] = rand() < 0.32 ? Math.floor(rand() * glyphs.length) : -1;
    if (glyph[i] >= 0) size[i] *= 2.6;
    phase[i] = rand() * 6.28;
  }
  for (let i = count; i < count + sky; i++) {
    const u = rand() * 2 - 1;
    const a = rand() * Math.PI * 2;
    const d = 160 + rand() * 260;
    const s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * s * d, u * d, Math.sin(a) * s * d], i * 3);
    c.copy(white).lerp(rand() > 0.5 ? blue : gold, rand() * 0.5);
    col.set([c.r, c.g, c.b], i * 3);
    size[i] = 0.8 + Math.pow(rand(), 4) * 4;
    glyph[i] = -1;
    phase[i] = rand() * 6.28;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.BufferAttribute(col, 3));
  geo.setAttribute("size", new T.BufferAttribute(size, 1));
  geo.setAttribute("glyph", new T.BufferAttribute(glyph, 1));
  geo.setAttribute("phase", new T.BufferAttribute(phase, 1));
  const dust = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 }, scale: { value: 1 }, atlas: { value: atlasTex }, bright: { value: 1 } },
    vertexShader: `
      attribute vec3 color; attribute float size; attribute float glyph; attribute float phase;
      uniform float time; uniform float scale;
      varying vec3 vColor; varying float vGlyph; varying float vSize; varying float vTwinkle;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mv;
        vTwinkle = .7 + .3 * sin(time * (1.2 + fract(phase) * 2.) + phase);
        float s = size * scale / -mv.z;
        gl_PointSize = clamp(s, 1., 64.);
        vSize = gl_PointSize;
        vColor = color;
        vGlyph = glyph;
      }`,
    fragmentShader: `
      uniform sampler2D atlas; uniform float bright;
      varying vec3 vColor; varying float vGlyph; varying float vSize; varying float vTwinkle;
      void main() {
        vec2 p = gl_PointCoord - .5;
        float d = length(p) * 2.;
        float dot = pow(max(0., 1. - d), 2.2);
        float a = dot;
        if (vGlyph >= 0.) {
          // Close enough to read: a character with a soft glow. Far away: a point of light.
          vec2 cell = vec2(mod(vGlyph, 4.), 3. - floor(vGlyph / 4.));
          float ch = texture2D(atlas, (vec2(gl_PointCoord.x, 1. - gl_PointCoord.y) + cell) / 4.).a;
          float near = smoothstep(7., 20., vSize);
          a = mix(dot, ch * .95 + dot * .25, near);
        }
        a *= vTwinkle * bright;
        if (a < .01) discard;
        gl_FragColor = vec4(vColor * a, 1.);
      }`,
  });
  const galaxy = new T.Group();
  galaxy.add(new T.Points(geo, dust));
  galaxy.rotation.x = 0.28;
  galaxy.rotation.z = -0.12;
  scene.add(galaxy);

  // ---------- Negm: the star, with rays
  const star = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { time: { value: 0 }, glow: { value: 1 } },
      vertexShader: "varying vec2 u; void main(){ u = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 u; uniform float time; uniform float glow;
        void main(){
          float d = length(u);
          float pulse = 1. + .04 * sin(time * 1.3);
          float core = exp(-d * 60. / pulse);
          float halo = exp(-d * 9.) * .55 + exp(-d * 3.2) * .16;
          vec2 a = abs(u);
          float rays = exp(-a.y * 220.) * exp(-a.x * 4.2) + exp(-a.x * 220.) * exp(-a.y * 4.2);
          vec2 r = abs(mat2(.7071, -.7071, .7071, .7071) * u);
          rays += (exp(-r.y * 260.) * exp(-r.x * 9.) + exp(-r.x * 260.) * exp(-r.y * 9.)) * .45;
          vec3 c = vec3(1., .86, .62) * (halo + rays * .9) + vec3(1., .97, .9) * core * 2.2;
          gl_FragColor = vec4(c * smoothstep(.5, .3, d) * glow, 1.);
        }`,
    }),
  );
  star.scale.setScalar(20);
  scene.add(star);

  // ---------- a faint nebula behind it all
  const nebula = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 u;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
        float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p *= 2.03; a *= .5; } return s; }
        void main(){
          vec2 p = u * 4.;
          float m = fbm(p + fbm(p * .7) * 1.6);
          float edge = smoothstep(.5, .0, length(u - .5));
          vec3 c = mix(vec3(.18, .1, .42), vec3(.05, .16, .38), fbm(p * 1.4));
          gl_FragColor = vec4(c * pow(m, 2.6) * edge * .55, 1.);
        }`,
    }),
  );
  nebula.scale.set(420, 260, 1);
  nebula.position.set(-40, 20, -230);
  scene.add(nebula);

  // ---------- the flight: where the camera is at each point of the page
  const path = [
    { at: 0, pos: [-6, 6, 22], look: [-9.5, -0.5, 0] },
    { at: 0.08, pos: [10, 30, 46], look: [2, 0, 0] },
    { at: 0.3, pos: [-14, 12, 40], look: [0, 0, 0] },
    { at: 0.5, pos: [8, -1.5, 6], look: [-6, 0, -10] },
    { at: 0.7, pos: [2, 3, -20], look: [0, 0, 0] },
    { at: 0.86, pos: [-26, 10, -8], look: [0, 0, 0] },
    { at: 1, pos: [0, 58, 62], look: [0, -6, 0] },
  ];
  const posCurve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...(p.pos as [number, number, number]))));
  const lookCurve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...(p.look as [number, number, number]))));
  /** Page progress to a point along the curve, so each section has its own piece of the flight */
  const along = (s: number) => {
    let i = 0;
    while (i < path.length - 2 && path[i + 1].at <= s) i++;
    const t = clamp((s - path[i].at) / (path[i + 1].at - path[i].at), 0, 1);
    return (i + t * t * (3 - 2 * t)) / (path.length - 1);
  };
  const progress = () => clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), 0, 1);

  let now = progress();
  const eye = new T.Vector3();
  const target = new T.Vector3();
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const place = (time: number) => {
    const u = along(now);
    posCurve.getPoint(u, eye);
    lookCurve.getPoint(u, target);
    // On a phone the star rises above the words instead of standing beside them
    if (camera.aspect < 0.8) {
      const hero = 1 - smoothstep(now, 0, 0.08);
      target.x += 9 * hero;
      target.y -= 4.5 * hero;
    }
    eye.x += mouse.x * 1.6;
    eye.y -= mouse.y * 1;
    camera.position.copy(eye);
    camera.lookAt(target);
    star.quaternion.copy(camera.quaternion);
    galaxy.rotation.y = time * 0.012 + now * 1.4;
    dust.uniforms.time.value = time;
    const sm = (star.material as T.ShaderMaterial).uniforms;
    sm.time.value = time;
    sm.glow.value = 0.35 + 0.65 * Math.max(1 - smoothstep(now, 0.02, 0.1), smoothstep(now, 0.9, 1));
  };

  const size2 = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 66 : 50;
    camera.updateProjectionMatrix();
    dust.uniforms.scale.value = (renderer.domElement.height / 2 / Math.tan((camera.fov * Math.PI) / 360)) * 0.12;
  };

  let raf = 0;
  let time = 0;
  let before = performance.now();
  const frame = (stamp: number) => {
    const dt = Math.min((stamp - before) / 1000, 0.05);
    before = stamp;
    time += dt;
    now += (progress() - now) * (1 - Math.exp(-3.2 * dt));
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-2 * dt));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-2 * dt));
    place(time);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const picture = () => {
    now = progress();
    place(8);
    renderer.render(scene, camera);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  };
  const onResize = () => {
    size2();
    if (still) picture();
  };

  size2();
  addEventListener("resize", onResize);
  if (still) {
    addEventListener("scroll", picture, { passive: true });
    picture();
  } else {
    addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(frame);
  }
  requestAnimationFrame(() => onReady());

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
    removeEventListener("scroll", picture);
    removeEventListener("pointermove", onMove);
    geo.dispose();
    atlasTex.dispose();
    renderer.dispose();
  };
}

