import { useCallback, useEffect, useState, type DependencyList } from 'react';

/**
 * Runs `load` whenever `deps` change, aborting the previous request.
 * With `refreshMs`, reloads quietly in the background and keeps the current data on screen.
 */
export function useApi<T>(load: (signal: AbortSignal) => Promise<T>, deps: DependencyList, refreshMs?: number) {
  const key = JSON.stringify(deps);
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>({ key });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const run = () =>
      load(controller.signal).then(
        (data) => !controller.signal.aborted && setState({ key, data }),
        (err: Error) => {
          if (controller.signal.aborted) return;
          setState((prev) => (prev.key === key && prev.data ? prev : { key, error: err.message }));
        },
      );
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
  return { data: fresh.data, error: fresh.error, loading: !fresh.data && !fresh.error, reload };
}
