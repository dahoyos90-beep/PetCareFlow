import { useCallback, useEffect, useState } from 'react';
import { mascotaService } from '../api/mascotaService';
import type { Mascota } from '../types/mascota';

export function useMascotas() {
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMascotas(await mascotaService.listar());
    } catch (loadError) {
      setError(loadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { mascotas, loading, error, reload };
}
