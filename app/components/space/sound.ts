/* The background's sound. It plays the track in MUSIC, on repeat. If that file cannot be played, an
 * original piece made in the browser takes its place: a church-like organ over a deep hum, with a clock
 * ticking far away. Every click on the sky is a drop of water. Off until the visitor turns it on in the
 * dock, and silent while the tab is hidden. */

const MUSIC = "/audio/interstellar.mp3";
const MUSIC_VOLUME = 0.6;

const VOLUME = 0.95;
// D minor, B flat, G minor, A: bass note first.
const CHORDS = [[73.4, 146.8, 220, 349.2, 440], [58.3, 146.8, 233.1, 349.2, 466.2], [98, 146.8, 233.1, 293.7, 392], [55, 164.8, 220, 329.6, 440]];
const PIPES = [[1, 1], [2, 0.5], [3, 0.24], [4, 0.2], [6, 0.08], [8, 0.05]]; // organ stops: pitch, loudness
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** Building blocks for the bed. Everything it starts, `stop` ends. */
class Kit {
  readonly out: GainNode;
  private echo: GainNode;
  private running = new Set<AudioScheduledSourceNode>();
  private timers = new Set<number>();
  private dead = false;

  constructor(
    readonly ctx: AudioContext,
    private hiss: AudioBuffer,
    room: AudioNode,
    master: AudioNode,
  ) {
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.6);
    this.out.connect(master);
    this.echo = ctx.createGain();
    this.echo.gain.value = 0;
    this.echo.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.6);
    this.echo.connect(room);
  }

  private track<T extends AudioScheduledSourceNode>(node: T) {
    this.running.add(node);
    node.onended = () => {
      this.running.delete(node);
      node.disconnect();
    };
    return node;
  }

  /** Slowly moves a value up and down around where it is set. */
  sway(param: AudioParam, depth: number, seconds: number) {
    const lfo = this.track(this.ctx.createOscillator());
    const amount = this.ctx.createGain();
    lfo.frequency.value = 1 / seconds;
    amount.gain.value = depth;
    lfo.connect(amount).connect(param);
    lfo.start();
  }

  /** Endless filtered noise: wind, water, surf. */
  noise(type: BiquadFilterType, freq: number, q: number, level: number) {
    const source = this.track(this.ctx.createBufferSource());
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    source.buffer = this.hiss;
    source.loop = true;
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    gain.gain.value = level;
    source.connect(filter).connect(gain).connect(this.out);
    source.start(0, Math.random() * 3);
    return { filter, gain };
  }

  /** A steady tone that breathes. */
  drone(freq: number, level: number, seconds: number, type: OscillatorType = "sine") {
    const osc = this.track(this.ctx.createOscillator());
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = level;
    osc.connect(gain);
    gain.connect(this.out);
    gain.connect(this.echo);
    osc.start();
    this.sway(gain.gain, level * 0.7, seconds);
  }

  /** One note that swells in, slides to `to` and dies away. */
  note(freq: number, level: number, seconds: number, { to = freq, attack = 0.01, type = "sine" as OscillatorType, cut = 6000 } = {}) {
    const at = this.ctx.currentTime;
    const osc = this.track(this.ctx.createOscillator());
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + seconds * 0.6);
    filter.frequency.value = cut;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    osc.connect(filter).connect(gain);
    gain.connect(this.out);
    gain.connect(this.echo);
    osc.start(at);
    osc.stop(at + seconds + 0.05);
  }

  /** Does something again and again, at uneven intervals. */
  every(min: number, max: number, run: () => void) {
    const wait = () => {
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        if (this.dead) return;
        if (this.ctx.state === "running") run();
        wait();
      }, between(min, max) * 1000);
      this.timers.add(id);
    };
    wait();
  }

  stop() {
    this.dead = true;
    this.timers.forEach((id) => window.clearTimeout(id));
    const at = this.ctx.currentTime;
    for (const { gain } of [this.out, this.echo]) {
      gain.cancelScheduledValues(at);
      gain.setValueAtTime(gain.value, at);
      gain.linearRampToValueAtTime(0, at + 1.2);
    }
    this.running.forEach((node) => node.stop(at + 1.3));
    window.setTimeout(() => {
      this.out.disconnect();
      this.echo.disconnect();
    }, 1600);
  }
}

/** What a click plays, given its place on the screen (0–1): a drop falling into still water. */
function waterDrop(k: Kit) {
  // A drop's sound is a bubble closing: a pure tone whose pitch shoots up as it dies.
  const drop = (freq: number, level: number, seconds: number) => k.note(freq, level, seconds, { to: freq * 2.3, attack: 0.004 });
  return (x: number, y: number) => {
    // Higher towards the right, deeper towards the bottom, and never quite the same twice.
    const freq = (330 + x * 260) * (1.25 - y * 0.5) * between(0.94, 1.06);
    k.note(freq * 0.5, 0.12, 0.22, { to: freq * 0.36, attack: 0.003 }); // the plunk under it
    drop(freq, 0.26, 0.17);
    window.setTimeout(() => drop(freq * 1.45, 0.1, 0.13), between(95, 130));
    window.setTimeout(() => drop(freq * 1.9, 0.05, 0.11), between(210, 270));
  };
}

