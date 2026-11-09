import type { Clinic } from '@clinic/core';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { colors, radius, tint } from '@/theme';

export const accentOf = (clinic: Pick<Clinic, 'accent'>): string => colors.clinic[clinic.accent];

/** Rounded tile with the clinic's icon on a soft tint of its accent. */
export function ClinicBadge({
  clinic,
  size = 48,
}: {
  clinic: Pick<Clinic, 'accent' | 'icon'>;
  size?: number;
}) {
  const accent = accentOf(clinic);
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: tint(accent, 0.1) }]}>
      <Icon name={clinic.icon} size={size * 0.52} color={accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
