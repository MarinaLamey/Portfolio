/**
 * The sound of travelling into the universe, made entirely in code (no audio files).
 *
 * Four layers follow how deep the visitor has scrolled:
 *   wind     soft, distant noise, there from the first scroll
 *   drone    a deep, warm hum that rises and opens up with depth
 *   shimmer  a slow, airy chord in the middle of the journey
 *   stars    rare high chimes, more of them near the end
 * Scrolling fast adds a gentle whoosh. Scrolling back up reverses everything.
 */

const smooth = (v: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export type Cosmos = ReturnType<typeof createCosmos>;

export function createCosmos(ctx: BaseAudioContext, seed = 7) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const now = () => ctx.currentTime;
  const glide = (p: AudioParam, v: number, time = 0.6) => p.setTargetAtTime(v, now(), time);

  // ---------- the room: a long, dark hall of space
  const master = ctx.createGain();
  master.gain.value = 0;
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -18;
  limit.ratio.value = 4;
  limit.attack.value = 0.02;
  limit.release.value = 0.4;
  master.connect(limit).connect(ctx.destination);

  const length = Math.floor(ctx.sampleRate * 4.5);
  const ir = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate;
      lp += (rand() * 2 - 1 - lp) * (0.35 * Math.exp(-t * 0.8) + 0.04);
      d[i] = lp * Math.exp(-t * 1.25) * Math.min(1, t / 0.05);
    }
  }
  const verb = ctx.createConvolver();
  verb.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.9;
  verb.connect(wet).connect(master);
  const dry = ctx.createGain();
  dry.connect(master);

  // Brown-ish noise, looped: the raw material of wind and travel
  const noise = ctx.createBuffer(2, ctx.sampleRate * 6, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = noise.getChannelData(c);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      b = (b + (rand() * 2 - 1) * 0.06) * 0.995;
      d[i] = b * 3;
    }
  }
  const loop = () => {
    const n = ctx.createBufferSource();
    n.buffer = noise;
    n.loop = true;
    n.loopStart = rand() * 4;
    n.start(0, rand() * 5);
    return n;
  };
  const lfo = (rate: number, depth: number, target: AudioParam, shape: OscillatorType = "sine") => {
    const o = ctx.createOscillator();
    o.type = shape;
    o.frequency.value = rate;
    const g = ctx.createGain();
    g.gain.value = depth;
    o.connect(g).connect(target);
    o.start();
  };

  // ---------- wind
  const wind = ctx.createGain();
  wind.gain.value = 0;
  const gust = ctx.createBiquadFilter();
  gust.type = "bandpass";
  gust.frequency.value = 420;
  gust.Q.value = 0.8;
  const drift = ctx.createStereoPanner();
  loop().connect(gust).connect(drift).connect(wind);
  lfo(0.045, 220, gust.frequency);
  lfo(0.031, 0.6, drift.pan);
  wind.connect(dry);
  const windSend = ctx.createGain();
  windSend.gain.value = 0.5;
  wind.connect(windSend).connect(verb);

  // ---------- drone: A and E, low and warm
  const drone = ctx.createGain();
  drone.gain.value = 0;
  const warmth = ctx.createBiquadFilter();
  warmth.type = "lowpass";
  warmth.frequency.value = 140;
  warmth.Q.value = 0.9;
  for (const [f, type, level] of [
    [55, "sine", 0.9],
    [55.18, "sine", 0.7],
    [82.4, "triangle", 0.35],
    [110.3, "triangle", 0.22],
  ] as const) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = level;
    o.connect(g).connect(warmth);
    o.start();
  }
  const breathe = ctx.createGain();
  breathe.gain.value = 0.8;
  lfo(0.07, 0.2, breathe.gain);
  warmth.connect(breathe).connect(drone);
  drone.connect(dry);
  const droneSend = ctx.createGain();
  droneSend.gain.value = 0.6;
  drone.connect(droneSend).connect(verb);

  // ---------- shimmer: a slow chord high above, mostly reverb
  const shimmer = ctx.createGain();
  shimmer.gain.value = 0;
  const air = ctx.createBiquadFilter();
  air.type = "lowpass";
  air.frequency.value = 2400;
  for (const f of [220, 329.63, 493.88, 554.37, 659.25]) {
    for (const d of [-3, 3]) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      o.detune.value = d + (rand() - 0.5) * 2;
      const g = ctx.createGain();
      g.gain.value = 0.5;
      lfo(0.05 + rand() * 0.08, 0.45, g.gain);
      o.connect(g).connect(air);
      o.start();
    }
  }
  air.connect(shimmer);
  const shimmerDry = ctx.createGain();
  shimmerDry.gain.value = 0.25;
  shimmer.connect(shimmerDry).connect(dry);
  shimmer.connect(verb);

  // ---------- travel: a whoosh that follows scroll speed
  const whoosh = ctx.createGain();
  whoosh.gain.value = 0;
  const rush = ctx.createBiquadFilter();
  rush.type = "bandpass";
  rush.frequency.value = 600;
  rush.Q.value = 0.6;
  loop().connect(rush).connect(whoosh);
  whoosh.connect(dry);
  const whooshSend = ctx.createGain();
  whooshSend.gain.value = 0.4;
  whoosh.connect(whooshSend).connect(verb);

  // ---------- stars: chimes from a pentatonic scale in A, far away
  const notes = [880, 987.77, 1108.73, 1318.51, 1479.98, 1760, 1975.53, 2217.46, 2637.02];
  const stars = ctx.createGain();
  stars.gain.value = 0;
  stars.connect(verb);
  const starsDry = ctx.createGain();
  starsDry.gain.value = 0.18;
  stars.connect(starsDry).connect(dry);
  const chime = (at: number) => {
    const f = notes[Math.floor(rand() * notes.length)];
    const pan = ctx.createStereoPanner();
    pan.pan.value = rand() * 1.6 - 0.8;
    pan.connect(stars);
    for (const [ratio, level, decay] of [
      [1, 1, 2.6],
      [2.76, 0.35, 1.1],
      [5.4, 0.12, 0.5],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f * ratio;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(level, at + 0.012);
      g.gain.setTargetAtTime(0, at + 0.02, decay / 4);
      o.connect(g).connect(pan);
      o.start(at);
      o.stop(at + decay * 1.6);
    }
  };

  let depth = 0;
  let speed = 0;
  let on = false;
  let next = 0;

  /** How deep the visitor is: 0 at the top of the page, 1 at the end. */
  const setDepth = (d: number) => {
    depth = Math.min(1, Math.max(0, d));
    glide(wind.gain, on ? 0.13 + 0.04 * depth : 0, 1.2);
    glide(gust.frequency, 380 + depth * 260, 2);
    glide(drone.gain, on ? 0.15 * smooth(depth, 0.05, 0.55) : 0, 1.5);
    glide(warmth.frequency, 130 + depth * 520, 1.5);
    glide(shimmer.gain, on ? 0.022 * smooth(depth, 0.28, 0.8) : 0, 2);
    glide(air.frequency, 1200 + depth * 2600, 2);
    glide(stars.gain, on ? 0.05 * smooth(depth, 0.45, 0.95) : 0, 1);
  };

  /** Scroll speed in screens per second: faster travel, louder rush. */
  const setSpeed = (v: number) => {
    speed = Math.min(1, Math.abs(v) / 2.5);
    glide(whoosh.gain, on ? 0.09 * speed : 0, speed > 0.05 ? 0.15 : 0.6);
    glide(rush.frequency, 500 + speed * 1600, 0.3);
  };

  /** Call often; it plays a star now and then, more of them deeper in. */
  const tick = () => {
    const amount = smooth(depth, 0.45, 0.95);
    if (!on || amount <= 0 || now() < next) return;
    chime(now() + 0.02);
    next = now() + (9 - 6.5 * amount) * (0.6 + rand() * 0.8);
  };

  return {
    setDepth,
    setSpeed,
    tick,
    /** Fade the whole universe in or out. */
    setOn(play: boolean, fade = 1.8) {
      on = play;
      master.gain.cancelScheduledValues(now());
      master.gain.setTargetAtTime(play ? 0.3 : 0, now(), play ? fade / 3 : 0.25);
      setDepth(depth);
      setSpeed(play ? speed * 2.5 : 0);
      if (play) next = now() + 2;
    },
    /** For tests: play one star at a time */
    chime,
  };
}
