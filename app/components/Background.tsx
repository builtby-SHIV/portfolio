"use client";

import { useEffect, useRef } from "react";
import type { Ctx, Frame, Layout, Light, Point } from "./space/draw";
import { drawBackdrop, makeSpace, stillStars } from "./space/scene";
import { soundTap } from "./space/sound";

/* The page background: one canvas behind every page that runs the space scene (./space). It draws
 * small and scales up, then adds the stars and ships at full sharpness. Phones, where the sheet fills the screen, and reduced motion get one still
 * frame. */

const PIXEL = 4; // css px per drawn pixel; grows on very large screens
const MAX_PIXELS = 150_000;
const FPS = 24;
const STILL_BELOW = 800; // css px, the width where the sheet gets its margins

export default function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const screen = canvas?.getContext("2d");
    const ctx = document.createElement("canvas").getContext("2d");
    const still = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const dust = document.createElement("canvas").getContext("2d");
    if (!canvas || !screen || !ctx || !still || !dust) return;

    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let layout: Layout = { w: 1, h: 1, left: 0, right: 1 };
    let draw: ((f: Frame) => void) | null = null;
    let scale = PIXEL;
    let time = 3;
    let frame = 0;
    let last = 0;
    let cursor: Point | null = null;
    let taps: Point[] = [];

    const isDark = () => root.classList.contains("dark");
    let sharp = 1; // real pixels per drawn pixel
    const shine = (screen: Ctx, { x, y, color, size, power, glow }: Light) => {
      const px = (x + 0.5) * sharp;
      const py = (y + 0.5) * sharp;
      const unit = sharp / scale; // real pixels per css pixel
      screen.fillStyle = color;
      if (glow) {
        const halo = screen.createRadialGradient(px, py, 0, px, py, glow * unit);
        halo.addColorStop(0, color);
        halo.addColorStop(0.3, `${color}55`);
        halo.addColorStop(1, `${color}00`);
        screen.fillStyle = halo;
        screen.globalAlpha = power * 0.6;
        screen.beginPath();
        screen.arc(px, py, glow * unit, 0, Math.PI * 2);
        screen.fill();
        screen.fillStyle = color;
      }
      screen.globalAlpha = Math.max(0, Math.min(1, power));
      screen.beginPath();
      screen.arc(px, py, size * unit, 0, Math.PI * 2);
      screen.fill();
      screen.globalAlpha = 1;
    };
    const paint = (dt: number) => {
      if (!draw) return;
      const lights: Light[] = [];
      const top: Frame["top"] = [];
      ctx.drawImage(still.canvas, 0, 0);
      draw({ ctx, still, t: time, dt, dark: isDark(), cursor, taps, lights, top });
      screen.imageSmoothingEnabled = false;
      screen.drawImage(ctx.canvas, 0, 0, canvas.width, canvas.height);
      screen.drawImage(dust.canvas, 0, 0);
      lights.forEach((l) => shine(screen, l));
      top.forEach((show) => show(screen, sharp));
      taps = [];
    };
    const redraw = () => {
      drawBackdrop(still, layout, isDark());
      dust.clearRect(0, 0, canvas.width, canvas.height);
      stillStars(layout, isDark()).forEach((l) => shine(dust, l));
      paint(0);
    };

    const moving = () => !reduced.matches && !document.hidden && window.innerWidth >= STILL_BELOW;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const passed = (now - last) / 1000;
      if (passed < 1 / FPS - 0.004) return;
      last = now;
      const dt = Math.min(passed, 0.1);
      time += dt;
      paint(dt);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (moving()) frame = requestAnimationFrame(loop);
    };
    const start = () => {
      const width = root.clientWidth;
      const height = window.innerHeight;
      scale = Math.max(PIXEL, Math.ceil(Math.sqrt((width * height) / MAX_PIXELS)));
      const w = Math.max(1, Math.ceil(width / scale));
      const h = Math.max(1, Math.ceil(height / scale));
      ctx.canvas.width = still.canvas.width = w;
      ctx.canvas.height = still.canvas.height = h;
      sharp = Math.round(scale * Math.min(2, window.devicePixelRatio || 1));
      canvas.width = dust.canvas.width = w * sharp;
      canvas.height = dust.canvas.height = h * sharp;
      canvas.style.width = `${w * scale}px`;
      canvas.style.height = `${h * scale}px`;
      // With no margins to compose for, lay the scene out as if there were some.
      const sheet = document.querySelector(".sheet")?.getBoundingClientRect();
      const left = (sheet?.left ?? 0) / scale;
      const right = (sheet?.right ?? 0) / scale;
      layout = left > 8 ? { w, h, left: Math.round(left), right: Math.round(right) } : { w, h, left: Math.round(w * 0.35), right: Math.round(w * 0.65) };
      draw = makeSpace(layout);
      redraw();
      sync();
    };
    const onPage = (e: PointerEvent) => e.target === document.body || e.target === root;
    const at = (e: PointerEvent) => ({ x: e.clientX / scale, y: e.clientY / scale });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "touch") cursor = onPage(e) ? at(e) : null;
    };
    const press = (e: PointerEvent) => {
      if (!onPage(e) || e.button !== 0 || !moving()) return;
      taps.push(at(e));
      soundTap(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
    };
    const leave = () => {
      cursor = null;
    };

    const theme = new MutationObserver(redraw);
    theme.observe(root, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", start);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press);
    root.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    start();

    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      window.removeEventListener("resize", start);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      root.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={canvasRef} className="page-background" aria-hidden="true" />;
}
