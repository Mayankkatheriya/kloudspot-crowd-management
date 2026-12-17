export const formatNumber = (n: number) => Math.round(n).toLocaleString('en-US');

export function formatTime(utc: number | null, timeZone: string): string {
  if (!utc) return '--';
  return new Intl.DateTimeFormat('en-US', { timeZone, hour: '2-digit', minute: '2-digit' }).format(utc);
}

export function formatHour(utc: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).format(utc);
}

/** 8.5 -> "08min 30sec" */
export function formatDwellLong(minutes: number): string {
  const total = Math.round(minutes * 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 60))}min ${pad(total % 60)}sec`;
}

/** 80 -> "01:20" (hours:minutes) */
export function formatDwellShort(minutes: number | null): string {
  if (minutes === null) return '--';
  const total = Math.round(minutes);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** Percentage change against the previous value; null when there is nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/** Page numbers to show, with null marking a gap. */
export function pageList(current: number, total: number): (number | null)[] {
  const keep = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  return keep.flatMap((p, i) => (i > 0 && p - keep[i - 1] > 1 ? [null, p] : [p]));
}
