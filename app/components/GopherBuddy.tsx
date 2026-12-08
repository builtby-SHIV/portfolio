"use client";

/**
 * A small, original gopher that waddles after the cursor like a penguin.
 * Click it to put it to sleep (snot bubble included); click again to wake it.
 *
 * Motion notes:
 * - Position is driven by rAF and written straight to `transform`, never React state.
 * - Walking speed is capped (penguins don't sprint), with eased acceleration.
 * - Waddle amplitude scales with speed, so it settles naturally when it stops.
 * - The loop stops when settled, while asleep, and when the tab is hidden.
 * - Mouse-only: touch devices have no cursor to follow. Reduced motion: it stays put.
 */

import { useEffect, useRef, useState } from "react";

const W = 56; // sprite width
const H = 63; // sprite height
const STOP_DISTANCE = 72; // keeps a polite gap so it never sits under the cursor
const MAX_SPEED = 220; // px/s
const ACCEL = 7; // how quickly velocity eases toward the desired velocity (1/s)
const MAX_TILT = 10; // degrees

export default function GopherBuddy() {
  const [enabled, setEnabled] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [asleep, setAsleep] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const waddleRef = useRef<HTMLDivElement>(null);
  const footLRef = useRef<SVGGElement>(null);
  const footRRef = useRef<SVGGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);

  const asleepRef = useRef(false);
  const kickRef = useRef<() => void>(() => {});

  // Only on devices with a real cursor.
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setEnabled(fine.matches);
      setReduced(rm.matches);
    };
    sync();
    fine.addEventListener("change", sync);
    rm.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      rm.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current!;

    // Feet position (bottom-centre of the sprite); starts parked bottom-right.
    const pos = { x: window.innerWidth - 56, y: window.innerHeight - 24 };
    const vel = { x: 0, y: 0 };
    const cursor = { x: pos.x, y: pos.y, seen: false };
    let phase = 0;
    let raf = 0;
    let last = 0;

    const place = () => {
      root.style.transform = `translate3d(${pos.x - W / 2}px, ${pos.y - H}px, 0)`;
    };
    place();

    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;

      const dx = cursor.x - pos.x;
      const dy = cursor.y - pos.y;
      const dist = Math.hypot(dx, dy);

      // Desired velocity: walk toward the cursor until close enough, then stop.
      let tx = 0;
      let ty = 0;
      if (!asleepRef.current && cursor.seen && dist > STOP_DISTANCE) {
        const speed = Math.min(MAX_SPEED, (dist - STOP_DISTANCE) * 3);
        tx = (dx / dist) * speed;
        ty = (dy / dist) * speed;
      }
      const k = 1 - Math.exp(-ACCEL * dt);
      vel.x += (tx - vel.x) * k;
      vel.y += (ty - vel.y) * k;
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;

      // Keep the whole sprite on screen.
      pos.x = Math.max(W / 2 + 4, Math.min(window.innerWidth - W / 2 - 4, pos.x));
      pos.y = Math.max(H + 4, Math.min(window.innerHeight - 4, pos.y));
      place();

      const speed = Math.hypot(vel.x, vel.y);
      const amount = Math.min(1, speed / (MAX_SPEED * 0.6));

      // Penguin waddle: side-to-side tilt, a little bob, alternating feet.
      phase += speed * dt * 0.075;
      const s = Math.sin(phase);
      const tilt = s * MAX_TILT * amount;
      const bob = -Math.abs(s) * 3 * amount;
      waddleRef.current!.style.transform = `translateY(${bob}px) rotate(${tilt}deg)`;
      footLRef.current!.style.transform = `translateY(${-Math.max(0, s) * 3 * amount}px)`;
      footRRef.current!.style.transform = `translateY(${-Math.max(0, -s) * 3 * amount}px)`;

      // Pupils glance toward the cursor.
      if (pupilsRef.current && cursor.seen) {
        const g = dist > 0 ? 1.6 / dist : 0;
        pupilsRef.current.style.transform = `translate(${Math.max(-1.6, Math.min(1.6, dx * g))}px, ${Math.max(-1.6, Math.min(1.6, dy * g))}px)`;
      }

      const settled =
        (asleepRef.current || !cursor.seen || dist <= STOP_DISTANCE + 1) && speed < 2;
      if (settled || document.hidden) {
        waddleRef.current!.style.transform = "";
        footLRef.current!.style.transform = "";
        footRRef.current!.style.transform = "";
        raf = 0;
        last = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    kickRef.current = kick;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.seen = true;
      if (!reduced) kick();
    };
    const onResize = () => kick();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onResize);
    };
  }, [enabled, reduced]);

  if (!enabled) return null;

  const toggleSleep = () => {
    const next = !asleepRef.current;
    asleepRef.current = next;
    setAsleep(next);
    if (!next) kickRef.current(); // wake up and catch up with the cursor
  };

  return (
    <div ref={rootRef} className="gopher-root" aria-hidden={false}>
      <button
        type="button"
        onClick={toggleSleep}
        aria-pressed={asleep}
        aria-label={asleep ? "Wake the gopher" : "Put the gopher to sleep"}
        className={`gopher${asleep ? " asleep" : ""}`}
      >
          <div ref={waddleRef} className="gopher-waddle">
            <svg className="gopher-svg" width={W} height={H} viewBox="0 0 64 72" aria-hidden="true">
              {/* feet */}
              <g ref={footLRef}>
                <ellipse cx="22" cy="66.5" rx="7" ry="3.6" fill="#2f6aa8" stroke="#173052" strokeWidth="1.3" />
              </g>
              <g ref={footRRef}>
                <ellipse cx="42" cy="66.5" rx="7" ry="3.6" fill="#2f6aa8" stroke="#173052" strokeWidth="1.3" />
              </g>

              {/* ears */}
              <ellipse cx="17" cy="12" rx="5" ry="4.4" fill="#5b9fe0" stroke="#173052" strokeWidth="1.3" />
              <ellipse cx="47" cy="12" rx="5" ry="4.4" fill="#5b9fe0" stroke="#173052" strokeWidth="1.3" />
              <ellipse cx="17" cy="12.6" rx="2.4" ry="2" fill="#e7a7a0" />
              <ellipse cx="47" cy="12.6" rx="2.4" ry="2" fill="#e7a7a0" />

              {/* body: pear-shaped, wider at the bottom like a penguin */}
              <path
                d="M32 7C19 7 12 17 11 30c-1 13-3 22-1 28 2 7 11 9 22 9s20-2 22-9c2-6 0-15-1-28C52 17 45 7 32 7z"
                fill="#5b9fe0"
                stroke="#173052"
                strokeWidth="1.5"
              />
              {/* belly */}
              <path d="M32 40c-8 0-13 6-13 14 0 6 5 9 13 9s13-3 13-9c0-8-5-14-13-14z" fill="#e3f0fc" />

              {/* flippers */}
              <path d="M12 38c-4 3-6 8-5 12 3-1 6-4 7-8z" fill="#3f82c6" stroke="#173052" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M52 38c4 3 6 8 5 12-3-1-6-4-7-8z" fill="#3f82c6" stroke="#173052" strokeWidth="1.2" strokeLinejoin="round" />

              {/* eyes: open */}
              <g className="gopher-eyes-open">
                <g ref={pupilsRef} className="gopher-pupils">
                  <ellipse cx="24" cy="24" rx="3.2" ry="3.8" fill="#0f2340" />
                  <ellipse cx="40" cy="24" rx="3.2" ry="3.8" fill="#0f2340" />
                  <circle cx="25.1" cy="22.6" r="1.1" fill="#fff" />
                  <circle cx="41.1" cy="22.6" r="1.1" fill="#fff" />
                </g>
              </g>

              {/* eyes: closed */}
              <g className="gopher-eyes-closed" fill="none" stroke="#0f2340" strokeWidth="1.6" strokeLinecap="round">
                <path d="M20.5 24.5q3.5 2.6 7 0" />
                <path d="M36.5 24.5q3.5 2.6 7 0" />
              </g>

              {/* cheek pouches */}
              <ellipse cx="18" cy="32" rx="3.6" ry="2.2" fill="#e7a7a0" opacity="0.7" />
              <ellipse cx="46" cy="32" rx="3.6" ry="2.2" fill="#e7a7a0" opacity="0.7" />

              {/* muzzle, nose, whiskers, teeth */}
              <ellipse cx="32" cy="32.5" rx="6.5" ry="4.6" fill="#e3f0fc" />
              <path d="M29.6 30.2h4.8l-2.4 2.4z" fill="#d9666b" stroke="#a6474d" strokeWidth="0.8" strokeLinejoin="round" />
              <g stroke="#173052" strokeWidth="0.8" strokeLinecap="round" opacity="0.55">
                <path d="M25 31.5l-6-1M25 33.5l-6 1M39 31.5l6-1M39 33.5l6 1" />
              </g>
              <path d="M32 32.6v2" stroke="#173052" strokeWidth="1" strokeLinecap="round" />
              <rect x="30.1" y="35" width="3.8" height="3.6" rx="0.8" fill="#fff" stroke="#173052" strokeWidth="0.9" />
              <path d="M32 35v3.6" stroke="#173052" strokeWidth="0.7" />

              {/* snot bubble, grows from the nose */}
              <circle className="gopher-bubble" cx="40" cy="31" r="6.5" />
            </svg>
          </div>
      </button>
    </div>
  );
}
