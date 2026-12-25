import { clamp, dither, hash, rect, type Ctx, type Point } from "./draw";

export type Hole = Point & { r: number };
/** `glow` runs from the faintest light to the strongest, against the sky; `over` is the same for the part of
 * the disc that crosses the shadow. `day` is for a pale sky, where light has to be drawn as colour. */
export type HoleLook = { glow: string[]; over: string[]; shadow: string; day: boolean };

const TILT = -0.17;
const COS = Math.cos(TILT);
const SIN = Math.sin(TILT);

/** Where a point is, seen from the hole: `d` straight out, and `e` out along the disc, which is almost
 * edge-on. Both count in shadow widths. `flat` is above 0 on the near side of the disc. */
function place(dx: number, dy: number, r: number) {
  const u = dx * COS + dy * SIN;
  const v = dy * COS - dx * SIN;
  const flat = (v + r * 0.2) * 7.5;
  return { u, v, flat, d: Math.hypot(u, v) / r, e: Math.hypot(u, flat) / r };
}

/** Whether the hole or its light hides the stars at a point. */
export function hidesStars(p: Point, { x, y, r }: Hole) {
  const { d, e } = place(p.x - x, p.y - y, r);
  return d < 1.5 || e < 2.8;
}

/** The black hole. */
export function drawBlackHole(ctx: Ctx, { x: cx, y: cy, r }: Hole, t: number, { glow, over, shadow, day }: HoleLook) {
  const wide = Math.ceil(r * 3.1);
  const high = Math.ceil(r * 1.9);
  for (let dy = -high; dy <= high; dy++) {
    // It runs off the screen: skip what nobody sees.
    for (let dx = -wide; dx <= wide && cx + dx < ctx.canvas.width; dx++) {
      const { u, v, flat, d, e } = place(dx, dy, r);
      let light = 0;
      // The disc. Its near side crosses in front of the shadow.
      const onDisc = e > 1.12 && e < 3 && (flat > 0 || d > 1);
      if (onDisc) {
        const band = Math.floor(e * 7);
        const streak = Math.sin(Math.atan2(flat, u) * 2 + hash(band) * 6 - (t * 2.4) / e);
        light = (1 - (e - 1.12) / 1.88) ** 0.7 * (0.8 + streak * (day ? 0.14 : 0.24)) * (1 - u / (r * 9));
      }
      if (d < 1) rect(ctx, shadow, cx + dx, cy + dy);
      // The far side of the disc, its light bent into a ring over and under the shadow. By day the ring
      // is a strong colour, not a glare, so it must not cut through the disc in front of it.
      if (d >= 1 && d < 1.85 && !(day && onDisc && flat > 0 && light > 0.3)) {
        const streak = Math.sin(Math.atan2(v, u) * 2 + hash(Math.floor(d * 11) + 40) * 6 - t * 0.9);
        const rim = day ? 1.05 : 1.09;
        const bent = d < rim ? 1 : (1 - (d - rim) / (1.85 - rim)) ** (day ? 1.7 : 1.4) * (v < 0 ? 0.95 : 0.6) * (0.82 + streak * 0.22);
        light = Math.max(light, bent);
      }
      const colors = d < 1 ? over : glow;
      const raw = clamp(light) * colors.length;
      const grain = dither(cx + dx, cy + dy);
      // By day only the faintest edge gets the full grain: strong colours side by side look noisy.
      const level = Math.floor(day && raw > 1 ? raw - 0.5 + (grain - 0.5) * 0.5 : raw + grain - 1);
      if (level >= 0) rect(ctx, colors[Math.min(level, colors.length - 1)], cx + dx, cy + dy);
    }
  }
}
