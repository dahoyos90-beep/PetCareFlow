import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_TIMEOUT_MS, request } from './client';
import { ApiError } from '../types/api-error';

const fetchMock = vi.fn<typeof fetch>();

describe('request', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    fetchMock.mockReset();
  });

  it('aplica la URL base, JSON y AbortController de 10 segundos', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.test/api/v1/');
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(request<{ id: number }>('/duenos')).resolves.toEqual({ id: 1 });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.example.test/api/v1/duenos');
    expect(new Headers(options?.headers).get('Content-Type')).toBe(
      'application/json',
    );
    expect(options?.signal).toBeInstanceOf(AbortSignal);
  });

  it('convierte respuestas no-2xx en ApiError con estado, mensaje y ruta', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.test');
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 409,
          message: 'Ya existe un dueño con ese correo.',
        }),
        { status: 409, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(request('/api/v1/duenos')).rejects.toMatchObject<ApiError>({
      name: 'ApiError',
      status: 409,
      message: 'Ya existe un dueño con ese correo.',
      path: '/api/v1/duenos',
    });
  });

  it('aborta y comunica el timeout después de 10 segundos', async () => {
    vi.useFakeTimers();
    vi.stubEnv('VITE_API_URL', 'https://api.example.test');
    fetchMock.mockImplementation(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener(
            'abort',
            () => reject(new DOMException('Aborted', 'AbortError')),
            { once: true },
          );
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const pending = request('/api/v1/duenos');
    const rejection = expect(pending).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      path: '/api/v1/duenos',
    });
    await vi.advanceTimersByTimeAsync(API_TIMEOUT_MS);

    await rejection;
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
