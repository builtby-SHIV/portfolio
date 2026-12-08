import { Box, Cyl, Face, P, Plate, Scene, d } from "./iso";

/* Isometric spot illustrations used around the portfolio (not tied to a project). */

function Mug({ x, y }: { x: number; y: number }) {
  const [cx, cy] = P(x, y, 32);
  const [hx, hy] = P(x + 10, y - 8, 22);
  return (
    <g>
      {[0, 1].map((k) => (
        <path
          key={k}
          className="steam s-steam"
          style={d(k * 700)}
          d={`M${cx - 4 + k * 8} ${cy - 8}q-4 -6 0 -12t0 -12`}
        />
      ))}
      <path className="ink-thick" d={`M${hx} ${hy - 8}q9 0 9 7t-9 7`} />
      <Cyl at={[x, y, 12]} r={10} h={20} f="a" top="p" />
      <ellipse className="coffee" cx={cx} cy={cy} rx="9" ry="5" />
    </g>
  );
}

/** Writing: an open notebook, a pen and a short stack of books. */
export function NotebookScene() {
  return (
    <Scene vb="92 30 300 220" className="scene-bare">
      <polygon className="shadow" points={[P(36, 6, -6), P(196, 6, -6), P(196, 166, -6), P(36, 166, -6)].map((q) => q.join(",")).join(" ")} />
      {/* Books */}
      <Box at={[40, 10, 0]} size={[56, 44, 10]} f="a" />
      <Box at={[44, 14, 10]} size={[50, 38, 10]} f="p" />
      <Box at={[38, 12, 20]} size={[56, 42, 10]} f="w" />
      <Face on="left" at={[38, 54, 30]}>
        <rect className="a-t" x="10" y="3" width="20" height="4" rx="1" />
      </Face>
      {/* Open notebook */}
      <Box at={[40, 70, 0]} size={[150, 92, 4]} f="a" />
      <Box at={[46, 74, 4]} size={[68, 84, 3]} f="p" />
      <Box at={[116, 74, 4]} size={[68, 84, 3]} f="p" />
      <Face on="top" at={[46, 74, 7]}>
        <path className="hair" d={Array.from({ length: 7 }, (_, i) => `M8 ${14 + i * 9}h${i === 6 ? 30 : 52}`).join("")} />
        <text x="8" y="10" className="t-xs">
          notes.md
        </text>
      </Face>
      <Face on="top" at={[116, 74, 7]}>
        <rect className="a-t" x="8" y="8" width="30" height="20" rx="2" />
        <path className="hair" d="M44 12h16M44 20h12M8 38h52M8 47h44M8 56h50" />
        <path className="stroke s-draw" d="M8 70c8-8 14 6 22-2s12 4 20-2" />
      </Face>
      {/* Pen */}
      <Box at={[178, 60, 7]} size={[6, 64, 6]} f="d" />
      <polygon className="p-t" points={[P(178, 124, 13), P(184, 124, 13), P(181, 136, 10)].map((q) => q.join(",")).join(" ")} />
      <Mug x={30} y={150} />
    </Scene>
  );
}

/** Projects page: a little construction site; a crane lowers the next block in. */
export function ShippingScene() {
  // Server rack on the left, a stack of release crates on the right,
  // a live cable between them. Units blink; the top crate bobs.
  const [cx, cy] = P(96, 100, 12);
  const [kx, ky] = P(156, 116, 14);
  return (
    <Scene vb="62 -46 356 320" className="scene-bare">
      <Plate />
      {/* Rack */}
      <Box at={[40, 60, 12]} size={[56, 50, 132]} f="d" />
      <Face on="left" at={[40, 110, 144]}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x="5" y={8 + i * 31} width="46" height="23" className="w-l" />
            <path className="hair" d={`M10 ${15 + i * 31}h22M10 ${23 + i * 31}h22`} />
            <circle cx="43" cy={19.5 + i * 31} r="2.6" className="led s-blink" style={d(i * 380)} />
          </g>
        ))}
      </Face>
      <Face on="right" at={[96, 110, 144]}>
        <path className="hair" d="M8 14v104M42 14v104" />
      </Face>
      {/* Cable on the floor */}
      <path className="ink s-dash" d={`M${cx} ${cy}C${cx + 18} ${cy + 30} ${kx - 40} ${ky + 6} ${kx} ${ky}`} />
      {/* Crates */}
      <Box at={[140, 70, 12]} size={[46, 46, 30]} f="w" />
      <Face on="left" at={[140, 116, 42]}>
        <path className="hair" d="M4 4l38 22M42 4l-38 22" />
      </Face>
      <Box at={[104, 150, 12]} size={[28, 28, 20]} f="p" />
      <g className="s-float" style={d(200)}>
        <Box at={[148, 78, 48]} size={[30, 30, 26]} f="a" />
        <Face on="left" at={[148, 108, 74]}>
          <text x="15" y="16" textAnchor="middle" className="t-sm on-accent">
            v3
          </text>
        </Face>
      </g>
    </Scene>
  );
}

/** Footer: to infinity and beyond. */
export function Rocket() {
  return (
    <Scene vb="200 34 80 140" className="scene-bare rocket">
      <g className="s-bob">
        <path className="a-t s-flame" d="M232 132q8 30 16 0q-8 6 -16 0z" />
        <path className="a-r" d="M225.3 108l-13 20 13-5zM254.7 108l13 20-13-5z" />
        <Cyl at={[100, 100, 40]} r={12} h={52} f="p" />
        <path className="a-l" d="M225.3 75Q240 26 254.7 75A14.7 8.5 0 0 1 225.3 75z" />
        <circle className="a-t" cx="240" cy="96" r="6.5" />
        <path className="hair" d="M234 100a6.5 6.5 0 0 0 9 2" />
      </g>
      <circle className="p-t s-puff" style={d(0)} cx="226" cy="160" r="6" />
      <circle className="p-t s-puff" style={d(500)} cx="252" cy="162" r="7" />
    </Scene>
  );
}
