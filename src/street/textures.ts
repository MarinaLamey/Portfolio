import * as T from "three";

/** Surfaces drawn in code. They are near white, so any paint colour can be laid over them. */
export type Finish = "plaster" | "brick" | "stone" | "wood" | "paver" | "asphalt" | "lattice";

/** How many metres one tile of the surface covers */
export const TILE: Record<Finish, number> = {
  plaster: 5,
  brick: 2.4,
  stone: 3.2,
  wood: 2,
  paver: 3.2,
  asphalt: 5,
  lattice: 0.9,
};

let side = 512;
/** Phones draw smaller surfaces. */
export const setSurfaceSize = (size: number) => {
  side = size;
};

function canvas(size = side) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return [c, c.getContext("2d")!, size] as const;
}

const grey = (v: number) => `rgb(${v},${v},${v})`;

function speckle(x: CanvasRenderingContext2D, s: number, amount: number, strength: number) {
  const d = x.getImageData(0, 0, s, s);
  for (let i = 0; i < d.data.length; i += 4) {
    if (Math.random() > amount) continue;
    const n = (Math.random() - 0.5) * strength;
    for (let k = 0; k < 3; k++) d.data[i + k] += n;
  }
  x.putImageData(d, 0, 0);
}

/** Soft stains that wrap around the edges, so tiles do not show. */
function stains(x: CanvasRenderingContext2D, s: number, count: number, dark: number) {
  for (let i = 0; i < count; i++) {
    const r = s * (0.06 + Math.random() * 0.16);
    const px = Math.random() * s;
    const py = Math.random() * s;
    for (const ox of [-s, 0, s])
      for (const oy of [-s, 0, s]) {
        const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r);
        g.addColorStop(0, `rgba(90,60,50,${dark * Math.random()})`);
        g.addColorStop(1, "rgba(90,60,50,0)");
        x.fillStyle = g;
        x.fillRect(px + ox - r, py + oy - r, r * 2, r * 2);
      }
  }
}

const draw: Record<Finish, () => HTMLCanvasElement> = {
  plaster() {
    const [c, x, s] = canvas();
    x.fillStyle = grey(246);
    x.fillRect(0, 0, s, s);
    stains(x, s, 26, 0.13);
    speckle(x, s, 0.7, 16);
    return c;
  },
  brick() {
    const [c, x, s] = canvas();
    x.fillStyle = grey(176);
    x.fillRect(0, 0, s, s);
    const rows = 12;
    const h = s / rows;
    const w = s / 4;
    for (let r = 0; r < rows; r++)
      for (let i = -1; i < 5; i++) {
        x.fillStyle = grey(214 + Math.random() * 40);
        const px = i * w + (r % 2 ? w / 2 : 0);
        x.fillRect(px + 3, r * h + 3, w - 6, h - 6);
      }
    speckle(x, s, 0.6, 22);
    return c;
  },
  stone() {
    const [c, x, s] = canvas();
    x.fillStyle = grey(188);
    x.fillRect(0, 0, s, s);
    const rows = 4;
    const h = s / rows;
    for (let r = 0; r < rows; r++)
      for (let i = -1; i < 3; i++) {
        x.fillStyle = grey(232 + Math.random() * 20);
        x.fillRect(i * (s / 2) + (r % 2 ? s / 4 : 0) + 3, r * h + 3, s / 2 - 6, h - 6);
      }
    stains(x, s, 14, 0.12);
    speckle(x, s, 0.6, 16);
    return c;
  },
  wood() {
    const [c, x, s] = canvas();
    x.fillStyle = grey(232);
    x.fillRect(0, 0, s, s);
    for (let i = 0; i < 4; i++) {
      x.fillStyle = grey(214 + Math.random() * 34);
      x.fillRect((i * s) / 4, 0, s / 4, s);
      for (let k = 0; k < 16; k++) {
        x.strokeStyle = `rgba(70,40,25,${0.06 + Math.random() * 0.14})`;
        x.lineWidth = 1 + Math.random() * 2;
        const px = (i * s) / 4 + Math.random() * (s / 4);
        x.beginPath();
        x.moveTo(px, 0);
        x.bezierCurveTo(px + 7, s * 0.3, px - 7, s * 0.7, px, s);
        x.stroke();
      }
      x.fillStyle = "rgba(50,28,20,.6)";
      x.fillRect((i * s) / 4, 0, 4, s);
    }
    return c;
  },
  paver() {
    const [c, x, s] = canvas();
    x.fillStyle = grey(190);
    x.fillRect(0, 0, s, s);
    const n = 4;
    const t = s / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        x.fillStyle = grey(((i + j) % 2 ? 238 : 218) + Math.random() * 12);
        x.fillRect(i * t + 3, j * t + 3, t - 6, t - 6);
        x.strokeStyle = "rgba(90,60,50,.14)";
        x.lineWidth = 3;
        x.strokeRect(i * t + 18, j * t + 18, t - 36, t - 36);
      }
    speckle(x, s, 0.6, 14);
    return c;
  },
  asphalt() {
    const [c, x, s] = canvas();
    x.fillStyle = grey(226);
    x.fillRect(0, 0, s, s);
    stains(x, s, 18, 0.3);
    speckle(x, s, 1, 54);
    return c;
  },
  /** Mashrabiya: turned wood in the pattern of crossed squares, the star of the street */
  lattice() {
    const [c, x, s] = canvas(256);
    x.fillStyle = grey(70);
    x.fillRect(0, 0, s, s);
    x.strokeStyle = grey(250);
    x.lineWidth = 13;
    for (const ox of [0, s / 2, s])
      for (const oy of [0, s / 2, s])
        for (const a of [0, Math.PI / 4]) {
          x.save();
          x.translate(ox, oy);
          x.rotate(a);
          x.strokeRect(-s * 0.15, -s * 0.15, s * 0.3, s * 0.3);
          x.restore();
        }
    return c;
  },
};

const cache = new Map<Finish, T.CanvasTexture>();

export function surface(kind: Finish) {
  let t = cache.get(kind);
  if (!t) {
    t = new T.CanvasTexture(draw[kind]());
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    cache.set(kind, t);
  }
  return t;
}

/** Burgundy knit with gold flecks, like the cardigan in the photo */
export function knit() {
  const [c, x, s] = canvas(256);
  x.fillStyle = "#420e1d";
  x.fillRect(0, 0, s, s);
  const n = 16;
  const t = s / n;
  x.lineWidth = 5;
  x.lineCap = "round";
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      x.strokeStyle = `hsl(${342 + Math.random() * 8} ${56 + Math.random() * 12}% ${15 + Math.random() * 10}%)`;
      x.beginPath();
      x.moveTo(i * t + 2, j * t + 3);
      x.lineTo(i * t + t / 2, j * t + t - 2);
      x.lineTo(i * t + t - 2, j * t + 3);
      x.stroke();
    }
  for (let i = 0; i < 58; i++) {
    x.save();
    x.translate(Math.random() * s, Math.random() * s);
    x.rotate(Math.random() * 3);
    x.fillStyle = Math.random() > 0.4 ? "#f0d9a6" : "#fff3dd";
    x.fillRect(-5, -2, 10, 4);
    x.restore();
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
