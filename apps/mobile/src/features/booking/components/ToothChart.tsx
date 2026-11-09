import type { ToothShape } from '@clinic/core';
import {
  GUM_PATHS,
  MOUTH_PATHS,
  TOOTH_CHART,
  TOOTH_CHART_LABELS,
  TOOTH_SHAPES,
} from '@clinic/core';
import * as Haptics from 'expo-haptics';
import { memo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { AppText } from '@/components/ui';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius } from '@/theme';

const { width: W, height: H } = TOOTH_CHART;

const Tooth = memo(function Tooth({
  shape: s,
  selected,
  onPress,
  label,
}: {
  shape: ToothShape;
  selected: boolean;
  onPress?: () => void;
  label: string;
}) {
  return (
    <G
      transform={`translate(${s.x} ${s.y}) rotate(${s.angle})`}
      onPress={onPress}
      accessibilityLabel={label}>
      <Path d={s.outline} transform="translate(0.8 1.4)" fill="rgba(110,60,60,0.18)" />
      <Path
        d={s.outline}
        fill={selected ? 'url(#toothSelected)' : 'url(#enamel)'}
        stroke={selected ? '#C2453F' : '#D9D1C5'}
        strokeWidth={0.8}
      />
      <Path
        d={s.detail}
        stroke={selected ? '#FFFFFF' : '#CDC3B4'}
        strokeOpacity={0.85}
        strokeWidth={0.9}
        strokeLinecap="round"
        fill="none"
      />
      <Ellipse
        cx={-s.width * 0.16}
        cy={-s.depth * 0.18}
        rx={s.width * 0.17}
        ry={s.depth * 0.11}
        fill="#FFFFFF"
        opacity={selected ? 0.35 : 0.85}
      />
    </G>
  );
});

export interface ToothChartProps {
  readonly selected: readonly number[];
  readonly onToggle?: (tooth: number) => void;
}

/**
 * Illustrated jaw (gums, palate, tongue, shaded teeth by type). Geometry comes
 * from @clinic/core; labels are native text so Arabic and Hebrew shape correctly.
 */
export function ToothChart({ selected, onToggle }: ToothChartProps) {
  const { t } = useI18n();
  const { width: screen } = useWindowDimensions();
  const size = Math.min(screen - 64, 360);
  const scale = size / W;
  const label = (
    key: keyof typeof TOOTH_CHART_LABELS,
    text: string,
    align: 'center' | 'left' | 'right',
  ) => {
    const p = TOOTH_CHART_LABELS[key];
    const style =
      align === 'center'
        ? { left: 0, right: 0, top: p.y * scale - 9 }
        : align === 'right'
          ? { right: 0, top: p.y * scale - 9 }
          : { left: 0, top: p.y * scale - 9 };
    return (
      <View pointerEvents="none" style={[styles.label, style]}>
        <AppText
          variant="micro"
          weight="semibold"
          color={align === 'center' ? '#B9787D' : colors.muted}
          align="center">
          {text}
        </AppText>
      </View>
    );
  };

  return (
    <View style={styles.box}>
      {/* The chart is a physical picture (patient's right on screen right): keep LTR geometry in every language. */}
      <View style={{ width: size, height: H * scale, direction: 'ltr' }}>
        <Svg width={size} height={H * scale} viewBox={`0 0 ${W} ${H}`}>
          <Defs>
            <LinearGradient id="enamel" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" />
              <Stop offset="1" stopColor="#EDE6DA" />
            </LinearGradient>
            <LinearGradient id="toothSelected" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#F08A80" />
              <Stop offset="1" stopColor="#C9403A" />
            </LinearGradient>
            <RadialGradient id="mouth" cx="50%" cy="50%" r="60%">
              <Stop offset="0" stopColor="#F9D6D8" />
              <Stop offset="1" stopColor="#F1B9BD" />
            </RadialGradient>
          </Defs>
          <Path d={MOUTH_PATHS.palate} fill="url(#mouth)" opacity={0.45} />
          <Path d={MOUTH_PATHS.tongue} fill="url(#mouth)" opacity={0.55} />
          {(['upper', 'lower'] as const).map((arch) => (
            <G key={arch}>
              <Path
                d={GUM_PATHS[arch]}
                stroke="#EDA9AE"
                strokeWidth={34}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <Path
                d={GUM_PATHS[arch]}
                stroke="#F5C4C7"
                strokeWidth={24}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </G>
          ))}
          {TOOTH_SHAPES.map((s) => (
            <Tooth
              key={s.tooth}
              shape={s}
              selected={selected.includes(s.tooth)}
              label={t('toothLabel', { n: s.tooth })}
              onPress={
                onToggle
                  ? () => {
                      Haptics.selectionAsync().catch(() => undefined);
                      onToggle(s.tooth);
                    }
                  : undefined
              }
            />
          ))}
        </Svg>
        {label('upperJaw', t('upperJaw'), 'center')}
        {label('lowerJaw', t('lowerJaw'), 'center')}
        {label('right', t('right'), 'right')}
        {label('left', t('left'), 'left')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 14,
  },
  label: { position: 'absolute', alignItems: 'center' },
});
