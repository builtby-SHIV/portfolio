"use client";

import { useEffect, useRef } from "react";
import { MusicButton } from "./Music";

/* The landing-page banner, in pixel art: a 911 on a long drive down a coast road, at sunset in
 * the light theme and by moonlight, lamps on, in the dark one. Gulls cross the bay, and now and
 * then a kraken looks in. The ground below the road is the sheet's own colour.
 *
 * Everything is measured in art pixels on a small canvas that CSS scales up. Shapes land on whole
 * pixels in flat palette colours; the car and the kraken are drawn as vectors, then "hardened". */

const CRUISE = 50; // art pixels per second
const BOOST = 70; // extra speed right after a click
const STEP = 1 / 120;

const KRAKEN_LIFE = 11; // seconds from first ripple to last
const KRAKEN_FIRST = 7; // seconds into the drive
const KRAKEN_REST = 35; // seconds between visits, at least

const wrap = (n: number, size: number) => ((n % size) + size) % size;
const hash = (n: number) => {
  const s = Math.sin(n * 91.7 + 4.1) * 47453.13;
  return s - Math.floor(s);
};
const ease = (n: number) => {
  const t = Math.min(1, Math.max(0, n));
  return t * t * (3 - 2 * t);
};

/** Height of the headlands beside the road, 0–1; 0 is open sea. `u` is in their own drifting space. */
const HEADLAND_DRIFT = 0.42;
const headland = (u: number) =>
  Math.max(0, 0.55 * Math.sin(u / 70) + 0.35 * Math.sin(u / 32 + 2) + 0.05 * Math.sin(u / 8));

/** Height of a mountain skyline, 0–1: sharp peaks over rounded valleys. */
const skyline = (x: number, size: number, seed: number) =>
  0.62 * (1 - Math.abs(Math.sin(x / size + seed))) +
  0.27 * (1 - Math.abs(Math.sin(x / (size * 0.43) + seed * 2.3))) +
  0.11 * (1 - Math.abs(Math.sin(x / (size * 0.17) + seed * 5.1)));

/** The drive so far. */
class Drive {
  x = 130;
  time = 0;
  /** 1 right after a click, easing back to 0; `push` is the same, smoothed. */
  boost = 0;
  push = 0;
  puffs: { x: number; life: number }[] = [];
  /** The kraken's visit: where across the frame (0–1), and for how long so far. */
  kraken: { at: number; age: number } | null = null;
  private nextKraken = KRAKEN_FIRST;

  floorIt() {
    this.boost = 1;
  }

  /** How far out of the water the kraken is, 0–1. */
  get surfaced() {
    const age = this.kraken?.age ?? 0;
    return ease(age / 2.6) * ease((KRAKEN_LIFE - age) / 2.2);
  }

  /** It only comes up where the view to the sea will stay open for a while. */
  private lookForKraken(width: number) {
    for (const at of Math.random() < 0.5 ? [0.25, 0.83] : [0.83, 0.25]) {
      const u = at * width + this.x * HEADLAND_DRIFT;
      let open = true;
      for (let ahead = -20; ahead <= 140; ahead += 10) open &&= headland(u + ahead) < 0.2;
      if (open) {
        this.kraken = { at, age: 0 };
        return;
      }
    }
  }

  step(dt: number, width: number) {
    this.time += dt;
    this.boost *= Math.exp(-dt * 0.9);
    this.push += (this.boost - this.push) * Math.min(1, dt * 2.5);
    this.x += (CRUISE + BOOST * this.push) * dt;
    if (this.boost > 0.45 && Math.random() < dt * 16) this.puffs.push({ x: this.x, life: 1 });
    for (const p of this.puffs) p.life -= dt * 1.2;
    this.puffs = this.puffs.filter((p) => p.life > 0);

    if (this.kraken) {
      this.kraken.age += dt;
      if (this.kraken.age > KRAKEN_LIFE) {
        this.kraken = null;
        this.nextKraken = this.time + KRAKEN_REST + Math.random() * 20;
      }
    } else if (this.time > this.nextKraken) this.lookForKraken(width);
  }
}

