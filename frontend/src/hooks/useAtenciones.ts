import { useCallback, useEffect, useState } from 'react';
import { atencionService } from '../api/atencionService';
import type { Atencion, EstadoAtencion } from '../types/atencion';

export function useAtenciones(estado?: EstadoAtencion) {
  const [atenciones, setAtenciones] = useState<Atencion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAtenciones(await atencionService.listar(estado));
    } catch (loadError) {
      setError(loadError);
    } finally {
      setLoading(false);
    }
  }, [estado]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { atenciones, setAtenciones, loading, error, reload };
}
