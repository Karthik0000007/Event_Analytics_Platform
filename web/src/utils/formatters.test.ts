import { describe, expect, it } from 'vitest';
import { formatBucket, formatDate, timeAgo } from './formatters';

// vitest.config.ts sets TZ=Asia/Tokyo, so 09:56Z is 18:56 in the browser.
const iso = '2026-12-10T09:56:16Z';

describe('formatDate', () => {
  it('uses yyyy/MM/dd HH:mm in Japanese', () => {
    expect(formatDate(iso, 'ja')).toBe('2026/12/10 18:56');
  });

  it('keeps the English format', () => {
    expect(formatDate(iso, 'en')).toBe('Dec 10, 2026 18:56');
  });

  it('returns the input when it is not a date', () => {
    expect(formatDate('not a date', 'ja')).toBe('not a date');
  });
});

describe('timeAgo', () => {
  it('is Japanese in Japanese', () => {
    const threeMinutesAgo = new Date(Date.now() - 3 * 60_000).toISOString();
    expect(timeAgo(threeMinutesAgo, 'ja')).toBe('3分前');
    expect(timeAgo(threeMinutesAgo, 'en')).toBe('3 minutes ago');
  });
});

describe('formatBucket', () => {
  it('shows only the hour for a one-day window', () => {
    expect(formatBucket(iso, 'ja', false)).toBe('18:56');
  });

  it('adds the date in the local style for longer windows', () => {
    expect(formatBucket(iso, 'ja', true)).toBe('12/10 18:56');
    expect(formatBucket(iso, 'en', true)).toBe('Dec 10 18:56');
  });
});
