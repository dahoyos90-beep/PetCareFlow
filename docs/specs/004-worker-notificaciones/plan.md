# Plan 004 - Worker de notificaciones

## Estructura del proyecto

- `worker-notificaciones/`
  - `package.json` y lockfile con `wrangler`, `vitest`, `typescript` y `@cloudflare/vitest-plugin`.
  - `wrangler.jsonc` con `name = "worker-notificaciones"`, `main = "src/index.ts"` y `compatibility_date = "2026-11-29"`.
  - `tsconfig.json` con `strict: true`.
  - `src/index.ts` con el handler.
  - `src/templates.ts` con las 3 plantillas HTML.
  - `src/types.ts` con la interfaz del payload.
  - `src/index.test.ts` con los tests de Vitest.

## Tipos

- `NotifyEvent = 'INGRESO_SERVICIO' | 'MASCOTA_LISTA' | 'ATENCION_CANCELADA'`.
- `NotifyPayload`: `evento`, `to`, `duenoNombre`, `mascotaNombre`, `tipoServicio`, `estado`, `notas?`.
- `Env`: `WORKER_SECRET_KEY`, `RESEND_API_KEY`, `OVERRIDE_EMAIL_TO?`.

## Handler (`src/index.ts`)

- `export default { async fetch(request, env): Promise<Response> }`.
- Si `request.method !== 'POST'` → `405`.
- Si `request.url` no termina en `/notify` → `404`.
- Valida `x-api-key === env.WORKER_SECRET_KEY`; si no → `401`.
- Parsea JSON; si falla → `400`.
- Valida campos obligatorios del payload; si falta alguno → `400`.
- Valida `evento` en los 3 soportados; si no → `400`.
- Selecciona plantilla según `evento` y llama a Resend con `POST https://api.resend.com/emails`.
- El destinatario de Resend es `env.OVERRIDE_EMAIL_TO` cuando está configurado; si no, es `payload.to`. El payload no se modifica.
- Cuando el override está configurado, la plantilla HTML muestra `payload.to` como destinatario original, escapado para HTML. No mostrar esta nota cuando se envía al destinatario original.
- Si Resend responde 2xx, parsea un objeto JSON con `id` no vacío y lo mapea a `200 { ok: true, providerId: id }`.
- Si Resend responde 4xx/5xx o hay excepción de red → `502 { ok: false, error }`.
- Si la respuesta de Resend no contiene JSON válido o un `id` no vacío → `502`.

## Plantillas (`src/templates.ts`)

- `renderIngreso(payload): { subject, html }`.
- `renderLista(payload): { subject, html }`.
- `renderCancelada(payload): { subject, html }`.
- HTML con estilos inline, máximo 600px, sin emojis en el `subject`.

## Resend

- `POST https://api.resend.com/emails`.
- Header `Authorization: Bearer ${env.RESEND_API_KEY}`.
- Body `{ from: "PetCareFlow <onboarding@resend.dev>", to: [destinatarioEfectivo], subject, html }`.
- `wrangler.jsonc` define `vars.OVERRIDE_EMAIL_TO` con el correo aprobado para sandbox; no contiene secretos. Mantener el correo original únicamente en el payload/base de datos backend.

## Secretos

- `npx wrangler secret put WORKER_SECRET_KEY`.
- `npx wrangler secret put RESEND_API_KEY`.
- Nunca en `wrangler.jsonc`.

## Pruebas (`src/index.test.ts` con Vitest)

- `401` sin `x-api-key` y con valor inválido.
- `400` para JSON malformado, campos faltantes, correo inválido, evento no soportado y enums inválidos.
- `200` para los tres eventos; `fetch` mock verifica URL, header, body, plantilla y mapeo de `id` a `providerId`.
- Con override, Resend recibe la dirección de prueba y HTML muestra la dirección original escapada; sin override, recibe `payload.to` y no se incluye texto de override.
- El contenido HTML escapa valores del payload.
- `502` cuando Resend responde error, la conexión falla o la respuesta no se puede interpretar.
- `405` para método incorrecto y `404` para otra ruta.

La suite vigente ejecuta 16 casos en `src/index.test.ts` con `fetch` mockeado; incluye el enrutamiento del override configurado y ausente.

## Despliegue

- `npx wrangler deploy`.
- Guardar la URL pública para usarla como `WORKER_URL` en Render (spec 006).