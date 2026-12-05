import { useCallback, useEffect, useState } from 'react';
import { duenoService } from '../api/duenoService';
import type { Dueno } from '../types/dueno';

export function useDuenos() {
  const [duenos, setDuenos] = useState<Dueno[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setDuenos(await duenoService.listar());
    } catch (loadError) {
      setError(loadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { duenos, loading, error, reload };
}
