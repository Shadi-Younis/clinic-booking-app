import type { Locale, MessageKey, TranslateVars } from '@clinic/core';
import { DEFAULT_LOCALE, isRTL, translate } from '@clinic/core';
import type { PropsWithChildren } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { applyDirection } from './direction';
import { loadLocale, saveLocale } from './storage';

interface I18nContextValue {
  readonly locale: Locale;
  readonly rtl: boolean;
  readonly ready: boolean;
  readonly t: (key: MessageKey, vars?: TranslateVars) => string;
  readonly setLocale: (locale: Locale) => Promise<void>;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: PropsWithChildren) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    loadLocale().then(async (saved) => {
      if (!alive) return;
      setLocaleState(saved);
      const reloading = await applyDirection(isRTL(saved));
      if (!reloading && alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const setLocale = useCallback(async (next: Locale) => {
    await saveLocale(next);
    setLocaleState(next);
    await applyDirection(isRTL(next));
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      rtl: isRTL(locale),
      ready,
      t: (key, vars) => translate(locale, key, vars),
      setLocale,
    }),
    [locale, ready, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
