import { ApiError } from '../types/api-error';

export const API_TIMEOUT_MS = 120_000;

interface ApiErrorBody {
  message?: unknown;
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return typeof value === 'object' && value !== null && 'message' in value;
}

function getErrorMessage(body: unknown, status: number): string {
  if (isApiErrorBody(body) && typeof body.message === 'string') {
    return body.message;
  }
  return `La solicitud falló (HTTP ${status}).`;
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const baseUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');
  if (!baseUrl) {
    throw new ApiError(0, 'VITE_API_URL no está configurada.', path);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    const responseText = await response.text();
    let responseBody: unknown;

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText);
      } catch {
        throw new ApiError(
          response.status,
          response.ok
            ? 'El servidor devolvió una respuesta JSON inválida.'
            : `La solicitud falló (HTTP ${response.status}).`,
          path,
        );
      }
    }

    if (!response.ok) {
      throw new ApiError(
        response.status,
        getErrorMessage(responseBody, response.status),
        path,
      );
    }

    if (responseBody === undefined) {
      throw new ApiError(
        response.status,
        'El servidor devolvió una respuesta vacía.',
        path,
      );
    }

    return responseBody as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (controller.signal.aborted) {
      throw new ApiError(
        0,
        'La solicitud excedió el tiempo máximo de 120 segundos.',
        path,
      );
    }
    if (error instanceof TypeError) {
      throw new ApiError(0, 'No fue posible conectar con el servidor.', path);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
