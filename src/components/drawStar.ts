/**
 * An eight-pointed star (two crossed squares, the shape used across Arabic
 * geometry; "negm" means star), repeated ring inside ring into the distance and
 * drawn with points of light. The points start as a night sky, gather into the
 * star, and open back into the sky on scroll. At the end of the page the same
 * star closes again.
 *
 * Everything is calculated here: no model, image or library is downloaded.
 * All movement happens in the vertex shader, so each frame costs the CPU
 * almost nothing.
 */

const VERT = `#version 300 es
in vec2 aRing;  // x: how far out the ring is (0 to 1), y: angle around it
in vec3 aSky;
in float aSeed;
uniform float uTime, uGather, uOpen, uAspect, uPx, uScale;
uniform vec2 uCentre, uLean, uMouse;
out vec3 vColor;

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// Distance from the centre to the outline of two crossed squares.
float outline(float a) {
  vec2 p = abs(vec2(cos(a), sin(a)));
  vec2 q = abs(vec2(cos(a + 0.7853982), sin(a + 0.7853982)));
  return 0.7071068 / min(max(p.x, p.y), max(q.x, q.y));
}

void main() {
  bool sky = aSeed < 0.0;
  float seed = abs(aSeed);

  // Each point leaves for the star at its own moment.
  float g = smoothstep(0.0, 1.0, clamp(uGather * 1.7 - seed * 0.7, 0.0, 1.0));
  g = g * g * (3.0 - 2.0 * g);

  float ring = aRing.x;
  float a = aRing.y + uTime * 0.02;
  // Inner rings sit deeper and are turned a little more, so the star winds into itself.
  float twist = (1.0 - ring) * (1.25 + 0.3 * sin(uTime * 0.22));
  float r = outline(a) * ring;
  vec3 p = vec3(cos(a + twist) * r, sin(a + twist) * r, -1.15 * pow(1.0 - ring, 1.4)) * uScale;
  // A slow sway rather than a full spin, so the star always reads as a star.
  float yaw = -0.42 + sin(uTime * 0.28) * 0.28 + uLean.x * 0.3;
  float pitch = 0.2 + sin(uTime * 0.19 + 1.0) * 0.16 - uLean.y * 0.22;
  p.xy *= turn(0.2 + uTime * 0.03 + uOpen * 1.4);
  p.xz *= turn(yaw);
  p.yz *= turn(pitch);
  // Opening: points fly outwards and past the viewer.
  p *= 1.0 + uOpen * (1.5 + seed * 5.0);
  p.z += uOpen * seed * 2.2;

  vec3 far = aSky;
  far.xz *= turn(uTime * 0.012);
  far.xy += uLean * 0.05 * (far.z + 3.0);

  vec3 w = mix(far, p + vec3(uCentre, 0.0), sky ? 0.0 : g);
  float z = 4.0 - w.z;
  vec2 s = w.xy * 3.0 / z;

  // Points step aside around the cursor.
  vec2 away = s - uMouse;
  float d = length(away);
  s += normalize(away + 0.0001) * 0.09 * exp(-d * d * 26.0) * (sky ? 0.3 : 1.0);

  gl_Position = vec4(s.x / uAspect, s.y, 0.0, z > 0.25 ? 1.0 : -1.0);

  // Two arms of light, one white and one red, travel around the rings.
  float arm = a + twist - uTime * 0.35 - ring * 3.4;
  float white = pow(0.5 + 0.5 * cos(arm), 5.0);
  float red = pow(0.5 + 0.5 * cos(arm + 3.4), 4.0);
  float depth = smoothstep(-0.1, 0.75, ring);
  vec3 lit = (vec3(0.96, 0.96, 0.95) * (0.16 + white) + vec3(0.97, 0.1, 0.18) * red * 1.25) * (0.3 + 0.7 * depth);
  float twinkle = 0.6 + 0.4 * sin(uTime * (0.6 + seed * 1.8) + seed * 60.0);
  vec3 night = vec3(0.85) * twinkle * (0.18 + 0.5 * seed * seed);
  vColor = sky ? night : mix(night * 0.8, lit * (0.7 + 0.45 * seed), g) * (1.0 - uOpen * 0.35);
  gl_PointSize = uPx * (sky ? 0.9 + 1.5 * pow(seed, 6.0) : mix(1.1, 1.05 + 0.35 * max(white, red), g)) * clamp(4.0 / z, 0.6, 3.0);
}`;

