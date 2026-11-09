import type { ClinicIcon } from '@clinic/core';
import type { CSSProperties } from 'react';

export type IconName =
  | ClinicIcon
  | 'grid'
  | 'list'
  | 'sliders'
  | 'plus'
  | 'back'
  | 'forward'
  | 'check'
  | 'close'
  | 'alert'
  | 'info'
  | 'search'
  | 'bolt'
  | 'reset'
  | 'logout';

const PATHS: Record<IconName, string> = {
  tooth:
    'M7.2 3.2C4.9 3.2 3 5 3 7.6c0 2 .7 3.3 1.3 4.6.5 1.2.7 2.6.9 4.2.3 2.5.9 4.6 2.2 4.6 1.2 0 1.6-1.6 1.9-3.4.3-1.6.6-3 1.7-3h2c1.1 0 1.4 1.4 1.7 3 .3 1.8.7 3.4 1.9 3.4 1.3 0 1.9-2.1 2.2-4.6.2-1.6.4-3 .9-4.2.6-1.3 1.3-2.6 1.3-4.6 0-2.6-1.9-4.4-4.2-4.4-1.9 0-2.8 1-4.8 1s-2.9-1-4.8-1z',
  scale:
    'M8.5 3.5h7a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-7a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5zM7.5 10.2a5.6 5.6 0 0 1 9 0M12 11l1.8-2.6',
  sparkle:
    'M11 3.5l1.7 4.8 4.8 1.7-4.8 1.7L11 16.5l-1.7-4.8L4.5 10l4.8-1.7zM18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
  grid: 'M6 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM15 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM6 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2zM15 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z',
  list: 'M9 6.5h11M9 12h11M9 17.5h11M4.8 6.5h.01M4.8 12h.01M4.8 17.5h.01',
  sliders:
    'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 5l-7 7 7 7',
  forward: 'M9 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  alert: 'M12 4l9 15.5H3zM12 10v4M12 16.8v.2',
  info: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 11v5M12 8v.2',
  search: 'M11 4.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM20 20l-4.3-4.3',
  bolt: 'M13 3L5 13.5h6L10.5 21 19 10.5h-6z',
  reset: 'M4 12a8 8 0 1 0 2.4-5.7M4 4.5v4h4',
  logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10',
};

const DIRECTIONAL = new Set<IconName>(['back', 'forward', 'logout']);

export function Icon({
  name,
  size = 20,
  style,
}: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={DIRECTIONAL.has(name) ? 'flip' : undefined}
      style={{ flex: 'none', ...style }}>
      <path d={PATHS[name]} />
    </svg>
  );
}
