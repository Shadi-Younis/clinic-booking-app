import { describe, expect, it } from 'vitest';

import { DICTIONARIES, formatDate, formatTime, LOCALES, translate } from '../src';

describe('i18n', () => {
  it('every locale has every key, none empty', () => {
    const keys = Object.keys(DICTIONARIES.ar).sort();
    for (const locale of LOCALES) {
      expect(Object.keys(DICTIONARIES[locale]).sort()).toEqual(keys);
      Object.values(DICTIONARIES[locale]).forEach((v) => expect(v.trim()).not.toBe(''));
    }
  });

  it('substitutes placeholders', () => {
    expect(translate('en', 'clinicsCount', { n: 3 })).toBe('3 clinics, one address');
  });

  it('formats time and dates per locale', () => {
    expect(formatTime(570, 'ar')).toBe('9:30 ص');
    expect(formatTime(870, 'en')).toBe('2:30 PM');
    expect(formatTime(570, 'he')).toBe('09:30');
    expect(formatDate('2026-11-09', 'ar')).toBe('الإثنين 9 تشرين الثاني');
    expect(formatDate('2026-11-09', 'he')).toBe('יום שני, 9 בנובמבר');
  });
});
