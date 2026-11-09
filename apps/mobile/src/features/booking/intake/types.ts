import type { IntakeKind, IntakeOfKind } from '@clinic/core';
import type { ComponentType } from 'react';

export interface IntakeFormProps<K extends IntakeKind> {
  readonly value: IntakeOfKind<K>;
  readonly onChange: (next: IntakeOfKind<K>) => void;
}

/** One form component per intake kind. */
export type IntakeRegistry = {
  readonly [K in IntakeKind]: ComponentType<IntakeFormProps<K>> | null;
};
