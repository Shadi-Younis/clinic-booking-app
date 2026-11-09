import type { Clinic } from '@clinic/core';

/** CSS variable holding a clinic's accent colour (see styles/global.css). */
export const accentVar = (clinic: Pick<Clinic, 'accent'>): string => `var(--${clinic.accent})`;
