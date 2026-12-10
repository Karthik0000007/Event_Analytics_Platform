import { describe, expect, it } from 'vitest';
import { en, ja } from './messages';
import { errorKey, todayTitle, translate, tzLabel } from './index';

describe('messages', () => {
  it('en and ja have exactly the same keys', () => {
    expect(Object.keys(ja).sort()).toEqual(Object.keys(en).sort());
  });

  it('no message is empty', () => {
    for (const [lang, dict] of Object.entries({ en, ja })) {
      for (const [key, value] of Object.entries(dict)) {
        expect(value.trim(), `${lang}.${key}`).not.toBe('');
      }
    }
  });

  it('both languages use the same {placeholders} for each key', () => {
    const names = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(names(ja[key]), key).toEqual(names(en[key]));
    }
  });
});

describe('translate', () => {
  it('fills placeholders', () => {
    expect(translate('ja', 'events.showing', { shown: 10, total: 42 })).toBe('全 42 件中 10 件を表示');
    expect(translate('en', 'events.showing', { shown: 10, total: 42 })).toBe('Showing 10 of 42 events');
  });
});

describe('time zone label', () => {
  it('shows JST for Asia/Tokyo', () => {
    expect(tzLabel('Asia/Tokyo')).toBe('JST');
    expect(todayTitle('本日', 'Asia/Tokyo')).toBe('本日 (JST)');
  });

  it('falls back to the zone name, or nothing', () => {
    expect(tzLabel('Europe/Berlin')).toBe('Europe/Berlin');
    expect(todayTitle('Today')).toBe('Today');
  });
});

describe('errorKey', () => {
  it('maps known API error codes to a message key', () => {
    expect(errorKey('body_not_utf8')).toBe('error.body_not_utf8');
    expect(errorKey('something_new')).toBeNull();
    expect(errorKey(undefined)).toBeNull();
  });
});
