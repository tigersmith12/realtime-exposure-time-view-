import { SIZE, type Event } from './session';

export type Phenomena = { flare: boolean; streak: boolean; jitter: boolean };
export const WELL_DEPTH = 120; // Illustrative effective capacity in photon-equivalent counts.
export type Marker = { time: number; label: string };

export function dynamicFrame(base: Event[], second: number, detector: number, options: Phenomena): Event[] {
  let state = (234567 + second * 104729 + detector * 53) >>> 0;
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const jitterX = options.jitter ? Math.round(2 * Math.sin(second * 2.31)) : 0;
  const jitterY = options.jitter ? Math.round(2 * Math.cos(second * 1.77)) : 0;
  const bound = (n: number) => Math.max(0, Math.min(SIZE - 1, Math.round(n)));
  const events = base.map(e => ({ ...e, x: bound(e.x + jitterX), y: bound(e.y + jitterY) }));
  function add(t: number, x: number, y: number, dx = jitterX, dy = jitterY) {
    events.push({ t, x: bound(x + dx), y: bound(y + dy), band: detector === 0 ? .3 + random() * 5 : detector === 1 ? 650 + random() * 12 : 900 + random() * 800 });
  }
  const star = (x: number, y: number, count: number, begin = .05, span = .9) => {
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2, radius = Math.sqrt(-2 * Math.log(1 - random())) * .85;
      add(second + begin + random() * span, x + radius * Math.cos(angle), y + radius * Math.sin(angle));
    }
  };
  star(116, 114, 95);
  star(120, 114, 68);
  for (let i = 0; i < 90; i++) {
    const x = i % 19;
    add(second + random(), 108 + x, 122 + 4 * Math.sin(x * .3) + (random() - .5) * 2);
  }
  if (options.flare && second % 47 === 23) star(151, 94, 550, .1, .88);
  if (options.streak && second % 41 === 16) {
    for (let i = 0; i < 475; i++) {
      const p = i / 475;
      add(second + .07 + p * .85, 26 + p * 183, 175 - p * 96 + random() - .5, 0, 0);
    }
  }
  return events.sort((a, b) => a.t - b.t);
}

export function phenomenonMarkers(start: number, end: number, { flare, streak }: Phenomena): Marker[] {
  const markers: Marker[] = [];
  for (let s = Math.ceil(start); s < end; s++) {
    if (flare && s % 47 === 23) markers.push({ time: s, label: 'Stellar flare' });
    if (streak && s % 41 === 16) markers.push({ time: s, label: 'Satellite streak' });
  }
  return markers;
}

export function firstSaturation(frames: Event[][], ceiling: number): number | null {
  const counts = new Uint32Array(SIZE * SIZE);
  for (const frame of frames) for (const e of frame) {
    if (++counts[e.y * SIZE + e.x] > ceiling) return e.t;
  }
  return null;
}

export function residual(short: Uint32Array, shortSeconds: number, full: Uint32Array, fullSeconds: number, ceiling: number) {
  const values = new Float32Array(short.length);
  if (shortSeconds > 0 && fullSeconds > 0) {
    for (let i = 0; i < values.length; i++) values[i] = short[i] / shortSeconds - Math.min(full[i], ceiling) / fullSeconds;
  }
  return values;
}