/** The stand-in piece: hum, organ, clock and radio. */
function spaceBed(k: Kit) {
  const organ = (freq: number, level: number, seconds: number, attack: number) => {
    for (const [pitch, share] of PIPES) k.note(freq * pitch, level * share, seconds, { attack, cut: 3200 });
  };
  k.drone(36.7, 0.09, 23);
  k.drone(73.4, 0.04, 17);
  const air = k.noise("lowpass", 260, 0.4, 0.05);
  k.sway(air.gain.gain, 0.03, 19);

  // Sixteen chords make one long wave: it starts quietly, fills up and falls back.
  let bar = 0;
  const play = () => {
    const chord = CHORDS[bar % CHORDS.length];
    const swell = 0.35 + 0.65 * Math.sin(((bar % 16) / 16) * Math.PI) ** 2;
    bar++;
    for (const freq of chord) organ(freq, 0.024 * swell, 8.5, 2.4);
    // A slow figure on top, once the wave has begun to rise.
    if (swell > 0.5) {
      [3, 2, 4, 3, 2, 4].forEach((n, i) => window.setTimeout(() => organ(chord[n] * 2, 0.011 * swell, 2.4, 0.12), 300 + i * 950));
    }
  };
  play();
  k.every(6, 6, play);
  k.every(1.25, 1.25, () => k.note(1750, 0.011, 0.05, { attack: 0.002 }));
  k.every(17, 34, () => [0, 190].forEach((ms) => window.setTimeout(() => k.note(1180, 0.006, 0.13, { attack: 0.01 }), ms)));
}

let engine: { ctx: AudioContext; master: GainNode; room: ConvolverNode; hiss: AudioBuffer } | null = null;
let on = false;
let kit: Kit | null = null;
let playTap: ReturnType<typeof waterDrop> | null = null;
let music: HTMLAudioElement | null = null;
let noMusic = false; // the file could not be played
const listeners = new Set<() => void>();

function makeEngine() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  const limiter = ctx.createDynamicsCompressor();
  master.gain.value = VOLUME;
  master.connect(limiter).connect(ctx.destination);

  // Four seconds of soft (pink-ish) noise, blended at the ends so the loop has no seam.
  const length = ctx.sampleRate * 4;
  const blend = Math.floor(ctx.sampleRate * 0.25);
  const raw = new Float32Array(length + blend);
  let a = 0;
  let b = 0;
  for (let i = 0; i < raw.length; i++) {
    const white = Math.random() * 2 - 1;
    a = 0.985 * a + white * 0.1;
    b = 0.8 * b + white * 0.22;
    raw[i] = (a + b + white * 0.12) * 0.8;
  }
  const hiss = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = raw[i];
  for (let i = 0; i < blend; i++) {
    const u = i / blend;
    data[i] = raw[i] * Math.sqrt(u) + raw[length + i] * Math.sqrt(1 - u);
  }

  // A wide, soft echo.
  const tail = ctx.sampleRate * 3;
  const impulse = ctx.createBuffer(2, tail, ctx.sampleRate);
  for (let side = 0; side < 2; side++) {
    const wave = impulse.getChannelData(side);
    for (let i = 0; i < tail; i++) wave[i] = (Math.random() * 2 - 1) * (1 - i / tail) ** 3;
  }
  const room = ctx.createConvolver();
  room.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  room.connect(wet).connect(master);
  return { ctx, master, room, hiss };
}

function playMusic() {
  if (!music) {
    music = new Audio(MUSIC);
    music.loop = true;
    music.volume = MUSIC_VOLUME;
    music.addEventListener("error", () => {
      noMusic = true;
      sync();
    });
  }
  // A missing file is dealt with above; a pause that beats the start is no problem.
  music.play().catch(() => {});
}

function sync() {
  kit?.stop();
  kit = null;
  playTap = null;
  music?.pause();
  if (!on || !engine) return;
  kit = new Kit(engine.ctx, engine.hiss, engine.room, engine.master);
  playTap = waterDrop(kit);
  if (noMusic) spaceBed(kit);
  else playMusic();
}

const wake = () => {
  if (!engine) return;
  if (document.hidden) {
    void engine.ctx.suspend();
    music?.pause();
  } else if (on) {
    void engine.ctx.resume();
    if (music && !noMusic) playMusic();
  }
};

export const soundIsOn = () => on;

/** Turns the sounds on or off. Call it from a click: browsers allow no sound before one. */
export function toggleSound() {
  on = !on;
  if (on && !engine) {
    engine = makeEngine();
    document.addEventListener("visibilitychange", wake);
  }
  wake();
  sync();
  listeners.forEach((notify) => notify());
}

export function onSound(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/** The background was clicked at this place on the screen (0–1). */
export function soundTap(x: number, y: number) {
  playTap?.(x, y);
}
