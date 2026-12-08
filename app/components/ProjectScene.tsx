import type { ReactNode } from "react";
import { Box, Cyl, Face, P, Plate, Scene, d, poly, rd, ring, type Fill, type V3 } from "./iso";

/* Isometric hero scenes, one per project. */

/* ── Raft: a cluster of servers afloat on a raft; the leader flies the flag. ── */
function Server({ at, f, entries, leader }: { at: V3; f: Fill; entries: number; leader?: boolean }) {
  const [x, y, z] = at;
  return (
    <g>
      <Box at={at} size={[40, 40, 64]} f={f} />
      <Face on="left" at={[x, y + 40, z + 64]}>
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <rect className={leader ? "p-t" : "p-l"} x="5" y={8 + k * 18} width="30" height="12" rx="2" />
            <circle className={`led${leader ? " s-blink" : ""}`} style={d(k * 300)} cx="29" cy={14 + k * 18} r="2.2" />
          </g>
        ))}
      </Face>
      <Face on="right" at={[x + 40, y + 40, z + 64]}>
        <path className="hair" d="M8 48v8M16 48v8M24 48v8M32 48v8" />
      </Face>
      <Face on="top" at={[x, y, z + 64]}>
        {Array.from({ length: entries }, (_, k) => (
          <rect key={k} className={leader ? "p-t" : "a-l"} x={6 + k * 10} y="6" width="7" height="28" rx="1.5" />
        ))}
      </Face>
    </g>
  );
}

function RaftScene() {
  const waves = [
    [104, 208],
    [356, 208],
    [64, 150],
    [404, 150],
    [228, 282],
  ];
  return (
    <>
      <polygon className="water" points={poly([-26, -26, 0], [226, -26, 0], [226, 226, 0], [-26, 226, 0])} />
      {waves.map(([x, y], i) => (
        <path key={i} className="wave s-wave" style={d(i * 400)} d={`M${x} ${y}q6 -5 12 0t12 0`} />
      ))}
      <g className="s-bob">
        <Box at={[0, 0, 0]} size={[200, 200, 12]} f="w" />
        <Face on="top" at={[0, 0, 12]}>
          <path className="hair" d={Array.from({ length: 7 }, (_, i) => `M${25 * (i + 1)} 0v200`).join("")} />
        </Face>
        <Face on="left" at={[0, 200, 12]}>
          <path className="hair" d={Array.from({ length: 7 }, (_, i) => `M${25 * (i + 1)} 0v12`).join("")} />
        </Face>

        <Server at={[40, 40, 12]} f="a" entries={3} leader />
        {/* Mast and pennant on the leader */}
        <path className="ink" d="M240 50V4" />
        <g className="s-flag">
          <path className="a-t" d="M240 6Q262 4 288 15Q262 22 240 30Z" />
          <text x="250" y="22" className="t-sm">
            T3
          </text>
        </g>
        <Server at={[40, 130, 12]} f="p" entries={3} />
        <Server at={[130, 40, 12]} f="p" entries={2} />

        {/* Heartbeats */}
        <path className="beat s-dash" d="M226 54Q190 40 168 86" />
        <path className="beat s-dash" d="M254 54Q290 40 312 86" />

        <Cyl at={[150, 150, 12]} r={18} h={24} f="p" top="a" />
        <path className="hair" d={ring(150, 150, 22, 18)} />
        <text x="240" y="216" textAnchor="middle" className="t-sm">
          WAL
        </text>
      </g>
    </>
  );
}

