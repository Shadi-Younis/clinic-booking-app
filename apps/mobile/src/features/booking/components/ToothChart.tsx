import * as Haptics from 'expo-haptics';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { G, Rect, Text as SvgText } from 'react-native-svg';

import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius } from '@/theme';

const W = 300;
const H = 290;
const CX = 150;
const RX = 112;
const RY = 104;
/** Mirror view (as in a mirror): the patient's right is on screen right. */
const UPPER = [28, 27, 26, 25, 24, 23, 22, 21, 11, 12, 13, 14, 15, 16, 17, 18];
const LOWER = [38, 37, 36, 35, 34, 33, 32, 31, 41, 42, 43, 44, 45, 46, 47, 48];

interface ToothGeom {
  n: number;
  x: number;
  y: number;
  angle: number;
  w: number;
  h: number;
}

/** Teeth laid out along two elliptical arches (FDI numbering). Computed once. */
const GEOMETRY: ToothGeom[] = [
  ...UPPER.map((n, i) => geom(n, i, true)),
  ...LOWER.map((n, i) => geom(n, i, false)),
];

function geom(n: number, i: number, upper: boolean): ToothGeom {
  const th = Math.PI * (1 - (i + 0.5) / 16);
  const cy = upper ? 138 : 152;
  const x = CX + RX * Math.cos(th);
  const y = upper ? cy - RY * Math.sin(th) : cy + RY * Math.sin(th);
  const dx = -RX * Math.sin(th);
  const dy = (upper ? -1 : 1) * RY * Math.cos(th);
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;
  const unit = n % 10;
  const w = unit <= 2 ? 13 : unit === 3 ? 14 : unit <= 5 ? 15.5 : 19;
  const h = unit <= 3 ? 22 : unit <= 5 ? 19 : 21;
  return { n, x, y, angle, w, h };
}

export interface ToothChartProps {
  readonly selected: readonly number[];
  readonly onToggle?: (tooth: number) => void;
  readonly size?: number;
}

export const ToothChart = memo(function ToothChart({
  selected,
  onToggle,
  size = W,
}: ToothChartProps) {
  const { t } = useI18n();
  return (
    <View style={styles.box}>
      <Svg
        width={size}
        height={(size * H) / W}
        viewBox={`0 0 ${W} ${H}`}
        accessibilityLabel={t('whereExactly')}>
        <SvgText x={CX} y={H / 2 - 12} fontSize={10} fill={colors.muted} textAnchor="middle">
          {t('upperJaw')}
        </SvgText>
        <SvgText x={CX} y={H / 2 + 20} fontSize={10} fill={colors.muted} textAnchor="middle">
          {t('lowerJaw')}
        </SvgText>
        <SvgText x={W - 6} y={H / 2 + 4} fontSize={10} fill={colors.muted} textAnchor="end">
          {t('right')}
        </SvgText>
        <SvgText x={6} y={H / 2 + 4} fontSize={10} fill={colors.muted} textAnchor="start">
          {t('left')}
        </SvgText>
        {GEOMETRY.map((g) => {
          const on = selected.includes(g.n);
          return (
            <G
              key={g.n}
              transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.angle.toFixed(1)})`}
              onPress={
                onToggle
                  ? () => {
                      Haptics.selectionAsync().catch(() => undefined);
                      onToggle(g.n);
                    }
                  : undefined
              }
              accessibilityLabel={t('toothLabel', { n: g.n })}>
              <Rect
                x={-g.w / 2}
                y={-g.h / 2}
                width={g.w}
                height={g.h}
                rx={5.5}
                fill={on ? colors.danger : '#FBFBFA'}
                stroke={on ? colors.danger : '#C9D0CF'}
                strokeWidth={1.1}
              />
            </G>
          );
        })}
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 6,
  },
});
