import { clamp, type Ctx, type Layout, type Point } from "./draw";
import { SHIP_SIZE, shipSprite, type Kind } from "./ships";

/* A dogfight in the margins: X-wings against TIE fighters, with the Falcon passing through now and
 * then. Every ship steers for an enemy, breaks away when chased, and fires when it has one in front. */

type Ship = Point & { kind: Kind; angle: number; hp: number; wait: number; reload: number; weave: number; goal?: Point };
type Bolt = Point & { dx: number; dy: number; age: number; rebel: boolean };
type Spark = Point & { dx: number; dy: number; age: number; life: number; size: number };

const SPEED: Record<Kind, number> = { xwing: 25, tie: 27, falcon: 31 }; // drawn px a second
const TURN: Record<Kind, number> = { xwing: 1.5, tie: 1.75, falcon: 0.7 }; // radians a second
const HP: Record<Kind, number> = { xwing: 4, tie: 2, falcon: 99 };
const BOLT_SPEED = 105;
const MOVE_ON = 30; // seconds the fight stays in one place
const FALCON_EVERY = 38;

const turnTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const headingTo = (a: Point, b: Point) => Math.atan2(b.x - a.x, a.y - b.y);
const between = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const rebel = (s: Ship) => s.kind !== "tie";

export function makeFight({ w, h, left, right }: Layout) {
  const side = w - right;
  // Where the fight goes, in turn: always beside the column, never behind it.
  const places: Point[] = [
    { x: left * 0.38, y: h * 0.36 },
    { x: right + side * 0.62, y: h * 0.76 },
    { x: left * 0.38, y: h * 0.62 },
    { x: right + side * 0.62, y: h * 0.26 },
  ];
  const start = (kind: Kind, x: number, y: number, angle: number): Ship => ({
    kind, x, y, angle, hp: HP[kind], wait: 0, reload: Math.random(), weave: Math.random() * 6,
  });
  const ships: Ship[] = [
    start("xwing", left * 0.34, h * 0.3, 0.9),
    start("tie", left * 0.14, h * 0.38, 1.0),
    start("xwing", left * 0.62, h * 0.5, -0.7),
    start("tie", left * 0.8, h * 0.62, -0.5),
    start("tie", left * 0.6, h * 0.16, 2.6),
  ];
  let bolts: Bolt[] = [];
  let sparks: Spark[] = [];
  let clock = 0;
  let untilFalcon = 11;

  const burst = (at: Point, many: number, force: number) => {
    for (let i = 0; i < many; i++) {
      const a = Math.random() * 6.28;
      const v = (0.2 + Math.random()) * force;
      sparks.push({ x: at.x, y: at.y, dx: Math.sin(a) * v, dy: Math.cos(a) * v, age: 0, life: 0.35 + Math.random() * 0.7, size: Math.random() < 0.3 ? 2 : 1 });
    }
  };
  const destroy = (s: Ship) => {
    burst(s, 34, 17);
    s.wait = 3 + Math.random() * 4;
  };
  const comeBack = (s: Ship, place: Point) => {
    // In from the outer edge of whichever side the fight is on.
    const fromLeft = place.x < w / 2;
    Object.assign(s, start(s.kind, fromLeft ? -10 : w + 10, clamp(place.y + (Math.random() - 0.5) * h * 0.5, 8, h - 8), fromLeft ? 1.57 : -1.57));
  };

  const steer = (s: Ship, dt: number, place: Point) => {
    s.weave += dt;
    const foes = ships.filter((o) => o.wait <= 0 && rebel(o) !== rebel(s));
    const foe = foes.sort((a, b) => between(s, a) - between(s, b))[0];
    let want = headingTo(s, place);
    if (s.goal) want = headingTo(s, s.goal);
    else if (Math.abs(s.x - place.x) < Math.min(left, side) * 0.24 && Math.abs(s.y - place.y) < h * 0.26 && foe) {
      const chased = foes.some((o) => between(o, s) < 34 && Math.abs(turnTo(o.angle, headingTo(o, s))) < 0.5 && Math.abs(turnTo(s.angle, headingTo(s, o))) > 1.6);
      want = chased ? s.angle + (Math.sin(s.weave * 0.8) > 0 ? 1.3 : -1.3) : headingTo(s, foe);
      if (!chased && between(s, foe) < 15) want += 1.8; // too close: peel off
    }
    // Keep friends from flying as one.
    for (const o of ships) if (o !== s && o.wait <= 0 && between(o, s) < 13) want = headingTo(o, s);
    s.angle += clamp(turnTo(s.angle, want + Math.sin(s.weave * 1.7) * 0.18), -TURN[s.kind] * dt, TURN[s.kind] * dt);
    s.x += Math.sin(s.angle) * SPEED[s.kind] * dt;
    s.y -= Math.cos(s.angle) * SPEED[s.kind] * dt;

    s.reload -= dt;
    // The Falcon's turret can fire any way it likes.
    const aim = foe ? headingTo(s, foe) : 0;
    if (!foe || s.reload > 0 || between(s, foe) > 62 || (s.kind !== "falcon" && Math.abs(turnTo(s.angle, aim)) > 0.2)) return;
    s.reload = s.kind === "falcon" ? 0.45 : 0.3 + Math.random() * 0.7;
    const a = aim + (Math.random() - 0.5) * 0.24;
    const nose = s.kind === "falcon" ? 0 : 4;
    const apart = s.kind === "xwing" ? 3.6 : 1;
    for (const way of [-1, 1]) {
      bolts.push({
        x: s.x + Math.sin(a) * nose + Math.cos(a) * apart * way, y: s.y - Math.cos(a) * nose + Math.sin(a) * apart * way,
        dx: Math.sin(a) * BOLT_SPEED, dy: -Math.cos(a) * BOLT_SPEED, age: 0, rebel: rebel(s),
      });
    }
  };

  /** Moves everything on by `dt`. Gives back the clicks that did not hit a ship. */
  const step = (dt: number, taps: Point[]) => {
    clock += dt;
    const place = places[Math.floor(clock / MOVE_ON) % places.length];
    const missed = taps.filter((tap) => {
      const hit = ships.find((s) => s.wait <= 0 && s.kind !== "falcon" && between(s, tap) < 7);
      if (hit) destroy(hit);
      return !hit;
    });

    untilFalcon -= dt;
    if (untilFalcon < 0) {
      untilFalcon = FALCON_EVERY;
      const onLeft = place.x < w / 2;
      const x = onLeft ? left * 0.25 : right + side * 0.75;
      ships.push({ ...start("falcon", x, h + 14, 0), goal: { x: onLeft ? left * 0.7 : right + side * 0.3, y: -60 } });
    }

    for (let i = ships.length - 1; i >= 0; i--) {
      const s = ships[i];
      if (s.wait > 0) {
        s.wait -= dt;
        if (s.wait <= 0) comeBack(s, place);
        continue;
      }
      steer(s, dt, place);
      if (s.kind === "falcon" && s.y < -20) ships.splice(i, 1);
    }

    for (const b of bolts) {
      b.x += b.dx * dt;
      b.y += b.dy * dt;
      b.age += dt;
      const hit = ships.find((s) => s.wait <= 0 && rebel(s) !== b.rebel && between(s, b) < 4);
      if (!hit) continue;
      b.age = 9;
      hit.hp--;
      if (hit.hp > 0) burst(b, 5, 8);
      else destroy(hit);
    }
    bolts = bolts.filter((b) => b.age < 0.8);
    for (const p of sparks) {
      p.x += p.dx * dt;
      p.y += p.dy * dt;
      p.age += dt;
    }
    sparks = sparks.filter((p) => p.age < p.life);
    return missed;
  };

  /** Draws on the full-size canvas, where one ship pixel is half a scene pixel. */
  const draw = (screen: Ctx, sharp: number, dark: boolean) => {
    const px = sharp / 2;
    screen.lineWidth = Math.max(1, px * 0.9);
    for (const b of bolts) {
      const long = 3.4 / BOLT_SPEED;
      screen.strokeStyle = b.rebel ? (dark ? "#ff5a4d" : "#d92c20") : dark ? "#5dff7a" : "#13903a";
      screen.beginPath();
      screen.moveTo(b.x * sharp, b.y * sharp);
      screen.lineTo((b.x - b.dx * long) * sharp, (b.y - b.dy * long) * sharp);
      screen.stroke();
    }
    for (const s of ships) {
      if (s.wait > 0) continue;
      const sprite = shipSprite(s.kind, s.angle, dark);
      const size = SHIP_SIZE * px;
      screen.drawImage(sprite, Math.round(s.x * sharp - size / 2), Math.round(s.y * sharp - size / 2), size, size);
    }
    const fire = dark ? ["#fffaf0", "#ffd27a", "#f0913c", "#8a4a24"] : ["#fff3cf", "#ffb43d", "#e8741c", "#8d5a45"];
    for (const p of sparks) {
      screen.fillStyle = fire[Math.min(3, Math.floor((p.age / p.life) * 4))];
      screen.fillRect(Math.round(p.x * sharp), Math.round(p.y * sharp), px * p.size, px * p.size);
    }
  };

  return { step, draw };
}

