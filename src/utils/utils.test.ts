import { describe, expect, it } from 'vitest';
import { formatDwellLong, formatDwellShort, pageList, percentChange } from './format';
import { dateInZone, dayWindow, startOfDay } from './time';

describe('time', () => {
  it('finds local midnight, including half-hour offsets and DST days', () => {
    expect(new Date(startOfDay('2026-12-17', 'Asia/Kolkata')).toISOString()).toBe('2026-12-16T18:30:00.000Z');
    expect(new Date(startOfDay('2026-03-08', 'America/Los_Angeles')).toISOString()).toBe('2026-03-08T08:00:00.000Z');
  });

  it('reads the calendar date at the site, not in the browser', () => {
    expect(dateInZone(Date.parse('2026-12-16T21:00:00Z'), 'Asia/Dubai')).toBe('2026-12-17');
  });

  it('compares today with the same elapsed time yesterday', () => {
    const now = Date.parse('2026-12-17T09:00:00Z');
    const w = dayWindow('2026-12-17', 'Asia/Dubai', now);
    expect(w.toUtc - w.fromUtc).toBe(w.prevToUtc - w.prevFromUtc);
  });
});

describe('format', () => {
  it('formats dwell times', () => {
    expect(formatDwellLong(8.5)).toBe('08min 30sec');
    expect(formatDwellShort(80)).toBe('01:20');
    expect(formatDwellShort(null)).toBe('--');
  });

  it('handles percentage change and pagination gaps', () => {
    expect(percentChange(110, 100)).toBe(10);
    expect(percentChange(5, 0)).toBeNull();
    expect(pageList(5, 20)).toEqual([1, null, 4, 5, 6, null, 20]);
  });
});
