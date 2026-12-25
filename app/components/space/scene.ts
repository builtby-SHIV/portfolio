import { drawBlackHole, hidesStars } from "./black-hole";
import { makeEndurance } from "./endurance";
import { makeFight } from "./fight";
import { drawGalaxy, galaxyStars } from "./galaxy";
import { clamp, dither, hash, rect, wrap, type Ctx, type Frame, type Layout, type Light, type Point } from "./draw";

/* An ode to Interstellar, made to be fiddled with: a black hole that bends the starlight around it,
 * partly out of view, the Endurance turning below it, the Milky Way, and a dogfight in the margins.
 * Dark is black space; light is the same scene in a pale blue sky. A click leaves a star (remembered
 * between visits) and sends a ripple through the starlight; a click on a fighter blows it up. */

const DARK = {
  sky: "#0a0a0a", galaxy: ["#0e121b", "#151c2d", "#212a43", "#373b59", "#5f566c", "#94796f", "#c9a98c"], dust: ["#ffffff", "#cfdcf5", "#ffe2bd", "#9fb6e0"], star: ["#414753", "#8a96aa", "#ffffff"], own: "#8fc2ff", ripple: "#5b8fd6",
  glow: ["#2b1709", "#6e3c17", "#bd742f", "#f0b462", "#ffe3b0", "#fffaf0"],
  over: ["#2b1709", "#6e3c17", "#bd742f", "#f0b462", "#ffe3b0", "#fffaf0"], shadow: "#000000", day: false,
};
const LIGHT: typeof DARK = {
  sky: "#dbe7f5", galaxy: ["#d0def2", "#c3d4ee", "#b3c7ea", "#a5b8e4", "#a3addf", "#b0a8da", "#c9b0d6"], dust: ["#ffffff", "#ffffff", "#5b83c9", "#fff3df"], star: ["#b2c9e8", "#6d9cda", "#2563b8"], own: "#6d9cda", ripple: "#7fa9e0",
  // Both end in the same two oranges, so the disc keeps its colour as it crosses the shadow.
  glow: ["#fbeccf", "#fbd99c", "#f9bf66", "#f4a03c", "#ec8623"],
  over: ["#3a2418", "#74401d", "#b8621f", "#f4a03c", "#ec8623"], shadow: "#141a26", day: true,
};
const STORE = "space-stars";
const MOST_STARS = 80;

function loadStars(): Point[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? "[]");
    return Array.isArray(saved) ? saved.filter((s) => typeof s?.x === "number" && typeof s?.y === "number").slice(-MOST_STARS) : [];
  } catch {
    return [];
  }
}

// The black hole runs off the right edge of the screen.
const holeOf = ({ w, h, right }: Layout) => ({
  x: Math.round(w - (w - right) * 0.13), y: Math.round(h * 0.42), r: Math.round(clamp((w - right) * 0.34, 14, 54)),
});

/** The still parts: the sky and the glow of the Milky Way. */
export function drawBackdrop(ctx: Ctx, layout: Layout, dark: boolean) {
  const c = dark ? DARK : LIGHT;
  rect(ctx, c.sky, 0, 0, layout.w, layout.h);
  drawGalaxy(ctx, layout, c.galaxy);
}

/** The tiny stars of the Milky Way, which stay put. None shine through the black hole. */
export function stillStars(layout: Layout, dark: boolean): Light[] {
  const hole = holeOf(layout);
  return galaxyStars(layout, (dark ? DARK : LIGHT).dust).filter((s) => !hidesStars(s, hole));
}