const COLORS = [
  "sky-1", "sky-2", "sky-3", "sky-4", "sky-5", "sun", "cloud", "far", "mid", "sea", "wave", "glint", "hill",
  "trunk", "leaf", "leaf-light", "road", "edge", "dash", "body", "body-low", "shine", "glass", "trim", "rim",
  "lamp", "tail", "kraken", "kraken-low", "sucker", "bird",
] as const;
type Palette = Record<(typeof COLORS)[number] | "page", string> & { night: boolean };

function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const colors = Object.fromEntries(COLORS.map((name) => [name, v(`--drive-${name}`)]));
  return { ...colors, page: v("--bg"), night: document.documentElement.classList.contains("dark") } as Palette;
}

type Ctx = CanvasRenderingContext2D;

function makeLayer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", { willReadFrequently: true })!;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Turns a smooth drawing into pixel art: every pixel is fully on or off, in one of `colors` (#rrggbb). */
function harden(ctx: Ctx, colors: string[]) {
  const image = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  const d = image.data;
  const palette = colors.map(rgb);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) {
      d[i + 3] = 0;
      continue;
    }
    let best = Infinity;
    let pick = palette[0];
    for (const p of palette) {
      const off = (d[i] - p[0]) ** 2 + (d[i + 1] - p[1]) ** 2 + (d[i + 2] - p[2]) ** 2;
      if (off < best) {
        best = off;
        pick = p;
      }
    }
    [d[i], d[i + 1], d[i + 2]] = pick;
    d[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

const rect = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};

const disc = (ctx: Ctx, color: string, cx: number, cy: number, r: number) => {
  for (let y = -Math.floor(r); y <= r; y++) {
    const half = Math.round(Math.sqrt(r * r - y * y));
    rect(ctx, color, cx - half, cy + y, half * 2 + 1, 1);
  }
};

/* ── The car ──
 * Drawn once per theme from an outline in centimetres (450 long), nose to the right. */
const CAR = { w: 78, h: 24, scale: 0.165, rear: 18, front: 59, wheelY: 18 };

function makeCar(c: Palette) {
  const ctx = makeLayer(CAR.w, CAR.h);
  const shape = (color: string, path: string) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  };
  const line = (color: string, width: number, path: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  };
  ctx.save();
  ctx.translate(2, CAR.h - 1);
  ctx.scale(CAR.scale, CAR.scale);
  // Rear wing, splitter, body, shaded flank.
  line(c.trim, 9, "M46-74 34-112");
  shape(c.body, "M-10-122H62V-110H-10Z");
  shape(c.trim, "M-10-122H2V-98H-10Z");
  shape(c.trim, "M4-20H452V-9H4Z");
  shape(
    c.body,
    "M18-18C6-28 0-50 7-64 10-74 20-79 36-81 72-87 114-106 166-114 200-119 234-118 256-111 284-102 306-90 326-79 354-81 384-78 406-65 426-54 441-42 447-30 449-24 446-17 436-15H24Z",
  );
  shape(c["body-low"], "M3-42H450V-15H14Z");
  shape(c.shine, "M30-78 90-84 160-72 160-66 90-76 30-70ZM330-76 384-73 400-64 330-70Z");
  shape(c.trim, "M128-24H318V-12H128ZM412-34H452V-22H412ZM150-58 166-58 158-36 146-36Z");
  // Windows with a pillar, lamps.
  shape(c.glass, "M310-79 256-106C232-112 200-112 176-108 154-104 136-94 120-79Z");
  shape(c.shine, "M250-104 262-100 240-80 228-80Z");
  line(c.trim, 6, "M184-110 176-78");
  shape(c.lamp, "M398-66 412-62 424-50 416-46 402-52Z");
  shape(c.tail, "M4-66H26V-56H2Z");
  ctx.restore();
  harden(ctx, [c.trim, c.body, c["body-low"], c.shine, c.glass, c.lamp, c.tail]);
  for (const x of [CAR.rear, CAR.front]) {
    disc(ctx, c.trim, x, CAR.wheelY, 5.6);
    disc(ctx, c.rim, x, CAR.wheelY, 3.4);
  }
  return ctx.canvas;
}

