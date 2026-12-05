import { useCallback, useState } from 'react';

export type AsyncActionResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: unknown };

export function useAsyncAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const run = useCallback(
    async <T,>(action: () => Promise<T>): Promise<AsyncActionResult<T>> => {
      setLoading(true);
      setError(null);
      try {
        return { ok: true, value: await action() };
      } catch (actionError) {
        setError(actionError);
        return { ok: false, error: actionError };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { loading, error, run };
}