/* ── Iron Bank: the vault, SSTable ingots in levels, a WAL ledger, a memtable card. ── */
function IronBankScene() {
  const bloom = [1, 0, 0, 1, 0, 1, 0, 0];
  const bolts = Array.from({ length: 8 }, (_, i) => {
    const t = (i / 8) * Math.PI * 2;
    return [rd(48 + 29 * Math.cos(t)), rd(52 + 29 * Math.sin(t))];
  });
  const tiers: { at: V3; size: V3; label: string; runs: number[]; f: Fill }[] = [
    { at: [116, 96, 12], size: [72, 88, 16], label: "L2", runs: [26, 50], f: "p" },
    { at: [124, 108, 28], size: [56, 64, 16], label: "L1", runs: [30], f: "p" },
    { at: [132, 120, 44], size: [40, 40, 16], label: "L0", runs: [], f: "a" },
  ];
  return (
    <>
      <Plate />
      {/* Vault */}
      <Box at={[16, 16, 12]} size={[96, 84, 92]} f="a" />
      <Face on="left" at={[16, 100, 104]}>
        {bloom.map((on, i) => (
          <rect
            key={i}
            className={on ? "lit s-blink" : "unlit"}
            style={d(i * 220)}
            x={10 + i * 10}
            y="8"
            width="6"
            height="6"
            rx="1"
          />
        ))}
        <circle className="a-r" cx="48" cy="52" r="33" />
        <circle className="p-l" cx="48" cy="52" r="25" />
        {bolts.map(([cx, cy], i) => (
          <circle key={i} className="ink-fill" cx={cx} cy={cy} r="1.8" />
        ))}
        <g className="s-spin">
          <path className="ink-thick" d="M48 34v36M32.4 43l31.2 18M32.4 61l31.2-18" />
          <circle className="p-t" cx="48" cy="52" r="6" />
        </g>
      </Face>
      <Face on="right" at={[112, 100, 104]}>
        <rect className="p-t" x="12" y="12" width="60" height="16" rx="2" />
        <text x="42" y="23.5" textAnchor="middle" className="t-xs">
          IRON BANK
        </text>
      </Face>

      {/* SSTable levels */}
      {tiers.map((t) => (
        <g key={t.label}>
          <Box at={t.at} size={t.size} f={t.f} />
          <Face on="left" at={[t.at[0], t.at[1] + t.size[1], t.at[2] + t.size[2]]}>
            <text x="5" y="11.5" className="t-xs">
              {t.label}
            </text>
            {t.runs.map((u) => (
              <path key={u} className="hair" d={`M${u} 3v10`} />
            ))}
          </Face>
        </g>
      ))}

      {/* Fresh sorted keys on the newest level; the last one is still landing */}
      <Face on="top" at={[132, 120, 60]}>
        {[0, 1, 2].map((k) => (
          <g key={k} className={k === 2 ? "s-blink" : undefined}>
            <rect className="p-t" x="6" y={7 + k * 9} width="9" height="5" rx="1" />
            <rect className="p-r" x="18" y={7 + k * 9} width="16" height="5" rx="1" />
          </g>
        ))}
      </Face>

      {/* WAL ledger with a checksum */}
      <Box at={[30, 124, 12]} size={[64, 44, 10]} f="p" />
      <Face on="left" at={[30, 168, 22]}>
        <path className="hair" d="M3 3.5h58M3 6.5h58" />
      </Face>
      <Face on="top" at={[30, 124, 22]}>
        <text x="6" y="13" className="t-xs">
          WAL
        </text>
        <path className="hair" d="M6 20h40M6 26h46M6 32h34" />
        <rect className="a-r" x="50" y="0" width="6" height="44" />
        <text x="6" y="40" className="t-xs ok">
          crc32 ✓
        </text>
      </Face>

      {/* A short stack of coins */}
      {[0, 1, 2].map((k) => (
        <Cyl key={k} at={[170, 36, 12 + k * 5]} r={12} h={5} f="a" />
      ))}
    </>
  );
}

/* ── Aakaar: laptop with two guests on screen, a studio mic, ON AIR, a timeline. ── */
function Guest({ x, tile }: { x: number; tile: string }) {
  return (
    <g>
      <rect className={tile} x={x} y="12" width="38" height="38" rx="2" />
      <circle className="p-t" cx={x + 19} cy="27" r="6.5" />
      <path className="p-t" d={`M${x + 8} 50q0-14 11-14t11 14z`} />
    </g>
  );
}

