import { useEffect, useState } from 'react';

export const VIEWS = ['today', 'visits', 'modules'] as const;
export type View = (typeof VIEWS)[number];

const read = (): View => {
  const h = window.location.hash.replace('#', '');
  return (VIEWS as readonly string[]).includes(h) ? (h as View) : 'today';
};

/** Minimal hash routing (#today, #visits, #modules) — no router dependency needed for three views. */
export function useHashRoute(): [View, (v: View) => void] {
  const [view, setView] = useState<View>(read);
  useEffect(() => {
    const onChange = () => setView(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return [view, (v) => (window.location.hash = v)];
}