/** The car never bobs or tilts: it is a still sprite, and only its wheels move. */
function drawCar(ctx: Ctx, sprite: HTMLCanvasElement, x: number, ground: number, drive: Drive, c: Palette) {
  const top = ground - CAR.h + 1;
  rect(ctx, c.trim, x + 4, ground, CAR.w - 6, 1);
  ctx.drawImage(sprite, x, top);
  const cross = Math.floor(drive.x / 8) % 2 === 0;
  for (const wheel of [CAR.rear, CAR.front]) {
    const cx = x + wheel;
    const cy = top + CAR.wheelY;
    for (const i of [-2, -1, 1, 2]) {
      if (cross) {
        rect(ctx, c.trim, cx + i, cy, 1, 1);
        rect(ctx, c.trim, cx, cy + i, 1, 1);
      } else {
        rect(ctx, c.trim, cx + i, cy + i, 1, 1);
        rect(ctx, c.trim, cx + i, cy - i, 1, 1);
      }
    }
  }
  if (!c.night) return;
  // Lamps after dark: just a few lit pixels at the nose.
  const lampY = ground - 9;
  for (const [dx, dy] of [[0, 0], [2, 0], [1, -1], [1, 1], [4, 0], [3, 1]]) {
    rect(ctx, c.lamp, x + CAR.w - 3 + dx, lampY + dy, 1, 1);
  }
}

/* ── The kraken ── */
const KRAKEN = { w: 96, h: 56 };
/** Where each tentacle leaves the water, its length, lean and curl, and how late it rises. */
const TENTACLES: [base: number, length: number, lean: number, curl: number, late: number][] = [
  [-32, 27, -0.45, -2.7, 0.3],
  [-20, 43, -0.42, 2.3, 0.12],
  [21, 46, 0.4, -2.2, 0.2],
  [33, 26, 0.5, 2.8, 0.36],
];

/** The kraken surfacing in the bay, its waterline at y. */
function drawKraken(ctx: Ctx, layer: Ctx, x: number, y: number, carX: number, drive: Drive, c: Palette) {
  const up = drive.surfaced;
  const t = Math.floor(drive.time * 12) / 12; // a sprite's frame rate
  const water = KRAKEN.h - 1;
  const middle = KRAKEN.w / 2;
  const suckers: [number, number][] = [];

  layer.clearRect(0, 0, KRAKEN.w, KRAKEN.h);
  layer.lineCap = "round";
  TENTACLES.forEach(([base, length, lean, curl, late], arm) => {
    const out = ease((up - late * 0.8) / (1 - late * 0.8));
    let px = middle + base;
    let py = water + 3 + (1 - out) * (length + 6);
    layer.strokeStyle = c.kraken;
    for (let i = 0; i < 24; i++) {
      const s = i / 24;
      // Straight at the root, curling harder toward the tip, always swaying.
      const angle = -Math.PI / 2 + lean * s * 1.4 + curl * s ** 3 * 1.5 + Math.sin(t * 1.3 + arm * 1.9 - s * 3) * 0.4 * s;
      const nx = px + (Math.cos(angle) * length) / 24;
      const ny = py + (Math.sin(angle) * length) / 24;
      layer.lineWidth = 5.2 * (1 - s) ** 0.8 + 1.2;
      layer.beginPath();
      layer.moveTo(px, py);
      layer.lineTo(nx, ny);
      layer.stroke();
      if (i % 4 === 2 && i < 19) suckers.push([nx + Math.sign(curl), ny]);
      px = nx;
      py = ny;
    }
  });
  const sink = Math.round((1 - up) * 38 + Math.sin(t * 1.2) * 0.7);
  const head = (color: string, path: string) => {
    layer.save();
    layer.translate(middle, water + sink);
    layer.fillStyle = color;
    layer.fill(new Path2D(path));
    layer.restore();
  };
  head(c.kraken, "M-9 6C-7-3-14-10-12-19-10-27-4-31 1-32 7-30 12-26 13-18 14-10 7-3 9 6Z");
  head(c["kraken-low"], "M6-30C12-26 13-20 13-17 14-10 7-3 9 6H4C3-4 9-10 9-18 9-24 7-28 6-30Z");
  harden(layer, [c.kraken, c["kraken-low"]]);

  for (const [sx, sy] of suckers) rect(layer, c.sucker, Math.floor(sx), Math.floor(sy), 1, 1);
  for (const [sx, sy, w] of [[-6, -23, 2], [-2, -27, 1], [3, -24, 2], [-8, -19, 1], [0, -20, 1]]) {
    rect(layer, c.sucker, middle + sx, water + sink + sy, w, w);
  }
  // Eyes that follow the car, a blink now and then, and a heavy brow.
  const eyeY = water + sink - 12;
  const look = x < carX ? 2 : 0;
  for (const side of [-1, 1]) {
    const ex = middle + (side < 0 ? -7 : 3);
    if (t % 3.7 < 0.14) rect(layer, c.trim, ex, eyeY + 2, 4, 1);
    else {
      rect(layer, c.lamp, ex, eyeY, 4, 4);
      rect(layer, c.trim, ex + look, eyeY, 2, 4);
    }
    rect(layer, c.kraken, side < 0 ? ex + 2 : ex, eyeY, 2, 1);
    rect(layer, c.trim, side < 0 ? ex - 1 : ex + 3, eyeY - 2, 2, 1);
    rect(layer, c.trim, ex + 1, eyeY - 1, 2, 1);
    rect(layer, c.trim, side < 0 ? ex + 3 : ex - 1, eyeY, 2, 1);
  }

  const left = Math.round(x - middle);
  ctx.drawImage(layer.canvas, left, y - water);

  // Foam where it breaks the surface, and drops thrown up as it moves.
  const age = drive.kraken?.age ?? 0;
  const spread = Math.min(1, age / 0.9, (KRAKEN_LIFE - age) / 0.9);
  for (let i = -5; i <= 5; i++) {
    const w = 3 + (Math.floor(t * 3 + i * 1.7) % 3);
    rect(ctx, i % 2 ? c.wave : c.rim, x + i * 8 * spread - 2, y + 1 + (i % 2 ? 1 : 0), w, 1);
  }
  if (up > 0.04 && up < 0.96) {
    for (let i = 0; i < 12; i++) {
      const fly = wrap(t * 1.1 + hash(i), 1);
      rect(ctx, c.rim, x + (hash(i + 40) - 0.5) * (34 + fly * 24), y - 4 * (7 + hash(i + 80) * 10) * fly * (1 - fly), 1, 1);
    }
  }
}

