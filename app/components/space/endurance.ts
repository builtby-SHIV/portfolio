import { type Ctx, type Point } from "./draw";

/* The Endurance: twelve modules in a ring around a hub, forever turning. It is drawn afresh on the pixel
 * grid each frame, as fine as the fighters, and the light stays put while the ship turns under it. */

const SIZE = 53; // ship pixels, two to a scene pixel
const RING = 20; // from the hub to the middle of a module
const STEP = Math.PI / 6;
const SPIN = 0.32; // radians a second

type Tones = { light: string; mid: string; low: string; dark: string; lamp: string; edge: string | null };
const DARK: Tones = { light: "#eef1f6", mid: "#a9b2c0", low: "#667081", dark: "#2c3442", lamp: "#ffd28a", edge: null };
const LIGHT: Tones = { light: "#ffffff", mid: "#bcc5d2", low: "#7f8a9c", dark: "#3a465a", lamp: "#f08a24", edge: "#3a465a" };

/** How a side that faces the way (x, y) is lit, with the light coming from the black hole above. */
const lit = (x: number, y: number, c: Tones) => {
  const facing = -y * 0.9 + x * 0.35;
  return facing > 0.35 ? c.light : facing < -0.35 ? c.low : c.mid;
};

function colorAt(dx: number, dy: number, turn: number, c: Tones): string | null {
  const d = Math.hypot(dx, dy);
  if (d > RING + 6) return null;

  // The ring. Work in the frame of the nearest module: `out` from the hub, `along` the ring.
  const n = Math.round((Math.atan2(dy, dx) - turn) / STEP);
  const a = n * STEP + turn;
  const ox = Math.cos(a);
  const oy = Math.sin(a);
  const out = dx * ox + dy * oy - RING;
  const along = dy * ox - dx * oy;
  const big = n % 3 === 0; // engines and landers are chunkier than the living quarters
  const deep = big ? 4 : 3;
  const half = big ? 4.2 : 3.6;
  if (Math.abs(out) <= deep && Math.abs(along) <= half) {
    if (out > deep - 1.1) return lit(ox, oy, c);
    if (out < -deep + 1.1) return lit(-ox, -oy, c);
    if (Math.abs(along) > half - 1) return lit(-oy * Math.sign(along), ox * Math.sign(along), c);
    if (Math.hypot(out, along) < 0.9) return big ? c.lamp : c.dark;
    return c.mid;
  }
  if (Math.abs(d - RING) <= 1.1) return c.low;

  // The hub, and the spokes that hold it.
  const u = dx * Math.cos(turn) + dy * Math.sin(turn);
  const v = dy * Math.cos(turn) - dx * Math.sin(turn);
  if (Math.abs(u) <= 4.5 && Math.abs(v) <= 3.2) {
    if (Math.hypot(u, v) < 1.3) return c.dark;
    return Math.abs(u) > 3.4 || Math.abs(v) > 2.2 ? c.low : c.light;
  }
  if (d < RING && Math.abs(v) <= 1) return Math.abs(u) % 4 < 1 ? c.dark : c.mid;
  if (d < RING && Math.abs(u) <= 0.6) return c.low;
  return null;
}

export function makeEndurance() {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = SIZE;
  const ctx = sprite.getContext("2d");
  const mid = (SIZE - 1) / 2;

  /** Draws it around `at` on the full-size canvas. */
  return (screen: Ctx, sharp: number, at: Point, t: number, dark: boolean) => {
    if (!ctx) return;
    const c = dark ? DARK : LIGHT;
    const grid: (string | null)[] = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) grid.push(colorAt(x - mid, y - mid, t * SPIN, c));
    ctx.clearRect(0, 0, SIZE, SIZE);
    grid.forEach((color, i) => {
      const x = i % SIZE;
      const beside = () => (x > 0 && grid[i - 1]) || (x < SIZE - 1 && grid[i + 1]) || grid[i - SIZE] || grid[i + SIZE];
      const paint = color ?? (c.edge && beside() ? c.edge : null);
      if (!paint) return;
      ctx.fillStyle = paint;
      ctx.fillRect(x, (i - x) / SIZE, 1, 1);
    });
    const size = (SIZE * sharp) / 2;
    screen.drawImage(sprite, Math.round(at.x * sharp - size / 2), Math.round(at.y * sharp - size / 2), size, size);
  };
}
