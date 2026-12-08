"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Diagram, DiagramNode } from "@/lib/projects";

const STEP_MS = 2800;
const GAP = 6; // px between an edge's end and its node

/** Point where the segment from a's centre toward b's centre leaves a's box. */
function exitPoint(a: DiagramNode, b: DiagramNode) {
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const dx = b.x + b.w / 2 - ax;
  const dy = b.y + b.h / 2 - ay;
  const t = Math.min(
    dx === 0 ? Infinity : (a.w / 2 + GAP) / Math.abs(dx),
    dy === 0 ? Infinity : (a.h / 2 + GAP) / Math.abs(dy),
  );
  return { x: ax + dx * t, y: ay + dy * t };
}

export default function ProjectDiagram({ diagram, title }: { diagram: Diagram; title: string }) {
  const { nodes, edges, steps } = diagram;
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const figureRef = useRef<HTMLElement>(null);

  // Reduced motion: start paused; the user steps through manually.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaying(false);
    }
  }, []);

  // Only advance while the diagram itself is on screen and the tab is visible.
  // (Observe the figure, not the whole block: the step list makes that too tall.)
  useEffect(() => {
    const el = figureRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    setPageVisible(!document.hidden);
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const running = playing && inView && pageVisible;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % steps.length), STEP_MS);
    return () => clearTimeout(t);
  }, [running, step, steps.length]);

  const current = steps[step];
  const activeNodes = new Set(current.active);
  const activeEdges = new Set(
    current.packets.flatMap((p) => [`${p.from}>${p.to}`, `${p.to}>${p.from}`]),
  );

  const goTo = (i: number) => {
    setStep(i);
    setPlaying(false);
  };

  return (
    <div>
      <figure ref={figureRef} className="diagram m-0">
        <svg viewBox="0 0 480 320" role="img" aria-label={`${title} architecture: ${current.title}`} className="block h-auto w-full">
          {edges.map(([a, b]) => {
            const p = exitPoint(byId[a], byId[b]);
            const q = exitPoint(byId[b], byId[a]);
            return (
              <line
                key={`${a}-${b}`}
                x1={p.x}
                y1={p.y}
                x2={q.x}
                y2={q.y}
                className={`diagram-edge${activeEdges.has(`${a}>${b}`) ? " active" : ""}`}
              />
            );
          })}

          {nodes.map((n) => {
            const sub = current.labels?.[n.id] ?? n.sub;
            const cx = n.x + n.w / 2;
            const cy = n.y + n.h / 2;
            return (
              <g key={n.id} className={`diagram-node${activeNodes.has(n.id) ? " active" : ""}`}>
                <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={10} />
                <text x={cx} y={sub ? cy - 4 : cy + 5} textAnchor="middle" className="diagram-label">
                  {n.label}
                </text>
                {sub && (
                  <text x={cx} y={cy + 14} textAnchor="middle" className="diagram-sub">
                    {sub}
                  </text>
                )}
              </g>
            );
          })}

          {/* Packets restart on every step (keyed by step). */}
          {current.packets.map((pk, i) => {
            const a = exitPoint(byId[pk.from], byId[pk.to]);
            const b = exitPoint(byId[pk.to], byId[pk.from]);
            const style = {
              "--x0": `${a.x}px`,
              "--y0": `${a.y}px`,
              "--x1": `${b.x}px`,
              "--y1": `${b.y}px`,
              "--d": `${pk.delay ?? 0}ms`,
            } as CSSProperties;
            return <circle key={`${step}-${i}`} r={5} className="packet" style={style} />;
          })}
        </svg>
      </figure>

      <div className="mt-3 flex items-center justify-between gap-4">
        <h2 className="eyebrow">How it works</h2>
        <div className="flex items-center gap-2">
          <span className="mono" style={{ color: "var(--fg-faint)" }}>
            {step + 1} / {steps.length}
          </span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause diagram" : "Play diagram"}
            className="press relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent p-0"
            style={{ color: "var(--fg-muted)" }}
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                <rect x="2.5" y="2" width="3" height="10" rx="1" />
                <rect x="8.5" y="2" width="3" height="10" rx="1" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                <path d="M3.5 2.2v9.6a.8.8 0 0 0 1.2.7l7.6-4.8a.8.8 0 0 0 0-1.4L4.7 1.5a.8.8 0 0 0-1.2.7z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <ol className="m-0 mt-1 list-none p-0">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => goTo(i)}
              aria-current={i === step ? "step" : undefined}
              className={`diagram-step${i === step ? " active" : ""}`}
            >
              <span className="mono diagram-step-num">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="diagram-step-title">{s.title}</span>
                <span className="diagram-step-body">{s.body}</span>
              </span>
              {i === step && running && (
                <span
                  key={step}
                  aria-hidden="true"
                  className="diagram-progress"
                  style={{ "--step-ms": `${STEP_MS}ms` } as CSSProperties}
                />
              )}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
