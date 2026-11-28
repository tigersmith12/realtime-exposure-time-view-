import { SIZE, type Event } from './session';

export type Point = { x: number; y: number };
export type View = Point & { zoom: number };
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
export const initialView: View = { x: 0, y: 0, zoom: 1 };
export function position(view: View): View {
  const limit = SIZE - SIZE / view.zoom;
  return { ...view, x: clamp(view.x, 0, limit), y: clamp(view.y, 0, limit) };
}
export function zoomBy(view: View, factor: number): View {
  const zoom = clamp(view.zoom * factor, 1, 8);
  const delta = (SIZE / view.zoom - SIZE / zoom) / 2;
  return position({ zoom, x: view.x + delta, y: view.y + delta });
}
export function pickPixel(view: View, relative: Point): Point {
  const span = SIZE / view.zoom;
  return {
    x: clamp(Math.floor(view.x + relative.x * span), 0, SIZE - 1),
    y: clamp(Math.floor(view.y + relative.y * span), 0, SIZE - 1),
  };
}
export function inspectPixel(frames: Event[][], pixel: Point, seconds = frames.length) {
  const times: number[] = [];
  for (const batch of frames) for (const e of batch) {
    if (e.x === pixel.x && e.y === pixel.y) times.push(e.t);
  }
  return { times, count: times.length, rate: seconds > 0 ? times.length / seconds : null };
}
