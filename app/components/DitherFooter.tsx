"use client";

import { useEffect, useRef } from "react";

/* The footer scene: a dithered mountain range where the cursor is the sun. Raise it
 * and the day comes up, drop it behind the ridges and the stars come out. Left alone,
 * it rests at day in the light theme and at night in the dark one.
 * It is drawn small and scaled up, and only redraws while the sun is moving. */

const PIXEL = 3; // css px per drawn pixel

// 8×8 Bayer matrix: the threshold each pixel compares its brightness with.
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54,
  22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29,
  53, 21,
].map((v) => (v + 0.5) / 64);

type RGB = [number, number, number];
const SKY: RGB[] = [
  [13, 16, 30],
  [34, 45, 88],
  [74, 99, 173],
  [166, 181, 222],
  [246, 238, 220],
];
const SUN: RGB = [255, 215, 106];
const STAR: RGB = [230, 233, 245];
// Back to front: shaded side, lit side.
const RIDGES: { base: number; height: number; scale: number; seed: number; dark: RGB; lit: RGB }[] = [
  { base: 0.66, height: 0.42, scale: 34, seed: 3, dark: [52, 66, 118], lit: [214, 220, 238] },
  { base: 0.84, height: 0.34, scale: 23, seed: 19, dark: [28, 36, 70], lit: [112, 134, 196] },
  { base: 1, height: 0.22, scale: 15, seed: 41, dark: [14, 17, 32], lit: [48, 62, 112] },
];

const REST = { light: { x: 0.72, y: 0.24 }, dark: { x: 0.3, y: 0.84 } };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const hash = (n: number) => {
  const s = Math.sin(n * 91.7 + 4.1) * 47453.13;
  return s - Math.floor(s);
};

/** Height of a ridge at x: straight-sided peaks with smaller ones on top, 0–1. */
function ridge(x: number, scale: number, seed: number) {
  let sum = 0;
  let amp = 0.62;
  for (let octave = 0; octave < 4; octave++) {
    const u = x / scale;
    const i = Math.floor(u);
    const a = hash(i + seed * 13 + octave * 101);
    const b = hash(i + 1 + seed * 13 + octave * 101);
    sum += amp * (a + (b - a) * (u - i));
    amp *= 0.42;
    scale *= 0.45;
  }
  return sum;
}

export default function DitherFooter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let image: ImageData | null = null;
    let tops: number[][] = [];
    let frame = 0;
    let hovering = false;
    const rest = () => REST[document.documentElement.classList.contains("dark") ? "dark" : "light"];
    const sun = { ...rest() };
    let goal = { ...sun };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const paint = () => {
      if (!image) return;
      const px = image.data;
      const sx = sun.x * w;
      const sy = sun.y * h;
      const day = clamp((0.86 - sun.y) / 0.62);
      const radius = Math.max(5, h * 0.11);

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const threshold = BAYER[(y % 8) * 8 + (x % 8)];
          let color: RGB | undefined;

          // Front ridge wins.
          for (let r = RIDGES.length - 1; r >= 0; r--) {
            const top = tops[r][x];
            if (y < top) continue;
            const { dark, lit } = RIDGES[r];
            // Slopes facing the sun catch the light, which fades down the mountain.
            const slope = tops[r][Math.min(w - 1, x + 2)] - tops[r][Math.max(0, x - 2)];
            const facing = clamp(0.5 + (slope * Math.sign(x - sx) * -1) / 6);
            const near = Math.exp(-(((x - sx) / (w * 0.34)) ** 2));
            const depth = 1 - clamp((y - top) / (h * 0.36));
            const light = (0.12 + 0.88 * day) * (0.25 + 0.75 * near) * facing * depth * 1.25;
            color = light > threshold ? lit : dark;
            break;
          }

          if (!color) {
            const dist = Math.hypot(x - sx, y - sy);
            if (dist < radius) {
              color = SUN;
            } else {
              const glow = Math.exp(-dist / (h * 0.62));
              const horizon = (y / h) * 0.3;
              const level = clamp(day * 0.5 + horizon * (0.45 + day * 0.55) + glow * 0.5) * (SKY.length - 1);
              const step = Math.min(SKY.length - 2, Math.floor(level));
              color = SKY[step + (level - step > threshold ? 1 : 0)];
              // Stars show where the sky is dark enough.
              const star = hash(x * 3.7 + y * 157.3);
              if (star > 0.988 && level < 1.5 * star) color = STAR;
            }
          }

          const i = (y * w + x) * 4;
          px[i] = color[0];
          px[i + 1] = color[1];
          px[i + 2] = color[2];
          px[i + 3] = 255;
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    // Ease toward the goal, then stop asking for frames.
    const step = () => {
      frame = 0;
      const k = reduced.matches ? 1 : hovering ? 0.14 : 0.05;
      sun.x += (goal.x - sun.x) * k;
      sun.y += (goal.y - sun.y) * k;
      const settled = Math.abs(goal.x - sun.x) + Math.abs(goal.y - sun.y) < 0.002;
      if (settled) Object.assign(sun, goal);
      paint();
      if (!settled) frame = requestAnimationFrame(step);
    };
    const wake = () => {
      frame ||= requestAnimationFrame(step);
    };

    const follow = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      hovering = true;
      goal = { x: clamp((e.clientX - box.left) / box.width), y: clamp((e.clientY - box.top) / box.height) };
      wake();
    };
    const release = () => {
      hovering = false;
      goal = { ...rest() };
      wake();
    };

    const resize = new ResizeObserver(() => {
      w = Math.max(1, Math.round(canvas.clientWidth / PIXEL));
      h = Math.max(1, Math.round(canvas.clientHeight / PIXEL));
      canvas.width = w;
      canvas.height = h;
      image = ctx.createImageData(w, h);
      tops = RIDGES.map((r) =>
        Array.from({ length: w }, (_, x) => Math.round(h * (r.base - r.height * ridge(x, r.scale, r.seed)))),
      );
      paint();
    });
    const theme = new MutationObserver(() => {
      if (!hovering) release();
    });

    resize.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    canvas.addEventListener("pointermove", follow);
    canvas.addEventListener("pointerdown", follow);
    canvas.addEventListener("pointerleave", release);
    canvas.addEventListener("pointercancel", release);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      canvas.removeEventListener("pointermove", follow);
      canvas.removeEventListener("pointerdown", follow);
      canvas.removeEventListener("pointerleave", release);
      canvas.removeEventListener("pointercancel", release);
    };
  }, []);

  return <canvas ref={canvasRef} className="dither-footer" aria-hidden="true" />;
}