/** The moving parts. Returns what draws one frame of them over the backdrop. */
export function makeSpace(layout: Layout) {
  const { w, h, left, right } = layout;
  const side = w - right;
  const hole = holeOf(layout);
  const field = Array.from({ length: Math.round((w * h) / 600) }, (_, i) => ({
    x: hash(i * 2.1) * w, y: hash(i * 3.7 + 9) * h, size: hash(i * 5.9), shine: hash(i * 11.3 + 2), phase: hash(i * 7.3) * 6.28,
  }));
  const own = loadStars();
  const fight = makeFight(layout);
  const drawEndurance = makeEndurance();
  let ripples: (Point & { age: number })[] = [];
  let comet: (Point & { age: number }) | null = null;
  let untilComet = 4;

  /** Where a star appears once gravity has bent its light. */
  const bend = (x: number, y: number): Point => {
    const fromX = x - hole.x;
    const fromY = y - hole.y;
    const far = Math.hypot(fromX, fromY) + 0.01;
    const seen = (far + Math.sqrt(far * far + 4 * (hole.r * 1.25) ** 2)) / 2;
    x = hole.x + (fromX / far) * seen;
    y = hole.y + (fromY / far) * seen;
    for (const r of ripples) {
      const dx = x - r.x;
      const dy = y - r.y;
      const d = Math.hypot(dx, dy) + 0.01;
      const near = 1 - Math.abs(d - r.age * 42) / 9;
      if (near <= 0) continue;
      const push = near * 6 * (1 - r.age / 3);
      x += (dx / d) * push;
      y += (dy / d) * push;
    }
    return { x, y };
  };

  const drawStars = ({ lights, t, dt, dark }: Frame) => {
    const c = dark ? DARK : LIGHT;
    for (const s of field) {
      s.x = wrap(s.x - (0.15 + s.size * 0.5) * dt, w);
      if (s.x > left + 4 && s.x < right - 4) continue;
      const at = bend(s.x, s.y);
      if (hidesStars(at, hole)) continue;
      // Size and shine are separate, so there are big dim dots as well as small bright ones.
      const size = 0.7 + s.size ** 2.5 * 2.3;
      const shiny = s.shine > 0.74;
      const twinkle = Math.sin(t * (shiny ? 0.9 : 1.3) + s.phase);
      lights.push({
        ...at, size, color: c.star[shiny ? 2 : s.shine > 0.35 ? 1 : 0],
        power: shiny ? 0.85 + twinkle * 0.15 : 0.55 + s.shine * 0.4 + twinkle * 0.12,
        glow: shiny ? 5 + size * 4 : undefined,
      });
    }
    own.forEach((s, i) => {
      lights.push({ ...bend(s.x * w, s.y * h), color: c.own, size: 1.6, power: 0.8 + Math.sin(t * 1.1 + i * 2) * 0.2, glow: 9 });
    });
    untilComet -= dt;
    if (untilComet < 0) {
      untilComet = 9 + Math.random() * 12;
      comet = { x: Math.random() < 0.5 ? left * (0.4 + Math.random() * 0.5) : w - Math.random() * side * 0.3, y: h * Math.random() * 0.5, age: 0 };
    }
    if (comet) {
      comet.age += dt;
      for (let k = 0; k < 40; k++) {
        const along = comet.age * 60 - k * 0.35;
        if (along > 0) lights.push({ x: comet.x - along, y: comet.y + along * 0.45, color: c.star[2], size: 1.3 * (1 - k / 44), power: (1 - k / 40) * (1.1 - comet.age) });
      }
      if (comet.age > 1.1) comet = null;
    }
  };

  return (frame: Frame) => {
    const { ctx, t, dt, dark } = frame;
    const taps = fight.step(dt, frame.taps);
    const c = dark ? DARK : LIGHT;

    for (const tap of taps) {
      ripples.push({ ...tap, age: 0 });
      own.push({ x: Math.round((tap.x / w) * 1000) / 1000, y: Math.round((tap.y / h) * 1000) / 1000 });
      if (own.length > MOST_STARS) own.shift();
      try {
        localStorage.setItem(STORE, JSON.stringify(own));
      } catch {
        // Storage is off: the stars last until the page closes.
      }
    }
    for (const r of ripples) r.age += dt;
    ripples = ripples.filter((r) => r.age < 3);

    drawStars(frame);

    for (const r of ripples) {
      const reach = r.age * 42;
      for (let a = 0; a < 6.28; a += 1 / Math.max(4, reach)) {
        const x = Math.round(r.x + Math.cos(a) * reach);
        const y = Math.round(r.y + Math.sin(a) * reach);
        if ((1 - r.age / 3) * 0.55 > dither(x, y)) rect(ctx, c.ripple, x, y);
      }
    }

    drawBlackHole(ctx, hole, t, c);
    // The Endurance keeps its distance below the black hole; the fighters pass in front of it.
    const ship = { x: right + side * 0.62, y: h * 0.83 + Math.sin(t * 0.3) };
    frame.top.push((screen, sharp) => drawEndurance(screen, sharp, ship, t, dark));
    frame.top.push((screen, sharp) => fight.draw(screen, sharp, dark));
  };
}
