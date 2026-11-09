import type { PropsWithChildren } from 'react';
import { createContext, useCallback, useContext, useState } from 'react';

import { Icon } from './Icon';
import styles from './Toasts.module.css';

interface Toast {
  id: number;
  text: string;
  icon: 'bolt' | 'check' | 'info';
}

const Ctx = createContext<(text: string, icon?: Toast['icon']) => void>(() => undefined);

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const show = useCallback((text: string, icon: Toast['icon'] = 'check') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className={styles.stack} aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={styles.toast}>
            <span className={styles.icon}>
              <Icon name={t.icon} size={16} />
            </span>
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
