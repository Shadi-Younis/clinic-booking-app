import type { ClinicIcon } from '@clinic/core';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useI18n } from '@/i18n/I18nProvider';
import { colors } from '@/theme';

export type IconName =
  | ClinicIcon
  | 'calendar'
  | 'home'
  | 'plus'
  | 'back'
  | 'forward'
  | 'check'
  | 'close'
  | 'alert'
  | 'info'
  | 'bolt'
  | 'globe';

/** Icons that point "forward/back" and must mirror in RTL. */
const DIRECTIONAL: ReadonlySet<IconName> = new Set(['back', 'forward']);

function Glyph({ name, color }: { name: IconName; color: string }) {
  const s = {
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  switch (name) {
    case 'tooth':
      return (
        <Path
          {...s}
          d="M7.2 3.2C4.9 3.2 3 5 3 7.6c0 2 .7 3.3 1.3 4.6.5 1.2.7 2.6.9 4.2.3 2.5.9 4.6 2.2 4.6 1.2 0 1.6-1.6 1.9-3.4.3-1.6.6-3 1.7-3h2c1.1 0 1.4 1.4 1.7 3 .3 1.8.7 3.4 1.9 3.4 1.3 0 1.9-2.1 2.2-4.6.2-1.6.4-3 .9-4.2.6-1.3 1.3-2.6 1.3-4.6 0-2.6-1.9-4.4-4.2-4.4-1.9 0-2.8 1-4.8 1s-2.9-1-4.8-1z"
        />
      );
    case 'scale':
      return (
        <>
          <Rect {...s} x={3.5} y={3.5} width={17} height={17} rx={5} />
          <Path {...s} d="M7.5 10.2a5.6 5.6 0 0 1 9 0M12 11l1.8-2.6" />
        </>
      );
    case 'sparkle':
      return (
        <Path
          {...s}
          d="M11 3.5l1.7 4.8 4.8 1.7-4.8 1.7L11 16.5l-1.7-4.8L4.5 10l4.8-1.7zM18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"
        />
      );
    case 'calendar':
      return (
        <>
          <Rect {...s} x={3.5} y={5} width={17} height={15.5} rx={3} />
          <Path {...s} d="M3.5 10h17M8 3v4M16 3v4" />
        </>
      );
    case 'home':
      return (
        <Path
          {...s}
          d="M4 10.5L12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z"
        />
      );
    case 'plus':
      return <Path {...s} d="M12 5v14M5 12h14" />;
    case 'back':
      return <Path {...s} d="M15 5l-7 7 7 7" />;
    case 'forward':
      return <Path {...s} d="M9 5l7 7-7 7" />;
    case 'check':
      return <Path {...s} d="M5 12.5l4.5 4.5L19 7.5" />;
    case 'close':
      return <Path {...s} d="M6 6l12 12M18 6L6 18" />;
    case 'alert':
      return <Path {...s} d="M12 4l9 15.5H3zM12 10v4M12 16.8v.2" />;
    case 'info':
      return (
        <>
          <Circle {...s} cx={12} cy={12} r={8.5} />
          <Path {...s} d="M12 11v5M12 8v.2" />
        </>
      );
    case 'bolt':
      return <Path {...s} d="M13 3L5 13.5h6L10.5 21 19 10.5h-6z" />;
    case 'globe':
      return (
        <>
          <Circle {...s} cx={12} cy={12} r={8.5} />
          <Path
            {...s}
            d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"
          />
        </>
      );
  }
}

export function Icon({
  name,
  size = 20,
  color = colors.ink,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  const { rtl } = useI18n();
  // SVG content never mirrors on its own, on native or web — flip arrows for RTL.
  const flip = rtl && DIRECTIONAL.has(name);
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={flip ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Glyph name={name} color={color} />
    </Svg>
  );
}
