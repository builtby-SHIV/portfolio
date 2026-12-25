import { type Ctx } from "./draw";

/* The ships, seen from above with the nose up. A small ship loses its shape when a picture of it is
 * turned, so every heading is drawn once from the map below, on the pixel grid, and kept. */

export type Kind = "xwing" | "tie" | "falcon";

/** Every sprite is a square this wide, big enough for any ship at any angle. */
export const SHIP_SIZE = 35;
const HEADINGS = 32;

/** The left half of a ship; the last column is the middle, and the right half mirrors it. */
const mirrored = (rows: string[]) => rows.map((r) => r + [...r.slice(0, -1)].reverse().join(""));

const XWING = mirrored([
  "..........l",
  "..........l",
  ".........hl",
  ".........hl",
  ".........hl",
  ".........hr",
  "g........hr",
  "g........hl",
  "g.......hll",
  "g.......hcc",
  "g.......hcc",
  "g.......hll",
  "g.....llhlb",
  "g.lllrllhll",
  "gllllrllehl",
  "hhhhhrhhehl",
  ".......eehl",
  ".......ee.h",
  ".......ff..",
]);

const TIE = mirrored([
  "hh.....",
  "ph.....",
  "ph.....",
  "ph...hh",
  "ph..hll",
  "ph..hcc",
  "pheehcc",
  "pheehll",
  "ph..hhh",
  "ph...hh",
  "ph.....",
  "ph.....",
  "hh.....",
]);

/** The Falcon: a disc with two prongs in front and the cockpit out on the right. */
const FALCON = Array.from({ length: 27 }, (_, y) =>
  Array.from({ length: 23 }, (_, x) => {
    const dx = x - 11;
    const dy = y - 16;
    const d = Math.hypot(dx, dy);
    if (Math.abs(dx) >= 2 && Math.abs(dx) <= 5 && y >= 1 + (Math.abs(dx) - 2) && y < 10) return Math.abs(dx) === 2 ? "e" : y % 4 === 3 ? "h" : "l";
    if (x >= 20 && x <= 22 && y >= 7 && y <= 11) return y < 9 ? "c" : "l";
    if (y >= 11 && y <= 13 && x >= 19 && x <= 21) return "h";
    if (d > 10.3) return ".";
    if (dy > 7.5 && Math.abs(dx) < 7) return "f";
    if (d > 9.3) return "e";
    if (d < 1.6) return "c";
    if (d < 3.4) return "h";
    if (Math.hypot(dx + 5, dy + 4) < 1.6) return "e"; // the dish
    if (dx === 0 || Math.abs(dx) === Math.abs(dy)) return "h";
    return "l";
  }).join(""),
);

const MAPS: Record<Kind, string[]> = { xwing: XWING, tie: TIE, falcon: FALCON };

type Paint = Record<string, string>;
const DARK: Record<Kind, Paint> = {
  xwing: { l: "#eceff4", h: "#aab3c1", e: "#6b7484", g: "#c4ccd8", r: "#e0503f", c: "#1c2636", b: "#5b9df0", f: "#ff9a6b" },
  tie: { l: "#dbe2ec", h: "#a3afc2", e: "#7d899c", p: "#56627a", c: "#0e1520" },
  falcon: { l: "#d5dae2", h: "#98a2b1", e: "#6a7382", c: "#1c2636", f: "#8fd0ff" },
};
const LIGHT: Record<Kind, Paint> = {
  xwing: { l: "#ffffff", h: "#c3cbd7", e: "#7c8799", g: "#5b6678", r: "#d23f2f", c: "#1d2738", b: "#2f74d0", f: "#ff7a3d" },
  tie: { l: "#a5b0c1", h: "#67748a", e: "#4d586b", p: "#2a3344", c: "#0f1621" },
  falcon: { l: "#f4f6f9", h: "#b4bdca", e: "#7c8799", c: "#1d2738", f: "#3f9cf0" },
};
const EDGE = "#3a465a"; // on a pale sky, a thin outline holds the shape together

function paint(ctx: Ctx, kind: Kind, angle: number, dark: boolean) {
  const map = MAPS[kind];
  const colors = (dark ? DARK : LIGHT)[kind];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const mid = (SHIP_SIZE - 1) / 2;
  const at = (x: number, y: number) => {
    // Look a little to each side too, so thin parts do not break up when turned.
    for (const [ox, oy] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
      const dx = x - mid + ox;
      const dy = y - mid + oy;
      const u = Math.round(dx * cos + dy * sin + (map[0].length - 1) / 2);
      const v = Math.round(dy * cos - dx * sin + (map.length - 1) / 2);
      const part = map[v]?.[u];
      if (part && part !== ".") return colors[part];
    }
    return null;
  };
  const solid = (x: number, y: number) => {
    const color = at(x, y);
    return color && color !== colors.g; // the guns are thin enough to be all outline already
  };
  for (let y = 0; y < SHIP_SIZE; y++) {
    for (let x = 0; x < SHIP_SIZE; x++) {
      const color = at(x, y) ?? (!dark && (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1)) ? EDGE : null);
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

const kept = new Map<string, HTMLCanvasElement>();

export function shipSprite(kind: Kind, angle: number, dark: boolean) {
  const heading = ((Math.round((angle / (Math.PI * 2)) * HEADINGS) % HEADINGS) + HEADINGS) % HEADINGS;
  const key = `${kind} ${heading} ${dark}`;
  let sprite = kept.get(key);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = SHIP_SIZE;
    const ctx = sprite.getContext("2d");
    if (ctx) paint(ctx, kind, (heading / HEADINGS) * Math.PI * 2, dark);
    kept.set(key, sprite);
  }
  return sprite;
}
