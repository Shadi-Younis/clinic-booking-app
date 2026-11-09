import type { Catalog } from '@clinic/core';
import { DEFAULT_CATALOG } from '@clinic/core';
import type { Repositories } from '@clinic/data';
import { createMemoryRepositories } from '@clinic/data/memory';
import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';

import { env } from './env';
import type { StaffAuth } from './staffAuth';
import { demoStaffAuth } from './staffAuth';

interface DataValue {
  readonly repos: Repositories;
  readonly catalog: Catalog;
  readonly auth: StaffAuth;
}

const Ctx = createContext<DataValue | null>(null);
const catalog = DEFAULT_CATALOG;

/** Memory backend starts synchronously; the Firebase SDK is code-split and loaded only when used. */
export function DataProvider({ children }: PropsWithChildren) {
  const [value, setValue] = useState<DataValue | null>(() =>
    env.backend === 'memory'
      ? {
          catalog,
          repos: createMemoryRepositories({ catalog, seed: true, latencyMs: 250 }),
          auth: demoStaffAuth,
        }
      : null,
  );

  useEffect(() => {
    if (env.backend !== 'firebase') return;
    let alive = true;
    void import('./firebase').then(({ createFirebaseDashboard }) => {
      if (alive && env.backend === 'firebase')
        setValue({ catalog, ...createFirebaseDashboard(env, catalog) });
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!value) return null;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData(): DataValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useData must be used inside <DataProvider>');
  return v;
}
