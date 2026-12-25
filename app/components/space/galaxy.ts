import { clamp, dither, hash, rect, type Ctx, type Layout, type Light } from "./draw";

/* The Milky Way: a band of light from the lower left to the upper right, with a bright core in the
 * left margin, dark lanes of dust, and a great many tiny stars. */

const noise = (x: number, y: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const ease = (n: number) => n * n * (3 - 2 * n);
  const u = ease(x - x0);
  const v = ease(y - y0);
  const at = (i: number, j: number) => hash((x0 + i) * 1.37 + (y0 + j) * 7.91);
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
};
const cloud = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 5) * 0.15;

/** How bright the galaxy is at a point, 0 to 1. */
function lightAt(x: number, y: number, { w, h, left }: Layout) {
  const off = y / h - 0.84 + (x / w) * 0.78 + (cloud(x / 34, y / 34) - 0.5) * 0.12;
  const core = Math.exp(-(((x - left * 0.42) / (left * 0.55 + 8)) ** 2));
  const wide = 0.115 + core * 0.045;
  const band = Math.exp(-((off / wide) ** 2)) * (0.5 + core * 0.5);
  // The rift: dust that splits the band lengthwise, in ragged clumps.
  const rift = Math.exp(-(((off - 0.012) / 0.03) ** 2)) * clamp(cloud(x / 13 + 40, y / 13) * 2.6 - 0.75);
  return clamp(band * (0.4 + cloud(x / 15, y / 15 + 20) * 0.95) - rift * 0.5);
}

/** Paints the glow. `colors` runs from the faintest to the brightest. */
export function drawGalaxy(ctx: Ctx, layout: Layout, colors: string[]) {
  for (let y = 0; y < layout.h; y++) {
    for (let x = 0; x < layout.w; x++) {
      const level = Math.floor(lightAt(x, y, layout) * colors.length + dither(x, y) - 1);
      if (level >= 0) rect(ctx, colors[Math.min(level, colors.length - 1)], x, y);
    }
  }
}

/** Its stars: far too small to draw one by one each frame, so they are painted once. */
export function galaxyStars(layout: Layout, colors: string[]): Light[] {
  const stars: Light[] = [];
  const tries = Math.round((layout.w * layout.h) / 16);
  for (let i = 0; i < tries; i++) {
    const x = hash(i * 1.7 + 3) * layout.w;
    const y = hash(i * 2.9 + 11) * layout.h;
    const light = lightAt(x, y, layout);
    if (light * 0.9 < hash(i * 4.3 + 1)) continue;
    const big = hash(i * 6.1);
    stars.push({ x, y, color: colors[Math.floor(hash(i * 8.7) * colors.length)], size: 0.55 + big ** 6 * 0.8, power: 0.4 + hash(i * 9.1) * 0.6 });
  }
  return stars;
}
