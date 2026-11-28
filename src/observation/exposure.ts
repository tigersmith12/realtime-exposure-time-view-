import type { Session } from './session';
export type Interval = { start: number; end: number };

export function selectExposure(session: Session, window: Interval, masks: Interval[]) {
  const origin = session.elapsed - session.frames.length;
  const start = Math.max(origin, Math.min(session.elapsed, window.start));
  const end = Math.max(start, Math.min(session.elapsed, window.end));
  const merged: Interval[] = [];
  for (const interval of masks.map(m => ({ start: Math.max(start, m.start), end: Math.min(end, m.end) }))
    .filter(m => m.end > m.start).sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && last.end >= interval.start) last.end = Math.max(last.end, interval.end);
    else merged.push(interval);
  }
  let cursor = start, seconds = 0;
  for (const m of merged) { seconds += m.start - cursor; cursor = m.end; }
  seconds += end - cursor;
  const frames = session.frames.slice(Math.floor(start) - origin, Math.ceil(end) - origin);
  let maskIndex = 0;
  const selected = frames.map(batch => batch.filter(event => {
    if (event.t < start || event.t >= end) return false;
    while (merged[maskIndex]?.end <= event.t) maskIndex++;
    return !(merged[maskIndex]?.start <= event.t);
  }));
  return { start, end, seconds, frames: selected };
}
