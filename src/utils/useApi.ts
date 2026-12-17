import { useCallback, useEffect, useState, type DependencyList } from 'react';
import { readCache, writeCache } from './cache';

/**
 * Runs `load` whenever `deps` change, aborting the previous request.
 * `deps` must start with a name unique to the request, as they also form the cache key.
 * Cached data is shown immediately and replaced when the new response arrives.
 * With `refreshMs`, reloads in the background, never while a request is still pending.
 */
export function useApi<T>(load: (signal: AbortSignal) => Promise<T>, deps: DependencyList, refreshMs?: number) {
  const key = JSON.stringify(deps);
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>({ key });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    const run = () => {
      // A slow server must not be sent a second copy of a request it has not answered.
      if (pending) return;
      pending = true;
      load(controller.signal)
        .then(
          (data) => {
            if (controller.signal.aborted) return;
            writeCache(key, data);
            setState({ key, data });
          },
          (err: Error) => {
            if (controller.signal.aborted) return;
            const data = readCache<T>(key);
            setState(data ? { key, data } : { key, error: err.message });
          },
        )
        .finally(() => {
          pending = false;
        });
    };
    run();
    const timer = refreshMs ? window.setInterval(run, refreshMs) : undefined;
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
    // `load` is rebuilt on every render; `key` captures the inputs that matter.
  }, [key, attempt, refreshMs]);

  const reload = useCallback(() => {
    setState({ key });
    setAttempt((n) => n + 1);
  }, [key]);

  // Data from a previous set of inputs is never shown as current.
  const fresh = state.key === key ? state : { data: undefined, error: undefined };
  const data = fresh.data ?? readCache<T>(key);
  const error = data ? undefined : fresh.error;
  return { data, error, loading: !data && !error, reload };
}
