import { BRAND_MARK } from '@clinic/core';

const T = 'translate(50 50) scale(0.78) translate(-50 -51)';

export function Logo({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={BRAND_MARK.viewBox}
      aria-hidden="true"
      style={{ flex: 'none' }}>
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={BRAND_MARK.background[0]} />
          <stop offset="1" stopColor={BRAND_MARK.background[1]} />
        </linearGradient>
        <linearGradient id="logo-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={BRAND_MARK.gold[0]} />
          <stop offset="0.5" stopColor={BRAND_MARK.gold[1]} />
          <stop offset="1" stopColor={BRAND_MARK.gold[2]} />
        </linearGradient>
      </defs>
      <rect width={100} height={100} rx={26} fill="url(#logo-bg)" />
      <path
        d={BRAND_MARK.monogram}
        transform={T}
        fill="none"
        stroke="url(#logo-gold)"
        strokeWidth={BRAND_MARK.monogramStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={BRAND_MARK.sparkle} transform={T} fill="url(#logo-gold)" />
    </svg>
  );
}
