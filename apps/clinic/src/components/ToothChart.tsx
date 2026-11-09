import { TOOTH_CHART, TOOTH_SHAPES } from '@clinic/core';

/** Read-only tooth chart with the patient's selection highlighted. */
export function ToothChart({
  selected,
  width = 220,
}: {
  selected: readonly number[];
  width?: number;
}) {
  const { width: W, height: H } = TOOTH_CHART;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={width} role="img" aria-label={selected.join(', ')}>
      {TOOTH_SHAPES.map((s) => {
        const on = selected.includes(s.tooth);
        return (
          <g key={s.tooth} transform={`translate(${s.x} ${s.y}) rotate(${s.angle})`}>
            <rect
              x={-s.width / 2}
              y={-s.height / 2}
              width={s.width}
              height={s.height}
              rx={5.5}
              fill={on ? 'var(--bad)' : '#fbfbfa'}
              stroke={on ? 'var(--bad)' : '#c9d0cf'}
              strokeWidth={1.1}
            />
          </g>
        );
      })}
    </svg>
  );
}
