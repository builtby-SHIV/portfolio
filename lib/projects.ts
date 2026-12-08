/* ── Diagram model ──
 * Coordinates are in a 480×320 SVG viewBox. Each step highlights nodes and
 * sends "packets" along edges; packets must follow an edge (either direction). */
export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DiagramPacket {
  from: string;
  to: string;
  /** ms after the step starts */
  delay?: number;
}

export interface DiagramStep {
  title: string;
  body: string;
  active: string[];
  packets: DiagramPacket[];
  /** Override a node's sub-label for this step only. */
  labels?: Record<string, string>;
}

export interface Diagram {
  nodes: DiagramNode[];
  edges: [string, string][];
  steps: DiagramStep[];
}

export interface Project {
  slug: string;
  title: string;
  /** Descriptive page title for search results and share cards. */
  seoTitle: string;
  href: string;
  /** One line, shown in lists. */
  blurb: string;
  /** Full description, shown on the project page. */
  description: string;
  tech: string[];
  diagram: Diagram;
}

export const PROJECTS: Project[] = [
  {
    slug: "raft",
    seoTitle: "Raft: a consensus key-value store in Go",
    title: "Raft",
    href: "https://github.com/builtby-SHIV/raft",
    blurb:
      "Raft consensus on a key-value store: leader election, replication, snapshots for lagging followers, WAL crash recovery.",
    description:
      "An implementation of the Raft consensus algorithm on a simple key-value store. It covers data replication, leader election, snapshots for a lagging follower, write-ahead logging for crash recovery, and empty heartbeats from the leader to all followers.",
    tech: ["Go", "Protocol Buffers", "WAL"],
    diagram: {
      nodes: [
        { id: "client", label: "Client", x: 20, y: 134, w: 88, h: 52 },
        { id: "s1", label: "S1", sub: "leader", x: 196, y: 130, w: 96, h: 60 },
        { id: "s2", label: "S2", sub: "follower", x: 372, y: 34, w: 88, h: 60 },
        { id: "s3", label: "S3", sub: "follower", x: 372, y: 226, w: 88, h: 60 },
        { id: "wal", label: "WAL", sub: "disk", x: 202, y: 254, w: 84, h: 48 },
      ],
      edges: [
        ["client", "s1"],
        ["s1", "s2"],
        ["s1", "s3"],
        ["s1", "wal"],
      ],
      steps: [
        {
          title: "Leader election",
          body: "S1's election timer fires without hearing a heartbeat, so it becomes a candidate and asks the others for votes.",
          active: ["s1"],
          labels: { s1: "candidate" },
          packets: [
            { from: "s1", to: "s2" },
            { from: "s1", to: "s3" },
          ],
        },
        {
          title: "Majority wins",
          body: "S2 and S3 grant their votes. With a majority, S1 becomes leader for the new term.",
          active: ["s1", "s2", "s3"],
          packets: [
            { from: "s2", to: "s1" },
            { from: "s3", to: "s1" },
          ],
        },
        {
          title: "Client write",
          body: "A client sends SET x=1. Only the leader accepts writes, and it appends the entry to its write-ahead log first.",
          active: ["client", "s1", "wal"],
          packets: [
            { from: "client", to: "s1" },
            { from: "s1", to: "wal", delay: 800 },
          ],
        },
        {
          title: "Replication",
          body: "The leader ships the new entry to every follower with AppendEntries.",
          active: ["s1", "s2", "s3"],
          packets: [
            { from: "s1", to: "s2" },
            { from: "s1", to: "s3" },
          ],
        },
        {
          title: "Commit",
          body: "Once a majority has persisted the entry, it's committed, applied to the key-value store and acknowledged to the client.",
          active: ["client", "s1", "s2", "s3"],
          packets: [
            { from: "s2", to: "s1" },
            { from: "s3", to: "s1" },
            { from: "s1", to: "client", delay: 900 },
          ],
        },
        {
          title: "Heartbeats",
          body: "When idle, the leader keeps sending empty AppendEntries so followers don't start a new election.",
          active: ["s1"],
          packets: [
            { from: "s1", to: "s2" },
            { from: "s1", to: "s3" },
            { from: "s1", to: "s2", delay: 1100 },
            { from: "s1", to: "s3", delay: 1100 },
          ],
        },
        {
          title: "Catch-up snapshot",
          body: "If S3 falls too far behind, the leader sends it a snapshot of the state instead of replaying the whole log.",
          active: ["s1", "s3"],
          labels: { s3: "lagging" },
          packets: [{ from: "s1", to: "s3" }],
        },
        {
          title: "Crash recovery",
          body: "After a crash, a node replays its write-ahead log to rebuild its state before rejoining the cluster.",
          active: ["s1", "wal"],
          labels: { s1: "restarting" },
          packets: [{ from: "wal", to: "s1" }],
        },
      ],
    },
  },
  {
    slug: "iron-bank",
    seoTitle: "Iron Bank: an LSM-tree storage engine in Go",
    title: "Iron Bank",
    href: "https://github.com/builtby-SHIV/iron-bank",
    blurb:
      "LSM-tree storage engine from scratch: CRC32-checked WAL, skip-list memtable, SSTables with bloom filters.",
    description:
      "A Log-Structured Merge-Tree (LSM) key-value storage engine built from scratch in Go. It has write-ahead logging with CRC32 checksums, a skip-list memtable, SSTables with bloom filters and dense indexes, and protobuf serialization. It grew step by step out of a simple in-memory hashmap.",
    tech: ["Go", "Protocol Buffers", "LSM Tree", "WAL"],
    diagram: {
      nodes: [
        { id: "client", label: "Client", sub: "put / get", x: 20, y: 134, w: 88, h: 52 },
        { id: "wal", label: "WAL", sub: "CRC32", x: 176, y: 30, w: 108, h: 52 },
        { id: "mem", label: "Memtable", sub: "skip list", x: 176, y: 134, w: 108, h: 52 },
        { id: "bloom", label: "Bloom filter", sub: "per SSTable", x: 176, y: 238, w: 108, h: 52 },
        { id: "sst", label: "SSTables", sub: "on disk", x: 368, y: 134, w: 92, h: 52 },
      ],
      edges: [
        ["client", "wal"],
        ["client", "mem"],
        ["wal", "mem"],
        ["mem", "sst"],
        ["mem", "bloom"],
        ["bloom", "sst"],
      ],
      steps: [
        {
          title: "Durable first",
          body: "Every put is appended to the write-ahead log with a CRC32 checksum before anything else happens.",
          active: ["client", "wal"],
          packets: [{ from: "client", to: "wal" }],
        },
        {
          title: "Memtable",
          body: "The write then goes into an in-memory skip list, which keeps keys sorted.",
          active: ["client", "mem"],
          packets: [{ from: "client", to: "mem" }],
        },
        {
          title: "Flush",
          body: "When the memtable fills up, it's written out as an immutable, sorted SSTable with protobuf-encoded data.",
          active: ["mem", "sst"],
          packets: [{ from: "mem", to: "sst" }],
        },
        {
          title: "Read path",
          body: "A get checks the memtable first, because the newest data lives there.",
          active: ["client", "mem"],
          labels: { client: "get" },
          packets: [{ from: "client", to: "mem" }],
        },
        {
          title: "Bloom filter",
          body: "On a miss, each SSTable's bloom filter answers “definitely not here” or “maybe”, which skips most disk reads.",
          active: ["mem", "bloom"],
          packets: [{ from: "mem", to: "bloom" }],
        },
        {
          title: "Indexed lookup",
          body: "On a “maybe”, the dense index points straight at the right place in the SSTable.",
          active: ["bloom", "sst"],
          packets: [{ from: "bloom", to: "sst" }],
        },
        {
          title: "Recovery",
          body: "After a crash, replaying the WAL rebuilds the memtable, so acknowledged writes aren't lost.",
          active: ["wal", "mem"],
          labels: { wal: "replay" },
          packets: [{ from: "wal", to: "mem" }],
        },
      ],
    },
  },
  {
    slug: "aakaar",
    seoTitle: "Aakaar: a podcast studio in the browser",
    title: "Aakaar",
    href: "https://github.com/builtby-SHIV/aakaar",
    blurb: "Podcast studio in the browser — host, record, edit and export without leaving the tab.",
    description:
      "A podcast recording platform for creators, with a lightweight video editor in the browser. One studio to host, record, edit and export, without leaving the browser.",
    tech: ["Next.js", "TypeScript", "Turborepo", "LiveKit"],
    diagram: {
      nodes: [
        { id: "host", label: "Host", sub: "browser", x: 20, y: 40, w: 96, h: 52 },
        { id: "guest", label: "Guest", sub: "browser", x: 20, y: 228, w: 96, h: 52 },
        { id: "sfu", label: "LiveKit", sub: "SFU", x: 190, y: 134, w: 100, h: 52 },
        { id: "rec", label: "Recording", x: 364, y: 40, w: 96, h: 52 },
        { id: "edit", label: "Editor", sub: "in-browser", x: 364, y: 134, w: 96, h: 52 },
        { id: "exp", label: "Export", x: 364, y: 228, w: 96, h: 52 },
      ],
      edges: [
        ["host", "sfu"],
        ["guest", "sfu"],
        ["sfu", "rec"],
        ["rec", "edit"],
        ["edit", "exp"],
      ],
      steps: [
        {
          title: "Open a studio",
          body: "The host opens a studio and a guest joins. Both only need a browser.",
          active: ["host", "guest", "sfu"],
          packets: [
            { from: "host", to: "sfu" },
            { from: "guest", to: "sfu", delay: 300 },
          ],
        },
        {
          title: "Real-time media",
          body: "LiveKit routes each person's audio and video to everyone else in the room.",
          active: ["host", "guest", "sfu"],
          packets: [
            { from: "host", to: "sfu" },
            { from: "guest", to: "sfu" },
            { from: "sfu", to: "host", delay: 1000 },
            { from: "sfu", to: "guest", delay: 1000 },
          ],
        },
        {
          title: "Record",
          body: "The session is recorded as it happens.",
          active: ["sfu", "rec"],
          packets: [{ from: "sfu", to: "rec" }],
        },
        {
          title: "Edit",
          body: "The recording opens in the lightweight editor for trimming and arranging, still in the browser.",
          active: ["rec", "edit"],
          packets: [{ from: "rec", to: "edit" }],
        },
        {
          title: "Export",
          body: "Export the finished episode without ever leaving the tab.",
          active: ["edit", "exp"],
          packets: [{ from: "edit", to: "exp" }],
        },
      ],
    },
  },
  {
    slug: "scribbl",
    seoTitle: "Scribbl: real-time multiplayer draw-and-guess",
    title: "Scribbl",
    href: "https://github.com/builtby-SHIV/scribbl",
    blurb: "Server-authoritative multiplayer draw-and-guess with stroke sync and late-joiner replay.",
    description:
      "A real-time, server-authoritative multiplayer draw-and-guess game on a canvas, with live syncing and replay for late joiners. Strokes sync live, rooms are region-locked (no Redis) to keep latency low, and the flood-fill tool runs in a Web Worker.",
    tech: ["Next.js", "TypeScript", "Zustand", "Socket.IO"],
    diagram: {
      nodes: [
        { id: "drawer", label: "Drawer", x: 20, y: 134, w: 96, h: 52 },
        { id: "worker", label: "Web Worker", sub: "flood fill", x: 20, y: 252, w: 96, h: 48 },
        { id: "server", label: "Server", sub: "room · region", x: 188, y: 128, w: 108, h: 64 },
        { id: "guess", label: "Guessers", x: 364, y: 40, w: 96, h: 52 },
        { id: "late", label: "Late joiner", x: 364, y: 228, w: 96, h: 52 },
      ],
      edges: [
        ["drawer", "server"],
        ["drawer", "worker"],
        ["server", "guess"],
        ["server", "late"],
      ],
      steps: [
        {
          title: "Draw",
          body: "The drawer's strokes stream to the server, which owns the game state.",
          active: ["drawer", "server"],
          packets: [
            { from: "drawer", to: "server" },
            { from: "drawer", to: "server", delay: 500 },
          ],
        },
        {
          title: "Sync",
          body: "The server broadcasts every stroke to everyone in the room in real time.",
          active: ["server", "guess"],
          packets: [
            { from: "server", to: "guess" },
            { from: "server", to: "guess", delay: 500 },
          ],
        },
        {
          title: "Guess",
          body: "Guesses go to the server. Only the server decides who's right and updates the scores.",
          active: ["guess", "server", "drawer"],
          packets: [
            { from: "guess", to: "server" },
            { from: "server", to: "drawer", delay: 1000 },
          ],
        },
        {
          title: "Late joiners",
          body: "Someone joining mid-round gets the stroke history replayed, so their canvas catches up.",
          active: ["server", "late"],
          labels: { late: "replaying" },
          packets: [
            { from: "server", to: "late" },
            { from: "server", to: "late", delay: 350 },
            { from: "server", to: "late", delay: 700 },
          ],
        },
        {
          title: "Off-thread fill",
          body: "Flood fill runs in a Web Worker, so the canvas never freezes on large areas.",
          active: ["drawer", "worker"],
          packets: [
            { from: "drawer", to: "worker" },
            { from: "worker", to: "drawer", delay: 1100 },
          ],
        },
        {
          title: "One region, one process",
          body: "Each room is locked to one region and lives in a single server process. With no Redis hop, latency stays low.",
          active: ["server"],
          labels: { server: "single process" },
          packets: [
            { from: "server", to: "guess" },
            { from: "server", to: "late" },
          ],
        },
      ],
    },
  },
];

export function getProject(slug: string) {
  return PROJECTS.find((p) => p.slug === slug);
}
