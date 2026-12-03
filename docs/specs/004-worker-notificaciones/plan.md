# Plan 004 - Worker de notificaciones

## Estructura del proyecto

- `worker-notificaciones/`
  - `package.json` con dependencias: `wrangler`, `vitest`, `typescript`, `@cloudflare/workers-types`.
  - `wrangler.toml` con `name = "petcareflow-notify"`, `main = "src/index.ts"`, `compatibility_date = "2025-01-01"`.
  - `tsconfig.json` con `strict: true`.
  - `src/index.ts` con el handler.
  - `src/templates.ts` con las 3 plantillas HTML.
  - `src/types.ts` con la interfaz del payload.
  - `src/index.test.ts` con los tests de Vitest.

## Tipos

- `NotifyEvent = 'INGRESO_SERVICIO' | 'MASCOTA_LISTA' | 'ATENCION_CANCELADA'`.
- `NotifyPayload`: `evento`, `to`, `duenoNombre`, `mascotaNombre`, `tipoServicio`, `estado`, `notas?`.
- `Env`: `WORKER_SECRET_KEY`, `RESEND_API_KEY`.

## Handler (`src/index.ts`)

- `export default { async fetch(request, env): Promise<Response> }`.
- Si `request.method !== 'POST'` → `405`.
- Si `request.url` no termina en `/notify` → `404`.
- Valida `x-api-key === env.WORKER_SECRET_KEY`; si no → `401`.
- Parsea JSON; si falla → `400`.
- Valida campos obligatorios del payload; si falta alguno → `400`.
- Valida `evento` en los 3 soportados; si no → `400`.
- Selecciona plantilla según `evento` y llama a Resend con `POST https://api.resend.com/emails`.
- Si Resend responde 2xx → `200 { ok: true, providerId }`.
- Si Resend responde 4xx/5xx o hay excepción de red → `502 { ok: false, error }`.

## Plantillas (`src/templates.ts`)

- `renderIngreso(payload): { subject, html }`.
- `renderLista(payload): { subject, html }`.
- `renderCancelada(payload): { subject, html }`.
- HTML con estilos inline, máximo 600px, sin emojis en el `subject`.

## Resend

- `POST https://api.resend.com/emails`.
- Header `Authorization: Bearer ${env.RESEND_API_KEY}`.
- Body `{ from: "PetCareFlow <onboarding@resend.dev>", to: [payload.to], subject, html }`.

## Secretos

- `npx wrangler secret put WORKER_SECRET_KEY`.
- `npx wrangler secret put RESEND_API_KEY`.
- Nunca en `wrangler.toml`.

## Pruebas (`src/index.test.ts` con Vitest)

- `401` sin `x-api-key`.
- `401` con `x-api-key` inválida.
- `400` con payload incompleto.
- `400` con `evento` inválido.
- `200` para `INGRESO_SERVICIO` (fetch mock verifica URL, header y body).
- `200` para `MASCOTA_LISTA`.
- `200` para `ATENCION_CANCELADA`.
- `502` cuando Resend responde `500`.
- `502` cuando `fetch` lanza excepción de red.

## Despliegue

- `npx wrangler deploy`.
- Guardar la URL pública para usarla como `WORKER_URL` en Railway (spec 006).