function AakaarScene() {
  const [mx, my] = P(176, 96, 92);
  return (
    <>
      <Plate />
      {/* ON AIR sign */}
      <Box at={[124, 14, 12]} size={[60, 10, 26]} f="d" />
      <Face on="left" at={[124, 24, 38]}>
        <rect className="a-t s-blink-soft" x="4" y="4" width="52" height="18" rx="3" />
        <text x="30" y="16.5" textAnchor="middle" className="t-sm">
          ON AIR
        </text>
      </Face>

      {/* Laptop */}
      <Box at={[24, 60, 17]} size={[96, 4, 62]} f="d" />
      <Face on="left" at={[24, 64, 79]}>
        <rect className="screen" x="4" y="4" width="88" height="52" rx="2" />
        <circle className="rec s-blink" cx="9.5" cy="8.5" r="2" />
        <Guest x={8} tile="a-l" />
        <Guest x={50} tile="s-r" />
      </Face>
      <Box at={[24, 64, 12]} size={[96, 64, 5]} f="d" />
      <Face on="top" at={[24, 64, 17]}>
        {Array.from({ length: 24 }, (_, i) => (
          <rect key={i} className="key" x={10 + (i % 8) * 10} y={10 + Math.floor(i / 8) * 9} width="7" height="6" rx="1" />
        ))}
        <rect className="key" x="34" y="40" width="28" height="16" rx="2" />
      </Face>

      {/* Mic on a stand */}
      <Cyl at={[176, 96, 12]} r={16} h={4} f="d" />
      <Cyl at={[176, 96, 16]} r={2.5} h={40} f="d" />
      <Cyl at={[176, 96, 56]} r={12} h={36} f="a" />
      <path className="hair" d={[64, 72, 80].map((z) => ring(176, 96, z, 12)).join("")} />
      {[0, 1, 2].map((k) => (
        <path
          key={k}
          className="beat s-pulse"
          style={d(k * 250)}
          d={`M${mx + 24 + k * 10} ${my + 8 - k * 6}q${8 + k * 4} ${12 + k * 6} 0 ${24 + k * 12}`}
        />
      ))}

      {/* Edit timeline */}
      <Box at={[24, 150, 12]} size={[150, 30, 3]} f="p" />
      <Face on="top" at={[24, 150, 15]}>
        <rect className="a-l" x="6" y="7" width="44" height="16" rx="2" />
        <rect className="p-r" x="54" y="7" width="38" height="16" rx="2" />
        <rect className="a-l" x="96" y="7" width="48" height="16" rx="2" />
        <g className="s-play">
          <path className="ink-thick" d="M20 1v28" />
        </g>
      </Face>
    </>
  );
}

/* ── Scribbl: an easel mid-drawing, a paint bucket's flood fill, a pencil, guesses. ── */
function ScribblScene() {
  const leg = (a: V3, b: V3) => `M${P(...a).join(" ")}L${P(...b).join(" ")}`;
  return (
    <>
      <Plate />
      <path className="ink-thick" d={leg([84, 72, 90], [84, 30, 12])} />
      <Box at={[24, 70, 30]} size={[120, 6, 72]} f="w" />
      <Face on="left" at={[24, 76, 102]}>
        <rect className="screen" x="5" y="5" width="110" height="62" rx="1.5" />
        <circle className="a-t" cx="96" cy="20" r="8" />
        <path className="ink" d="M5 58Q30 42 56 55T115 50" />
        <path className="stroke s-draw" d="M16 38C24 18 36 18 42 32S58 48 68 28" />
      </Face>
      <path className="ink-thick" d={`${leg([36, 76, 30], [22, 86, 12])}${leg([132, 76, 30], [146, 86, 12])}`} />

      {/* Flood fill spilling from the bucket */}
      <ellipse className="a-t" cx={P(92, 172, 12)[0]} cy={P(92, 172, 12)[1]} rx="26" ry="11" />
      <Cyl at={[60, 150, 12]} r={16} h={26} f="p" top="a" />
      <path className="a-t" d={`M${P(60, 150, 38)[0] - 6} ${P(60, 150, 38)[1] + 9}v10a3 3 0 0 0 6 0v-8z`} />

      {/* Pencil */}
      <Box at={[100, 126, 12]} size={[10, 10, 10]} f="p" />
      <Box at={[110, 126, 12]} size={[64, 10, 10]} f="a" />
      <polygon className="p-l" points={poly([174, 136, 12], [174, 136, 22], [190, 131, 17])} />
      <polygon className="p-t" points={poly([174, 126, 22], [174, 136, 22], [190, 131, 17])} />

      {/* Guesses */}
      <g className="s-float" style={d(0)}>
        <path className="p-t" d="M330 26h60a12 12 0 0 1 0 24h-46l-8 8v-8.6a12 12 0 0 1-6-23.4z" />
        <text x="360" y="42" textAnchor="middle" className="t-sm">
          a cat?
        </text>
      </g>
      <g className="s-float" style={d(600)}>
        <path className="a-t" d="M360 70h64a12 12 0 0 1 0 24h-4v8l-8-8h-52a12 12 0 0 1 0-24z" />
        <text x="392" y="86" textAnchor="middle" className="t-sm">
          cat! +80
        </text>
      </g>
    </>
  );
}

/** Each scene is framed by its own viewBox top, so tall pieces aren't clipped. */
const SCENES: Record<string, [() => ReactNode, number]> = {
  raft: [RaftScene, -14],
  "iron-bank": [IronBankScene, -30],
  aakaar: [AakaarScene, -10],
  scribbl: [ScribblScene, -14],
};

export default function ProjectScene({ slug, bare = false }: { slug: string; bare?: boolean }) {
  if (!SCENES[slug]) return null;
  const [Art, top] = SCENES[slug];
  return (
    <Scene vb={`0 ${top} 480 320`} className={bare ? "scene-bare" : "block"}>
      <Art />
    </Scene>
  );
}