/* ── The scene ── */
const WINGS = [
  [[-3, -2], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [3, -2]],
  [[-3, 0], [-2, -1], [-1, -1], [0, 0], [1, -1], [2, -1], [3, 0]],
  [[-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 1]],
];

/** Two flocks of gulls crossing the bay in opposite directions. They climb when the kraken is up. */
function drawBirds(ctx: Ctx, w: number, horizon: number, drive: Drive, c: Palette) {
  const t = drive.time;
  for (const [seed, count, speed, height] of [
    [3, 5, 6, 0.62],
    [17, 3, -8, 0.36],
  ]) {
    const span = w + 90;
    const lead = wrap(hash(seed) * span + w * 0.5 + t * speed, span) - 45;
    for (let i = 0; i < count; i++) {
      const row = Math.ceil(i / 2); // a loose V behind the leader
      const x = Math.round(lead - Math.sign(speed) * row * 8);
      const y = Math.round(horizon * height + (i % 2 ? 1 : -1) * row * 3 + Math.sin(t * 0.8 + i) - drive.surfaced * 5);
      // A few beats, then a glide.
      const beating = Math.sin(t * 0.8 + i * 0.9 + seed) > -0.3;
      const wings = WINGS[beating ? [0, 1, 2, 1][Math.floor(t * 8 + i) % 4] : 1];
      for (const [dx, dy] of wings) rect(ctx, c.bird, x + dx, y + dy, 1, 1);
    }
  }
}

