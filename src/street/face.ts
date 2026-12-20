import * as T from "three";

/** The square of the head, in metres, that the painting covers */
export const FACE = { left: -0.36, bottom: -0.06, size: 0.72 };

/**
 * Paints Marina's face: dark almond eyes with a winged line, soft brows,
 * a warm blush and closed red lips. Coordinates are metres on the head.
 */
export function paintFace() {
  const px = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = px;
  const x = c.getContext("2d")!;
  const s = px / FACE.size;
  x.fillStyle = "#e9ae87";
  x.fillRect(0, 0, px, px);
  x.setTransform(s, 0, 0, -s, -FACE.left * s, (FACE.bottom + FACE.size) * s);
  x.lineCap = x.lineJoin = "round";

  const glow = (cx: number, cy: number, rx: number, ry: number, rgb: string, a: number) => {
    x.save();
    x.translate(cx, cy);
    x.scale(1, ry / rx);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(0.55, `rgba(${rgb},${a * 0.5})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g;
    x.fillRect(-rx, -rx, rx * 2, rx * 2);
    x.restore();
  };
  const line = (w: number, color: string, draw: () => void) => {
    x.beginPath();
    draw();
    x.lineWidth = w;
    x.strokeStyle = color;
    x.stroke();
  };

  // Light and warmth
  glow(0, 0.47, 0.17, 0.09, "255,226,196", 0.42);
  glow(0, 0.3, 0.028, 0.085, "255,232,206", 0.5);
  glow(0, 0.1, 0.07, 0.04, "255,220,190", 0.35);
  for (const k of [-1, 1]) {
    glow(k * 0.172, 0.238, 0.088, 0.066, "214,78,62", 0.46);
    glow(k * 0.15, 0.262, 0.04, 0.022, "255,226,204", 0.34);
    glow(k * 0.125, 0.378, 0.085, 0.04, "150,76,56", 0.34);
    glow(k * 0.028, 0.262, 0.018, 0.016, "170,82,60", 0.36);
  }
  glow(0, 0.262, 0.024, 0.016, "222,104,84", 0.3);

  for (const k of [-1, 1]) {
    x.save();
    x.scale(k, 1);
    // ---------- eye, a touch larger than life
    x.save();
    x.translate(0.124, 0.339);
    x.scale(1.1, 1.12);
    x.translate(-0.124, -0.339);
    const almond = () => {
      x.moveTo(0.064, 0.322);
      x.bezierCurveTo(0.076, 0.378, 0.142, 0.392, 0.186, 0.346);
      x.bezierCurveTo(0.17, 0.304, 0.098, 0.29, 0.064, 0.322);
    };
    x.save();
    x.beginPath();
    almond();
    x.clip();
    const white = x.createLinearGradient(0, 0.38, 0, 0.3);
    white.addColorStop(0, "#d8c8c0");
    white.addColorStop(0.4, "#fdf8f2");
    white.addColorStop(1, "#f6ebe3");
    x.fillStyle = white;
    x.fillRect(0.05, 0.28, 0.16, 0.12);
    const [ex, ey] = [0.124, 0.339];
    const iris = x.createRadialGradient(ex, ey - 0.01, 0.004, ex, ey, 0.037);
    iris.addColorStop(0, "#7a4526");
    iris.addColorStop(0.45, "#4a2814");
    iris.addColorStop(0.85, "#26130a");
    iris.addColorStop(1, "#150a06");
    x.fillStyle = iris;
    x.beginPath();
    x.arc(ex, ey, 0.0365, 0, 7);
    x.fill();
    x.fillStyle = "#140a07";
    x.beginPath();
    x.arc(ex, ey, 0.0165, 0, 7);
    x.fill();
    const lid = x.createLinearGradient(0, 0.382, 0, 0.344);
    lid.addColorStop(0, "rgba(40,18,12,.62)");
    lid.addColorStop(1, "rgba(40,18,12,0)");
    x.fillStyle = lid;
    x.fillRect(0.05, 0.28, 0.16, 0.12);
    x.restore();
    // The light comes from one side, so both eyes shine on that side
    x.fillStyle = "#ffffff";
    x.beginPath();
    x.arc(ex - k * 0.012, ey + 0.013, 0.0092, 0, 7);
    x.fill();
    x.globalAlpha = 0.75;
    x.beginPath();
    x.arc(ex + k * 0.013, ey - 0.014, 0.0045, 0, 7);
    x.fill();
    x.globalAlpha = 1;

    // ---------- upper line, thicker outwards, with a small wing
    x.fillStyle = "#1e0f0c";
    x.beginPath();
    x.moveTo(0.06, 0.32);
    x.bezierCurveTo(0.074, 0.382, 0.142, 0.398, 0.188, 0.349);
    x.lineTo(0.211, 0.371);
    x.bezierCurveTo(0.196, 0.378, 0.182, 0.382, 0.17, 0.384);
    x.bezierCurveTo(0.13, 0.407, 0.072, 0.39, 0.06, 0.32);
    x.fill();
    for (const [a, b, l] of [
      [0.188, 0.37, 0.03],
      [0.172, 0.383, 0.026],
      [0.153, 0.39, 0.021],
      [0.132, 0.391, 0.017],
    ])
      line(0.0042, "#1e0f0c", () => {
        x.moveTo(a, b - 0.006);
        x.quadraticCurveTo(a + l * 0.55, b + l * 0.12, a + l * 0.78, b + l * 0.72);
      });
    line(0.003, "rgba(96,48,36,.6)", () => {
      x.moveTo(0.082, 0.31);
      x.bezierCurveTo(0.11, 0.299, 0.16, 0.308, 0.186, 0.342);
    });
    line(0.0034, "rgba(122,62,44,.6)", () => {
      x.moveTo(0.074, 0.384);
      x.bezierCurveTo(0.1, 0.408, 0.15, 0.41, 0.19, 0.39);
    });

    x.restore();

    // ---------- brow: soft hairs along one calm arch
    x.fillStyle = "rgba(58,36,28,.82)";
    x.beginPath();
    x.moveTo(0.052, 0.464);
    x.bezierCurveTo(0.088, 0.486, 0.15, 0.492, 0.206, 0.444);
    x.bezierCurveTo(0.152, 0.471, 0.096, 0.468, 0.055, 0.447);
    x.closePath();
    x.fill();
    for (let i = 0; i < 16; i++) {
      const t = i / 16;
      const bx = 0.056 + t * 0.13;
      const by = 0.452 + Math.sin(t * 2.6) * 0.022;
      line(0.0024, "rgba(40,24,18,.5)", () => {
        x.moveTo(bx, by - 0.002);
        x.lineTo(bx + 0.016, by + 0.014 - t * 0.012);
      });
    }

    // Nostril
    x.fillStyle = "rgba(112,48,36,.55)";
    x.beginPath();
    x.ellipse(0.0135, 0.2475, 0.0075, 0.004, 0.35, 0, 7);
    x.fill();
    // Corner of the smile
    glow(0.079, 0.2, 0.013, 0.013, "150,66,50", 0.42);
    x.restore();
  }

  // ---------- lips, drawn a little larger than life and then scaled
  x.save();
  x.translate(0, 0.172);
  x.scale(0.86, 0.84);
  x.translate(0, -0.172);
  glow(0, 0.126, 0.05, 0.016, "150,70,52", 0.36);
  const upper = () => {
    x.moveTo(-0.084, 0.199);
    x.bezierCurveTo(-0.054, 0.194, -0.03, 0.201, -0.013, 0.2);
    x.quadraticCurveTo(0, 0.193, 0.013, 0.2);
    x.bezierCurveTo(0.03, 0.201, 0.054, 0.194, 0.084, 0.199);
    x.bezierCurveTo(0.05, 0.172, 0.018, 0.17, 0, 0.1715);
    x.bezierCurveTo(-0.018, 0.17, -0.05, 0.172, -0.084, 0.199);
  };
  const lower = () => {
    x.moveTo(-0.079, 0.195);
    x.bezierCurveTo(-0.05, 0.172, -0.018, 0.17, 0, 0.1715);
    x.bezierCurveTo(0.018, 0.17, 0.05, 0.172, 0.079, 0.195);
    x.bezierCurveTo(0.054, 0.15, 0.026, 0.138, 0, 0.138);
    x.bezierCurveTo(-0.026, 0.138, -0.054, 0.15, -0.079, 0.195);
  };
  const up = x.createLinearGradient(0, 0.2, 0, 0.17);
  up.addColorStop(0, "#a01526");
  up.addColorStop(1, "#8c1524");
  x.fillStyle = up;
  x.beginPath();
  upper();
  x.fill();
  const down = x.createLinearGradient(0, 0.172, 0, 0.138);
  down.addColorStop(0, "#9a1526");
  down.addColorStop(0.5, "#b82234");
  down.addColorStop(1, "#981827");
  x.fillStyle = down;
  x.beginPath();
  lower();
  x.fill();
  glow(0.004, 0.156, 0.03, 0.0062, "255,196,186", 0.62);
  line(0.0034, "#5c0c18", () => {
    x.moveTo(-0.09, 0.204);
    x.bezierCurveTo(-0.052, 0.171, -0.018, 0.17, 0, 0.1715);
    x.bezierCurveTo(0.018, 0.17, 0.052, 0.171, 0.09, 0.204);
  });
  x.restore();

  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
