import type { Locale, MessageKey, TranslateVars } from '@clinic/core';
import { DEFAULT_LOCALE, isLocale, isRTL, LOCALE_META, translate } from '@clinic/core';
import type { PropsWithChildren } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { DashDictionary, DashKey } from './ar';
import { ar } from './ar';
import { en } from './en';
import { he } from './he';

const DASH: Record<Locale, DashDictionary> = { ar, he, en };
const STORAGE_KEY = 'clinic.dashboard.locale';

export type AnyKey = DashKey | MessageKey;

interface I18nValue {
  readonly locale: Locale;
  readonly rtl: boolean;
  readonly t: (key: AnyKey, vars?: TranslateVars) => string;
  readonly setLocale: (l: Locale) => void;
}

const Ctx = createContext<I18nValue | null>(null);

function initialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    // storage blocked — ignore
  }
  const browser = navigator.language?.slice(0, 2);
  return isLocale(browser) ? browser : DEFAULT_LOCALE;
}

export function I18nProvider({ children }: PropsWithChildren) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = LOCALE_META[locale].bcp47;
    document.documentElement.dir = isRTL(locale) ? 'rtl' : 'ltr';
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // non-fatal
    }
  }, []);

  const value = useMemo<I18nValue>(() => {
    const dash = DASH[locale];
    return {
      locale,
      rtl: isRTL(locale),
      setLocale,
      t: (key, vars) => {
        if (key in dash) {
          let text: string = dash[key as DashKey];
          if (vars)
            for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v));
          return text;
        }
        return translate(locale, key as MessageKey, vars);
      },
    };
  }, [locale, setLocale]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18nValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n must be used inside <I18nProvider>');
  return v;
}
