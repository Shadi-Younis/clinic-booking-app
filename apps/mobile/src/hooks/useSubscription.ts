import type { Unsubscribe } from '@clinic/data';
import type { DependencyList } from 'react';
import { useEffect, useState } from 'react';

export interface SubscriptionState<T> {
  readonly data: T | undefined;
  readonly error: Error | undefined;
  readonly loading: boolean;
}

/** Bridges a repository `subscribe*` call to React state. */
export function useSubscription<T>(
  subscribe: (onData: (value: T) => void, onError: (e: Error) => void) => Unsubscribe,
  deps: DependencyList,
): SubscriptionState<T> {
  const [state, setState] = useState<SubscriptionState<T>>({
    data: undefined,
    error: undefined,
    loading: true,
  });

  useEffect(() => {
    setState((s) => ({ ...s, loading: true }));
    return subscribe(
      (data) => setState({ data, error: undefined, loading: false }),
      (error) => setState((s) => ({ ...s, error, loading: false })),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps are supplied by the caller
  }, deps);

  return state;
}
