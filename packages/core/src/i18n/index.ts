import type { Locale } from '../constants/locales';
import type { Dictionary, MessageKey } from './ar';
import { ar } from './ar';
import { en } from './en';
import { he } from './he';

export type { Dictionary, MessageKey } from './ar';
export * from './format';
export * from './labels';

export const DICTIONARIES: Readonly<Record<Locale, Dictionary>> = { ar, he, en };

export type TranslateVars = Readonly<Record<string, string | number>>;

/** Translate a key and substitute `{placeholders}`. */
export function translate(locale: Locale, key: MessageKey, vars?: TranslateVars): string {
  let text: string = DICTIONARIES[locale][key];
  if (vars) {
    for (const [name, value] of Object.entries(vars))
      text = text.split(`{${name}}`).join(String(value));
  }
  return text;
}

export const createTranslator =
  (locale: Locale) =>
  (key: MessageKey, vars?: TranslateVars): string =>
    translate(locale, key, vars);

export type Translator = ReturnType<typeof createTranslator>;
