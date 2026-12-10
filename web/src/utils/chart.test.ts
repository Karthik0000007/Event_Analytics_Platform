import { describe, expect, it } from 'vitest';
import { groupTopTypes, shortLabel } from './chart';

describe('shortLabel', () => {
  it('keeps short labels', () => {
    expect(shortLabel('購入')).toBe('購入');
    expect(shortLabel('click')).toBe('click');
  });

  it('cuts long labels to 12 characters plus …', () => {
    expect(shortLabel('add_to_cart_from_wishlist')).toBe('add_to_cart_…');
    expect(shortLabel('期間限定キャンペーン商品の購入完了イベント')).toBe('期間限定キャンペーン商品…');
  });

  it('counts emoji and rare kanji as one character', () => {
    const s = '𠮷'.repeat(13);
    expect(shortLabel(s)).toBe('𠮷'.repeat(12) + '…');
  });
});

describe('groupTopTypes', () => {
  const data = [
    { event_type: 'a', count: 1 },
    { event_type: 'b', count: 9 },
    { event_type: 'c', count: 5 },
    { event_type: 'd', count: 7 },
    { event_type: 'e', count: 2 },
    { event_type: 'f', count: 8 },
    { event_type: 'g', count: 3 },
    { event_type: 'h', count: 4 },
  ];

  it('keeps the top 6 and sums the rest into Other', () => {
    const grouped = groupTopTypes(data, 6, 'その他');
    expect(grouped.map((d) => d.event_type)).toEqual(['b', 'f', 'd', 'c', 'h', 'g', 'その他']);
    expect(grouped[6].count).toBe(3); // e(2) + a(1)
  });

  it('does not group when there is at most one extra type', () => {
    expect(groupTopTypes(data.slice(0, 7), 6, 'Other')).toHaveLength(7);
  });
});
