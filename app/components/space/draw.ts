/* What the page background hands its scene each frame, and the pixel-art drawing helpers. */

export type Ctx = CanvasRenderingContext2D;
export type Point = { x: number; y: number };
/** The screen in drawn px. The sheet covers `left` to `right`, so the margins are what people see. */
export type Layout = { w: number; h: number; left: number; right: number };
/** A round point of light. Position is in drawn pixels, `size` in css px; `glow` is how far its halo reaches. */
export type Light = Point & { color: string; size: number; power: number; glow?: number };
export type Frame = {
  ctx: Ctx;
  /** The still parts, already painted under this frame. */
  still: Ctx;
  t: number;
  dt: number;
  dark: boolean;
  /** Where the pointer is, while it is over the background. */
  cursor: Point | null;
  /** Stars go here instead of on `ctx`: they are drawn on top at full sharpness, so they can be round. */
  lights: Light[];
  /** Drawn last, on the full-size canvas; `sharp` is how many of its pixels make one drawn pixel. */
  top: ((screen: Ctx, sharp: number) => void)[];
  /** Clicks on the background since the last frame. */
  taps: Point[];
};

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const wrap = (n: number, size: number) => ((n % size) + size) % size;
export const hash = (n: number) => {
  const s = Math.sin(n * 91.7 + 4.1) * 47453.13;
  return s - Math.floor(s);
};
export const dither = (x: number, y: number) => BAYER[wrap(Math.round(y), 4) * 4 + wrap(Math.round(x), 4)];

export function rect(ctx: Ctx, color: string, x: number, y: number, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
