import { afterEach, describe, expect, it, vi } from 'vitest';
import { mascotaService } from './mascotaService';

const fetchMock = vi.fn<typeof fetch>();

describe('mascotaService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    fetchMock.mockReset();
  });

  it('resuelve la ruta relativa al prefijo API de VITE_API_URL', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.test/api/v1/');
    fetchMock.mockResolvedValue(
      new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await mascotaService.listar();

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.example.test/api/v1/mascotas',
    );
  });
});
