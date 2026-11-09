import type { PropsWithChildren, ReactNode } from 'react';

import type { IconName } from '@/components/Icon';
import { Icon } from '@/components/Icon';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { useData } from '@/data/DataProvider';
import { useFormat, useSettings } from '@/hooks/useClinic';
import type { AnyKey } from '@/i18n/I18nProvider';
import { useI18n } from '@/i18n/I18nProvider';

import styles from './Shell.module.css';
import type { View } from './useHashRoute';

const NAV: { view: View; icon: IconName; label: AnyKey }[] = [
  { view: 'today', icon: 'grid', label: 'navToday' },
  { view: 'visits', icon: 'list', label: 'navList' },
  { view: 'modules', icon: 'sliders', label: 'navSettings' },
];

export function Shell({
  view,
  onNavigate,
  pendingCount,
  actions,
  onSignOut,
  children,
}: PropsWithChildren<{
  view: View;
  onNavigate: (v: View) => void;
  pendingCount: number;
  actions?: ReactNode;
  onSignOut?: () => void;
}>) {
  const { t } = useI18n();
  const f = useFormat();
  const { catalog, repos } = useData();
  const settings = useSettings();
  const brand = settings?.brandName || f.l(catalog.brand.name);

  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <div className={styles.mono}>{brand.charAt(0)}</div>
          <div>
            <b>{brand}</b>
            <small>{t('appTitle')}</small>
          </div>
        </div>
        <div className={styles.actions}>
          {repos.backend === 'memory' ? <span className={styles.demo}>{t('demoMode')}</span> : null}
          <LanguageSwitch />
          {actions}
          {onSignOut ? (
            <button
              className="icon-btn"
              onClick={onSignOut}
              title={t('signOut')}
              aria-label={t('signOut')}>
              <Icon name="logout" size={18} />
            </button>
          ) : null}
        </div>
      </header>
      <div className={styles.body}>
        <nav className={styles.side} aria-label={t('sectionClinic')}>
          <div className={styles.label}>{t('sectionClinic')}</div>
          {NAV.map((n) => (
            <button
              key={n.view}
              className={styles.navItem}
              aria-current={view === n.view ? 'page' : undefined}
              onClick={() => onNavigate(n.view)}>
              <Icon name={n.icon} />
              <span>{t(n.label)}</span>
              {n.view === 'today' && pendingCount > 0 ? (
                <em className={`${styles.count} num`}>{pendingCount}</em>
              ) : null}
            </button>
          ))}
          <div className={styles.live}>
            <span className={styles.liveDot}>{t('liveTitle')}</span>
            <p>{t('liveBody')}</p>
          </div>
        </nav>
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
