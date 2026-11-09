import type { Catalog } from '@clinic/core';
import { DEFAULT_CATALOG } from '@clinic/core';
import type { Repositories } from '@clinic/data';
import { createMemoryRepositories } from '@clinic/data/memory';
import type { PropsWithChildren } from 'react';
import { createContext, useContext, useState } from 'react';

import { env } from '@/config/env';

import { createFirebaseBackend } from './firebase';

interface DataContextValue {
  readonly repos: Repositories;
  readonly catalog: Catalog;
}

const DataContext = createContext<DataContextValue | null>(null);

function createRepositories(catalog: Catalog): Repositories {
  return env.backend === 'firebase'
    ? createFirebaseBackend(env, catalog)
    : createMemoryRepositories({ catalog, seed: true, latencyMs: 350 });
}

/** Creates the backend once and exposes it to every screen. */
export function RepositoriesProvider({ children }: PropsWithChildren) {
  const [value] = useState<DataContextValue>(() => ({
    catalog: DEFAULT_CATALOG,
    repos: createRepositories(DEFAULT_CATALOG),
  }));
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <RepositoriesProvider>');
  return ctx;
}
