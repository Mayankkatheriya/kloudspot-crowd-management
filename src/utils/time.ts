export const DAY_MS = 86_400_000;

/** Offset of `timeZone` from UTC, in ms, at the given instant. */
function offsetMs(utc: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(utc);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUtc - Math.floor(utc / 1000) * 1000;
}

/** Calendar date (YYYY-MM-DD) at the site for the given instant. */
export function dateInZone(utc: number, timeZone: string): string {
  return new Date(utc + offsetMs(utc, timeZone)).toISOString().slice(0, 10);
}

/** UTC epoch millis of local midnight for `date` (YYYY-MM-DD) at the site. */
export function startOfDay(date: string, timeZone: string): number {
  const guess = Date.parse(`${date}T00:00:00Z`);
  const first = guess - offsetMs(guess, timeZone);
  // Second pass corrects for a DST change between the guess and local midnight.
  return guess - offsetMs(first, timeZone);
}

export interface DayWindow {
  isToday: boolean;
  dayStart: number;
  dayEnd: number;
  fromUtc: number;
  toUtc: number;
  prevFromUtc: number;
  prevToUtc: number;
}

/**
 * Query window for the selected day and the day before it.
 * For today, both windows stop at the same time of day so the comparison is like for like.
 */
export function dayWindow(date: string, timeZone: string, now: number): DayWindow {
  const isToday = date === dateInZone(now, timeZone);
  const dayStart = startOfDay(date, timeZone);
  const prevDate = new Date(Date.parse(`${date}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);
  const prevFromUtc = startOfDay(prevDate, timeZone);
  const dayEnd = dayStart + DAY_MS;
  const toUtc = isToday ? now : dayEnd;
  return {
    isToday,
    dayStart,
    dayEnd,
    fromUtc: dayStart,
    toUtc,
    prevFromUtc,
    prevToUtc: prevFromUtc + (toUtc - dayStart),
  };
}
