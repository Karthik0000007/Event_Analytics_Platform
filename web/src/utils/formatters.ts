import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { ja } from 'date-fns/locale/ja';
import type { Lang } from '../i18n/messages';

/**
 * Format an ISO timestamp in the browser's time zone.
 * en: "Dec 10, 2026 18:56"   ja: "2026/12/10 18:56"
 */
export function formatDate(iso: string, lang: Lang = 'en'): string {
  try {
    return format(parseISO(iso), lang === 'ja' ? 'yyyy/MM/dd HH:mm' : 'MMM d, yyyy HH:mm');
  } catch {
    return iso;
  }
}

/** en: "3 minutes ago"   ja: "3分前" */
export function timeAgo(iso: string, lang: Lang = 'en'): string {
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true, locale: lang === 'ja' ? ja : enUS });
  } catch {
    return iso;
  }
}

/** Chart axis label for an hourly bucket. Windows longer than a day also show the date. */
export function formatBucket(iso: string, lang: Lang, withDate: boolean): string {
  if (!withDate) return format(parseISO(iso), 'HH:mm');
  return format(parseISO(iso), lang === 'ja' ? 'M/d HH:mm' : 'MMM d HH:mm');
}

/** Format large numbers with commas: 12345 → "12,345" */
export function formatNumber(n: number): string {
  return n.toLocaleString();
}

/** Truncate a string to `len` characters with ellipsis */
export function truncate(s: string, len = 80): string {
  return s.length > len ? s.slice(0, len) + '…' : s;
}

/** Pretty-print JSON with 2-space indentation */
export function prettyJson(obj: unknown): string {
  try {
    return JSON.stringify(obj, null, 2);
  } catch {
    return String(obj);
  }
}
