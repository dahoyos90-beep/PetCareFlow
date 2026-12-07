import { afterEach, describe, expect, it, vi } from 'vitest';
import { atencionService } from './atencionService';

const fetchMock = vi.fn<typeof fetch>();

describe('atencionService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    fetchMock.mockReset();
  });

  it('usa POST, GET filtrado y PATCH con las rutas del contrato', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.test/api/v1/');
    fetchMock.mockImplementation(
      () =>
        Promise.resolve(
          new Response(JSON.stringify({ id: 100 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
          }),
        ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await atencionService.crear({
      mascotaId: 12,
      tipoServicio: 'BANO_Y_CORTE',
      notasServicio: 'Collar rojo',
    });
    await atencionService.listar('EN_ATENCION');
    await atencionService.cambiarEstado(100, {
      estado: 'LISTA_PARA_RECOGER',
      notasServicio: 'Servicio terminado',
    });
    await atencionService.reintentarNotificacion(100);
    await atencionService.reintentarNotificacion(100, 'alterno@ejemplo.com');

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.example.test/api/v1/atenciones',
    );
    expect(fetchMock.mock.calls[0][1]?.method).toBe('POST');
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      mascotaId: 12,
      tipoServicio: 'BANO_Y_CORTE',
      notasServicio: 'Collar rojo',
    });

    expect(fetchMock.mock.calls[1][0]).toBe(
      'https://api.example.test/api/v1/atenciones?estado=EN_ATENCION',
    );
    expect(fetchMock.mock.calls[1][1]?.method).toBeUndefined();

    expect(fetchMock.mock.calls[2][0]).toBe(
      'https://api.example.test/api/v1/atenciones/100/estado',
    );
    expect(fetchMock.mock.calls[2][1]?.method).toBe('PATCH');
    expect(JSON.parse(String(fetchMock.mock.calls[2][1]?.body))).toEqual({
      estado: 'LISTA_PARA_RECOGER',
      notasServicio: 'Servicio terminado',
    });

    expect(fetchMock.mock.calls[3][0]).toBe(
      'https://api.example.test/api/v1/atenciones/100/reintentar-notificacion',
    );
    expect(fetchMock.mock.calls[3][1]?.method).toBe('POST');
    expect(fetchMock.mock.calls[3][1]?.body).toBeUndefined();

    expect(fetchMock.mock.calls[4][0]).toBe(
      'https://api.example.test/api/v1/atenciones/100/reintentar-notificacion',
    );
    expect(fetchMock.mock.calls[4][1]?.method).toBe('POST');
    expect(JSON.parse(String(fetchMock.mock.calls[4][1]?.body))).toEqual({
      email: 'alterno@ejemplo.com',
    });
  });
});
