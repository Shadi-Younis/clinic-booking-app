import { TOOTH_CHART, TOOTH_SHAPES } from '@clinic/core';
import * as Haptics from 'expo-haptics';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { G, Rect, Text as SvgText } from 'react-native-svg';

import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius } from '@/theme';

const { width: W, height: H, centerX: CX } = TOOTH_CHART;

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
        {TOOTH_SHAPES.map((g) => {
          const on = selected.includes(g.tooth);
          return (
            <G
              key={g.tooth}
              transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.angle.toFixed(1)})`}
              onPress={
                onToggle
                  ? () => {
                      Haptics.selectionAsync().catch(() => undefined);
                      onToggle(g.tooth);
                    }
                  : undefined
              }
              accessibilityLabel={t('toothLabel', { n: g.tooth })}>
              <Rect
                x={-g.width / 2}
                y={-g.height / 2}
                width={g.width}
                height={g.height}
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