function drawTree(ctx: Ctx, x: number, foot: number, seed: number, c: Palette) {
  const tall = 11 + Math.floor(hash(seed + 31) * 8);
  if (hash(seed + 12) < 0.4) {
    // Cypress
    rect(ctx, c.trunk, x, foot - 2, 1, 2);
    for (let i = 0; i < tall; i++) {
      const half = Math.round(Math.sin(((i + 1) / (tall + 1)) ** 0.7 * Math.PI) * 2.2);
      rect(ctx, c.leaf, x - half, foot - 2 - tall + i, half * 2 + 1, 1);
      if (half > 1) rect(ctx, c["leaf-light"], x - half, foot - 2 - tall + i, 1, 1);
    }
    return;
  }
  // Umbrella pine
  rect(ctx, c.trunk, x, foot - tall, 1, tall);
  rect(ctx, c.trunk, x - 2, foot - tall + 2, 1, 1);
  rect(ctx, c.trunk, x - 1, foot - tall + 3, 1, 1);
  rect(ctx, c.trunk, x + 2, foot - tall + 2, 1, 1);
  rect(ctx, c.trunk, x + 1, foot - tall + 3, 1, 1);
  [[-4, 9], [-6, 13], [-6, 13], [-4, 9]].forEach(([dx, width], i) => {
    rect(ctx, c.leaf, x + dx, foot - tall - 2 + i, width, 1);
    if (i < 2) rect(ctx, c["leaf-light"], x + dx + 1, foot - tall - 2 + i, width - 5 - i * 3, 1);
  });
}

const ROAD = 13;
const LANE = 9; // where on the road the wheels touch
const POLE_EVERY = 77;
const TREE_EVERY = 16;

interface Sprites {
  car: HTMLCanvasElement;
  kraken: Ctx;
}

function draw(ctx: Ctx, w: number, h: number, drive: Drive, sprites: Sprites, c: Palette) {
  const horizon = Math.round(h * 0.5);
  const road = Math.round(h * 0.76);
  const carX = Math.round(w * 0.56 - CAR.w / 2 + drive.push * w * 0.07);
  const left = Math.floor(drive.x);
  const each = (every: number, margin: number, place: (x: number, i: number) => void) => {
    for (let i = Math.floor((left - margin) / every); i * every < left + w + margin; i++) place(i * every - left, i);
  };

  // Sky in flat bands, stars, sun or moon, clouds.
  const band = Math.ceil(horizon / 5);
  (["sky-1", "sky-2", "sky-3", "sky-4", "sky-5"] as const).forEach((name, i) => rect(ctx, c[name], 0, i * band, w, band));
  if (c.night) {
    for (let i = 0; i < w / 5; i++) {
      if (Math.sin(drive.time * 1.3 + i * 2) > -0.6) rect(ctx, i % 4 ? c.cloud : c.sun, hash(i) * w, hash(i + 70) * horizon * 0.8, 1, 1);
    }
  }
  const sunX = Math.round(w * 0.27);
  disc(ctx, c.sun, sunX, Math.round(c.night ? horizon * 0.4 : horizon * 0.7), c.night ? 5.5 : 9.5);
  for (let i = 0; i < Math.ceil(w / 60); i++) {
    const x = wrap(hash(i + 11) * 60 + i * 62 - drive.x * 0.02 - drive.time * 0.5, w + 60) - 40;
    const y = 4 + Math.floor(hash(i + 23) * horizon * 0.35);
    rect(ctx, c.cloud, x + 5, y, 13, 1);
    rect(ctx, c.cloud, x, y + 1, 26, 1);
    rect(ctx, c.cloud, x + 8, y + 2, 24, 1);
  }

  // Mountains across the bay, then the sea.
  for (const [color, size, seed, height, parallax] of [
    [c.far, 56, 0.5, 0.42, 0.03],
    [c.mid, 39, 2.2, 0.27, 0.07],
  ] as const) {
    const drift = Math.floor(drive.x * parallax);
    for (let x = 0; x < w; x++) {
      const tall = Math.round(h * height * Math.max(0, skyline(x + drift, size, seed) - 0.18));
      if (tall) rect(ctx, color, x, horizon - tall, 1, tall);
    }
  }
  rect(ctx, c.sea, 0, horizon, w, h - horizon);
  for (let i = 0; i < w / 6; i++) {
    const row = Math.floor(hash(i + 4) * (road - horizon - 2));
    const x = wrap(hash(i) * w - drive.x * (0.08 + row * 0.008), w + 8) - 4;
    if (Math.sin(drive.time * 1.6 + i * 2.4) > -0.4) rect(ctx, c.wave, x, horizon + 1 + row, 3 + (i % 3), 1);
  }
  for (let row = 1; row < road - horizon; row += 2) {
    const sway = Math.round(Math.sin(drive.time * 1.8 + row * 1.9) * 2);
    const width = 3 + ((row * 5) % 7);
    if (Math.sin(drive.time * 1.2 + row * 2.7) > -0.5) rect(ctx, c.glint, sunX + sway - width / 2, horizon + row, width, 1);
  }

  if (drive.kraken) {
    const water = horizon + Math.round((road - horizon) * 0.62);
    drawKraken(ctx, sprites.kraken, Math.round(drive.kraken.at * w), water, carX + CAR.w / 2, drive, c);
  }

  // Headlands come and go, so the view keeps opening back up to the sea.
  const drift = Math.floor(drive.x * HEADLAND_DRIFT);
  for (let x = 0; x < w; x++) {
    const tall = Math.round(headland(x + drift) * h * 0.24);
    if (tall) rect(ctx, c.hill, x, road - tall, 1, tall);
  }
  drawBirds(ctx, w, horizon, drive, c);

  // Telephone poles and their sagging wires.
  each(POLE_EVERY, POLE_EVERY, (x) => {
    rect(ctx, c.trunk, x, road - 24, 1, 24);
    rect(ctx, c.trunk, x - 2, road - 22, 5, 1);
    for (let i = 0; i < POLE_EVERY; i++) {
      const s = i / POLE_EVERY;
      rect(ctx, c.trunk, x + i, road - 22 + 4 * 5 * s * (1 - s), 1, 1);
    }
  });
  // Stands of trees with open views between them.
  each(TREE_EVERY, 20, (x, i) => {
    if (hash(Math.floor(i / 5) + 60) < 0.5 || hash(i) < 0.3) return;
    drawTree(ctx, x + Math.floor(hash(i + 7) * 11), road, i, c);
  });
  // Guardrail along some stretches.
  each(6, 6, (x, i) => {
    if (hash(Math.floor(i / 26) + 9) < 0.45) return;
    rect(ctx, c.edge, x, road - 3, 6, 1);
    rect(ctx, c.edge, x, road - 2, 1, 2);
  });

  // The road, then the ground in front of it, which is the page.
  rect(ctx, c.road, 0, road, w, ROAD);
  rect(ctx, c.edge, 0, road, w, 1);
  each(16, 16, (x) => rect(ctx, c.dash, x, road + 6, 8, 1));
  rect(ctx, c.page, 0, road + ROAD, w, h);

  for (const p of drive.puffs) {
    const size = p.life > 0.6 ? 2 : 1;
    rect(ctx, c.edge, p.x - left + carX - 2, road + LANE - 3 - (1 - p.life) * 5, size, size);
  }
  drawCar(ctx, sprites.car, carX, road + LANE, drive, c);
}

