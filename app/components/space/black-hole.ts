import { clamp, dither, hash, rect, type Ctx } from "./draw";

/** The black hole. `glow` runs from the faintest light to the strongest, against the sky; `over` is the
 * same for the part of the disc that crosses the shadow. */
export function drawBlackHole(ctx: Ctx, cx: number, cy: number, r: number, t: number, glow: string[], over: string[], shadow: string) {
  const TILT = -0.17;
  const cos = Math.cos(TILT);
  const sin = Math.sin(TILT);
  const wide = Math.ceil(r * 3.1);
  const high = Math.ceil(r * 1.9);
  for (let dy = -high; dy <= high; dy++) {
    // It runs off the screen: skip what nobody sees.
    for (let dx = -wide; dx <= wide && cx + dx < ctx.canvas.width; dx++) {
      const u = dx * cos + dy * sin;
      const v = dy * cos - dx * sin;
      const d = Math.hypot(u, v) / r;
      // The disc, almost edge-on. Its near side crosses in front of the shadow.
      const flat = (v + r * 0.2) * 7.5;
      const e = Math.hypot(u, flat) / r;
      let light = 0;
      if (e > 1.12 && e < 3 && (flat > 0 || d > 1)) {
        const band = Math.floor(e * 7);
        const streak = Math.sin(Math.atan2(flat, u) * 2 + hash(band) * 6 - (t * 2.4) / e);
        light = (1 - (e - 1.12) / 1.88) ** 0.7 * (0.8 + streak * 0.24) * (1 - u / (r * 9));
      }
      if (d < 1) rect(ctx, shadow, cx + dx, cy + dy);
      // Its far side, bent into a ring over and under the shadow.
      if (d >= 1 && d < 1.85) {
        const band = Math.floor(d * 11);
        const streak = Math.sin(Math.atan2(v, u) * 2 + hash(band + 40) * 6 - t * 0.9);
        const bent = d < 1.09 ? 1 : (1 - (d - 1.09) / 0.76) ** 1.4 * (v < 0 ? 0.95 : 0.6) * (0.82 + streak * 0.22);
        light = Math.max(light, bent);
      }
      const colors = d < 1 ? over : glow;
      const level = Math.floor(clamp(light) * colors.length + dither(cx + dx, cy + dy) - 1);
      if (level >= 0) rect(ctx, colors[Math.min(level, colors.length - 1)], cx + dx, cy + dy);
    }
  }
}
