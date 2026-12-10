import React, { createContext, useContext, useEffect, useState } from 'react';
import { messages, type Lang, type MessageKey } from './messages';

export type { Lang, MessageKey } from './messages';

const STORAGE_KEY = 'lang';

type Vars = Record<string, string | number>;

/** Look up key in lang and fill {placeholders} from vars. */
export function translate(lang: Lang, key: MessageKey, vars?: Vars): string {
  const text = messages[lang][key];
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

/** Saved choice first, else Japanese when the browser prefers Japanese. */
export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'ja') return saved;
  } catch {
    /* storage blocked: fall through */
  }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ja') ? 'ja' : 'en';
}

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey, vars?: Vars) => string;
}

const I18nContext = createContext<I18n | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode; initialLang?: Lang }> = ({
  children,
  initialLang,
}) => {
  const [lang, setLangState] = useState<Lang>(() => initialLang ?? detectLang());

  // <html lang> lets screen readers and font fallback pick Japanese glyphs.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  };

  const t = (key: MessageKey, vars?: Vars) => translate(lang, key, vars);
  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
};

/** Current language, a setter, and t(key, vars). */
export function useT(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useT must be used inside <I18nProvider>');
  return ctx;
}

/** Short label for the time zone the API counts "today" in. */
export function tzLabel(tz?: string): string {
  if (!tz) return '';
  const known: Record<string, string> = { 'Asia/Tokyo': 'JST', UTC: 'UTC', 'Etc/UTC': 'UTC' };
  return known[tz] ?? tz;
}

/** "Today (JST)": shows which time zone the API counts the day in. */
export function todayTitle(label: string, tz?: string): string {
  const zone = tzLabel(tz);
  return zone ? `${label} (${zone})` : label;
}

/** The message key for an API error code, or null if there is no translation. */
export function errorKey(code?: string): MessageKey | null {
  const key = `error.${code}`;
  return code && key in messages.en ? (key as MessageKey) : null;
}