export default function DriveBanner({ music }: { music: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const driveRef = useRef<Drive | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const banner = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !banner || !ctx) return;

    const drive = (driveRef.current ??= new Drive());
    let palette = readPalette(banner);
    const sprites: Sprites = { car: makeCar(palette), kraken: makeLayer(KRAKEN.w, KRAKEN.h) };
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let owed = 0;
    let inView = true;

    const paint = () => {
      if (width) draw(ctx, width, height, drive, sprites, palette);
    };
    const loop = (now: number) => {
      owed += Math.min(0.05, last ? (now - last) / 1000 : STEP);
      last = now;
      for (; owed >= STEP; owed -= STEP) drive.step(STEP, width);
      paint();
      frame = requestAnimationFrame(loop);
    };
    // Reduced motion: a still scene.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!reduced.matches && inView && !document.hidden) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      // Whole art pixels only; the banner clips the last partial column.
      const size = banner.clientWidth < 560 ? 2 : 3;
      width = canvas.width = Math.ceil(banner.clientWidth / size);
      height = canvas.height = Math.ceil(banner.clientHeight / size);
      canvas.style.width = `${width * size}px`;
      canvas.style.height = `${height * size}px`;
      paint();
    });
    const view = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    const theme = new MutationObserver(() => {
      palette = readPalette(banner);
      sprites.car = makeCar(palette);
      paint();
    });

    resize.observe(banner);
    view.observe(banner);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className="banner">
      <canvas ref={canvasRef} className="banner-canvas" aria-hidden="true" onClick={() => driveRef.current?.floorIt()} />
      {music && <MusicButton />}
    </div>
  );
}
