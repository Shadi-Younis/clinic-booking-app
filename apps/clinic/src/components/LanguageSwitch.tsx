import { LOCALE_META, LOCALES } from '@clinic/core';

import { useI18n } from '@/i18n/I18nProvider';

import styles from './LanguageSwitch.module.css';

export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n();
  return (
    <div className={styles.wrap} role="radiogroup" aria-label={t('language')}>
      {LOCALES.map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={l === locale}
          lang={l}
          title={LOCALE_META[l].label}
          onClick={() => setLocale(l)}
          className={styles.item}>
          {LOCALE_META[l].short}
        </button>
      ))}
    </div>
  );
}
