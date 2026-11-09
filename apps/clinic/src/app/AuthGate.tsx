import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';

import { LanguageSwitch } from '@/components/LanguageSwitch';
import { useData } from '@/data/DataProvider';
import type { StaffAuthState } from '@/data/staffAuth';
import { useI18n } from '@/i18n/I18nProvider';

import { App } from './App';
import styles from './AuthGate.module.css';

/** Only signed-in staff (custom claim role = staff | admin) reach the dashboard. */
export function AuthGate() {
  const { t } = useI18n();
  const { auth, repos } = useData();
  const [state, setState] = useState<StaffAuthState>({ status: 'loading' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => auth.onChange(setState), [auth]);

  if (state.status === 'loading') return null;
  if (state.status === 'signedIn' && state.isStaff)
    return <App onSignOut={repos.backend === 'firebase' ? () => void auth.signOut() : undefined} />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(false);
    try {
      await auth.signIn(email.trim(), password);
    } catch {
      setError(true);
    }
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={submit}>
        <div className={styles.top}>
          <h1>{t('signInTitle')}</h1>
          <LanguageSwitch />
        </div>
        {state.status === 'signedIn' && !state.isStaff ? (
          <div className="alert warn">{t('notStaff')}</div>
        ) : null}
        <div className="field">
          <label htmlFor="email">{t('email')}</label>
          <input
            id="email"
            className="input"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">{t('password')}</label>
          <input
            id="password"
            className="input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error ? (
          <div className="alert bad" role="alert">
            {t('signInError')}
          </div>
        ) : null}
        <button className="btn" type="submit">
          {t('signIn')}
        </button>
      </form>
    </div>
  );
}
