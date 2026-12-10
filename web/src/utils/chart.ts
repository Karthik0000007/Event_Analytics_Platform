import type { TypeCount } from '../types';

/** Longest chart label, in characters, before it is cut with "…". */
export const LABEL_MAX = 12;
/** Types shown by name in the charts; the rest are summed into "Other". */
export const TOP_TYPES = 6;
/** Pie slices get outside labels only up to this many; above it, the legend is enough. */
export const MAX_SLICE_LABELS = 5;

/**
 * Cut a label to `max` characters and add "…".
 * Counts code points, not UTF-16 units, so emoji and rare kanji are never split.
 */
export function shortLabel(s: string, max = LABEL_MAX): string {
  const chars = Array.from(s);
  return chars.length > max ? chars.slice(0, max).join('') + '…' : s;
}

/**
 * Keep the `top` largest types and sum the rest into one `otherLabel` row,
 * so a chart never has more than top + 1 entries.
 */
export function groupTopTypes(data: TypeCount[], top: number, otherLabel: string): TypeCount[] {
  const sorted = [...data].sort((a, b) => b.count - a.count);
  if (sorted.length <= top + 1) return sorted;
  const rest = sorted.slice(top).reduce((sum, d) => sum + d.count, 0);
  return [...sorted.slice(0, top), { event_type: otherLabel, count: rest }];
}
