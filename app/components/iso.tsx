import type { CSSProperties, ReactNode } from "react";

/* Isometric drawing kit shared by every illustration (styles: .scene in globals.css).
 * World units: x runs down-right, y runs down-left, z is up. Everything sits
 * on a 200×200 base plate whose top-back corner projects to (OX, OY). */

export const OX = 240;
export const OY = 66;
export const C = Math.cos(Math.PI / 6);
const R = 1.2247; // circle → iso ellipse, x radius factor (√2·cos30)
const RY = 0.7071; // y radius factor (√2·sin30)

export type V3 = [number, number, number];
export type Fill = "p" | "a" | "s" | "w" | "d";

export const rd = (n: number) => Math.round(n * 10) / 10;
export const P = (x: number, y: number, z = 0): [number, number] => [rd(OX + (x - y) * C), rd(OY + (x + y) / 2 - z)];
export const poly = (...pts: V3[]) => pts.map((q) => P(...q).join(",")).join(" ");
export const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function Box({ at: [x, y, z], size: [w, dp, h], f = "p" }: { at: V3; size: V3; f?: Fill }) {
  const right = poly([x + w, y, z], [x + w, y + dp, z], [x + w, y + dp, z + h], [x + w, y, z + h]);
  const left = poly([x, y + dp, z], [x + w, y + dp, z], [x + w, y + dp, z + h], [x, y + dp, z + h]);
  return (
    <g>
      <polygon className={`${f}-r`} points={right} />
      <polygon className={`${f}-l`} points={left} />
      <polygon className={`${f}-t`} points={poly([x, y, z + h], [x + w, y, z + h], [x + w, y + dp, z + h], [x, y + dp, z + h])} />
    </g>
  );
}

/** Draw flat 2D content on a face. `at` is the face's top-left corner as seen. */
export function Face({ on, at, children, className = "" }: { on: "top" | "left" | "right"; at: V3; children: ReactNode; className?: string }) {
  const [a, b] = P(...at);
  const m = { top: `${C} .5 ${-C} .5`, left: `${C} .5 0 1`, right: `${C} -.5 0 1` }[on];
  return (
    <g className={`face ${className}`} transform={`matrix(${m} ${a} ${b})`}>
      {children}
    </g>
  );
}

export function Cyl({ at: [x, y, z], r, h, f = "p", top }: { at: V3; r: number; h: number; f?: Fill; top?: Fill }) {
  const [cx, yb] = P(x, y, z);
  const yt = yb - h;
  const rx = rd(r * R);
  const ry = rd(r * RY);
  return (
    <g>
      <path className={`${f}-l`} d={`M${cx - rx} ${yt}V${yb}A${rx} ${ry} 0 0 0 ${cx + rx} ${yb}V${yt}Z`} />
      <ellipse className={`${top ?? f}-t`} cx={cx} cy={yt} rx={rx} ry={ry} />
    </g>
  );
}

/** Lower half of an iso circle at height z — a ring drawn on a cylinder. */
export const ring = (x: number, y: number, z: number, r: number) => {
  const [cx, cy] = P(x, y, z);
  const rx = rd(r * R);
  return `M${cx - rx} ${cy}A${rx} ${rd(r * RY)} 0 0 0 ${cx + rx} ${cy}`;
};

export function Plate({ f = "s" }: { f?: Fill }) {
  return (
    <>
      <polygon className="shadow" points={poly([6, 6, -10], [206, 6, -10], [206, 206, -10], [6, 206, -10])} />
      <Box at={[0, 0, 0]} size={[200, 200, 12]} f={f} />
    </>
  );
}

/** The frame every illustration is drawn in; `vb` crops the shared world. */
export function Scene({ vb, className = "", children }: { vb: string; className?: string; children: ReactNode }) {
  return (
    <span className={`scene ${className}`} aria-hidden="true">
      <svg viewBox={vb} className="block h-auto w-full">
        {children}
      </svg>
    </span>
  );
}
