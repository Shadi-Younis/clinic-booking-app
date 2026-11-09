import { GUM_PATHS, MOUTH_PATHS, TOOTH_CHART, TOOTH_SHAPES } from '@clinic/core';

/** Read-only illustrated jaw with the patient's selection highlighted (same geometry as the app). */
export function ToothChart({
  selected,
  width = 240,
}: {
  selected: readonly number[];
  width?: number;
}) {
  const { width: W, height: H } = TOOTH_CHART;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={width}
      role="img"
      aria-label={selected.join(', ')}
      style={{ display: 'block' }}>
      <defs>
        <linearGradient id="dash-enamel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EDE6DA" />
        </linearGradient>
        <linearGradient id="dash-selected" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F08A80" />
          <stop offset="1" stopColor="#C9403A" />
        </linearGradient>
        <radialGradient id="dash-mouth" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#F9D6D8" />
          <stop offset="1" stopColor="#F1B9BD" />
        </radialGradient>
      </defs>
      <path d={MOUTH_PATHS.palate} fill="url(#dash-mouth)" opacity={0.45} />
      <path d={MOUTH_PATHS.tongue} fill="url(#dash-mouth)" opacity={0.55} />
      {(['upper', 'lower'] as const).map((arch) => (
        <g key={arch} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={GUM_PATHS[arch]} stroke="#EDA9AE" strokeWidth={34} />
          <path d={GUM_PATHS[arch]} stroke="#F5C4C7" strokeWidth={24} />
        </g>
      ))}
      {TOOTH_SHAPES.map((s) => {
        const on = selected.includes(s.tooth);
        return (
          <g key={s.tooth} transform={`translate(${s.x} ${s.y}) rotate(${s.angle})`}>
            <path d={s.outline} transform="translate(0.8 1.4)" fill="rgba(110,60,60,0.18)" />
            <path
              d={s.outline}
              fill={on ? 'url(#dash-selected)' : 'url(#dash-enamel)'}
              stroke={on ? '#C2453F' : '#D9D1C5'}
              strokeWidth={0.8}
            />
            <path
              d={s.detail}
              stroke={on ? '#FFFFFF' : '#CDC3B4'}
              strokeOpacity={0.85}
              strokeWidth={0.9}
              strokeLinecap="round"
              fill="none"
            />
            <ellipse
              cx={-s.width * 0.16}
              cy={-s.depth * 0.18}
              rx={s.width * 0.17}
              ry={s.depth * 0.11}
              fill="#FFFFFF"
              opacity={on ? 0.35 : 0.85}
            />
            {on ? (
              <text
                y={-s.depth / 2 - 5}
                textAnchor="middle"
                fontSize={9}
                fontWeight={600}
                fill="#C2453F"
                transform={`rotate(${-s.angle})`}>
                {s.tooth}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
