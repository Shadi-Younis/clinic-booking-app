import type { PropsWithChildren, ReactNode } from 'react';
import { useEffect, useRef } from 'react';

import { Icon } from './Icon';
import styles from './SidePanel.module.css';

/** Accessible slide-over panel (drawer) or centred dialog. Closes on Escape and backdrop click. */
export function SidePanel({
  open,
  onClose,
  title,
  header,
  footer,
  accent,
  variant = 'drawer',
  closeLabel,
  children,
}: PropsWithChildren<{
  open: boolean;
  onClose: () => void;
  title: string;
  header?: ReactNode;
  footer?: ReactNode;
  accent?: string;
  variant?: 'drawer' | 'dialog';
  closeLabel: string;
}>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={variant === 'drawer' ? styles.drawer : styles.dialog}
        style={accent ? { ['--cc' as string]: accent } : undefined}>
        <div className={styles.head}>
          <div className={styles.headRow}>
            <h2>{title}</h2>
            <button className="icon-btn" onClick={onClose} aria-label={closeLabel}>
              <Icon name="close" />
            </button>
          </div>
          {header}
        </div>
        <div className={styles.body}>{children}</div>
        {footer ? <div className={styles.foot}>{footer}</div> : null}
      </div>
    </>
  );
}