const FRAG = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 color;
void main() {
  float d = length(gl_PointCoord - 0.5);
  color = vec4(vColor * smoothstep(0.5, 0.2, d), 1.0);
}`;

const STRIDE = 6;

function makePoints(rings: number, density: number, sky: number) {
  const data: number[] = [];
  const pushSky = () => {
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const flat = Math.sqrt(1 - u * u);
    const r = 2.4 + Math.random() * 3.2;
    data.push(flat * Math.cos(a) * r * 1.5, u * r, Math.min(flat * Math.sin(a) * r, 2.4) - 1.4);
  };
  for (let i = 0; i < rings; i++) {
    const ring = 0.06 + 0.94 * ((i + 1) / rings);
    const n = Math.round(density * ring);
    const start = Math.random();
    for (let k = 0; k < n; k++) {
      data.push(ring, ((k + start) / n) * Math.PI * 2);
      pushSky();
      data.push(0.001 + Math.random());
    }
  }
  for (let i = 0; i < sky; i++) {
    data.push(1, 0);
    pushSky();
    data.push(-0.001 - Math.random());
  }
  return new Float32Array(data);
}

export function drawStar(canvas: HTMLCanvasElement, closing: boolean) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = window.innerWidth < 760;
  const points = phone ? makePoints(24, 620, 350) : makePoints(34, 1300, 900);

  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  let offset = 0;
  for (const [name, size] of [["aRing", 2], ["aSky", 3], ["aSeed", 1]] as const) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
    offset += size;
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const u = Object.fromEntries(
    ["uTime", "uGather", "uOpen", "uAspect", "uPx", "uScale", "uCentre", "uLean", "uMouse"].map((n) => [n, gl.getUniformLocation(program, n)]),
  );

  let raf = 0;
  let visible = true;
  let aspect = 1;
  let open = closing ? 1 : 0;
  let burst = 0;
  let before = 0;
  let time = 0;
  // The first moment belongs to the name; then the sky gathers. Without the opening, it starts at once.
  const opened = document.documentElement.classList.contains("opened");
  const started = performance.now() + (opened ? 0 : 700);
  const mouse = { x: 9, y: 9 };
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };

  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.75);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    aspect = w / h;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u.uAspect, aspect);
    gl.uniform1f(u.uPx, dpr * (phone ? 1.25 : 1.35));
    // Screen units: the height runs from -1 to 1. Beside the text on wide screens, above it on tall ones.
    const tall = aspect < 0.95;
    const scale = tall ? Math.min(aspect * 1.12, 0.72) : Math.min(0.96, aspect * 0.53);
    gl.uniform1f(u.uScale, scale);
    gl.uniform2f(u.uCentre, tall ? 0 : aspect * 1.333 - scale * 1.08, tall ? 0.56 : 0.27);
  };

  const render = () => {
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uOpen, still ? 0 : Math.min(1, open * open + burst * 0.3));
    gl.uniform2f(u.uLean, lean.x, lean.y);
    gl.uniform2f(u.uMouse, mouse.x, mouse.y);
    const t = still || closing ? 1 : Math.min(1, Math.max(0, (performance.now() - started) / 2600));
    gl.uniform1f(u.uGather, t);
    gl.drawArrays(gl.POINTS, 0, points.length / STRIDE);
  };

  const frame = (now: number) => {
    const dt = Math.min((now - before) / 1000, 0.05);
    before = now;
    time += dt;
    const away = closing ? canvas.getBoundingClientRect().top / window.innerHeight : window.scrollY / (window.innerHeight * 0.7);
    const target = Math.min(1, Math.max(0, away));
    open += (target - open) * (1 - Math.exp(-8 * dt));
    burst *= Math.exp(-2.2 * dt);
    lean.x += (lean.tx - lean.x) * (1 - Math.exp(-3 * dt));
    lean.y += (lean.ty - lean.y) * (1 - Math.exp(-3 * dt));
    render();
    raf = visible ? requestAnimationFrame(frame) : 0;
  };
  const wake = () => {
    if (still) render();
    else if (!raf && visible) {
      before = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const box = canvas.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 2 - 1;
    const y = 1 - ((e.clientY - box.top) / box.height) * 2;
    mouse.x = x * aspect;
    mouse.y = y;
    lean.tx = x;
    lean.ty = y;
  };
  // A click anywhere on the dark space makes the star burst and gather again.
  const onPress = (e: MouseEvent) => {
    const el = e.target as Element;
    if (visible && canvas.parentElement?.contains(el) && !el.closest("a, button")) burst = 1;
  };
  const onResize = () => {
    size();
    wake();
  };
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  });

  size();
  seen.observe(canvas);
  window.addEventListener("resize", onResize);
  if (!still) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("click", onPress);
  }
  wake();

  return () => {
    visible = false;
    cancelAnimationFrame(raf);
    seen.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("click", onPress);
    gl.deleteProgram(program);
  };
}
