import { BRAND_MARK } from '@clinic/core';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/** App logo: gold monogram on a deep petrol tile. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox={BRAND_MARK.viewBox}>
      <Defs>
        <LinearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={BRAND_MARK.background[0]} />
          <Stop offset="1" stopColor={BRAND_MARK.background[1]} />
        </LinearGradient>
        <LinearGradient id="logoGold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={BRAND_MARK.gold[0]} />
          <Stop offset="0.5" stopColor={BRAND_MARK.gold[1]} />
          <Stop offset="1" stopColor={BRAND_MARK.gold[2]} />
        </LinearGradient>
      </Defs>
      <Rect width={100} height={100} rx={26} fill="url(#logoBg)" />
      <Path
        d={BRAND_MARK.monogram}
        transform="translate(50 50) scale(0.78) translate(-50 -51)"
        fill="none"
        stroke="url(#logoGold)"
        strokeWidth={BRAND_MARK.monogramStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d={BRAND_MARK.sparkle}
        transform="translate(50 50) scale(0.78) translate(-50 -51)"
        fill="url(#logoGold)"
      />
    </Svg>
  );
}
