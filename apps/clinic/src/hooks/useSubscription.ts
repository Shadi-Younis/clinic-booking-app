import type { Unsubscribe } from '@clinic/data';
import type { DependencyList } from 'react';
import { useEffect, useState } from 'react';

export interface SubscriptionState<T> {
  readonly data: T | undefined;
  readonly error: Error | undefined;
}

export function useSubscription<T>(
  subscribe: (onData: (v: T) => void, onError: (e: Error) => void) => Unsubscribe,
  deps: DependencyList,
): SubscriptionState<T> {
  const [state, setState] = useState<SubscriptionState<T>>({ data: undefined, error: undefined });
  useEffect(
    () =>
      subscribe(
        (data) => setState({ data, error: undefined }),
        (error) => setState((s) => ({ ...s, error })),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps supplied by caller
    deps,
  );
  return state;
}
