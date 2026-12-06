# 004 - Worker de notificaciones

## Objetivo

Implementar y desplegar el Cloudflare Worker en TypeScript que expone `POST /notify`, valida `x-api-key`, renderiza plantillas HTML para los 3 eventos (`INGRESO_SERVICIO`, `MASCOTA_LISTA`, `ATENCION_CANCELADA`) y envía correos vía Resend REST API, sin acoplar el backend al proveedor de correo.

## Historias

- Como backend, quiero invocar un endpoint `POST /notify` con `x-api-key` para disparar correos sin conocer el proveedor.
- Como dueño, quiero recibir un correo cuando mi mascota ingresa al servicio con las notas de ingreso.
- Como dueño, quiero recibir un correo cuando mi mascota está lista para recoger con las observaciones finales.
- Como dueño, quiero recibir un correo cuando una atención se cancela con el motivo.
- Como operador, quiero que si Resend falla, el Worker responda `502` para que el backend registre `notificacionEnviada = false`.
- Como operador, quiero que en modo sandbox todos los correos lleguen al destinatario de prueba configurado sin cambiar el correo original del dueño guardado por el backend.

## Criterios de aceptación

- [x] Sin `x-api-key` o con valor distinto a `WORKER_SECRET_KEY` → `401 Unauthorized`.
- [x] Payload JSON inválido o sin campos requeridos (`evento`, `to`, `duenoNombre`, `mascotaNombre`, `tipoServicio`, `estado`) → `400 Bad Request`.
- [x] Evento `INGRESO_SERVICIO` → `200` con `{ ok: true, providerId }` y correo con asunto y HTML de ingreso.
- [x] Evento `MASCOTA_LISTA` → `200` con `{ ok: true, providerId }` y correo con asunto y HTML de "lista para recoger".
- [x] Evento `ATENCION_CANCELADA` → `200` con `{ ok: true, providerId }` y correo con asunto y HTML de cancelación.
- [x] Evento inválido (fuera de los 3 soportados) → `400 Bad Request`.
- [x] Resend responde error o falla de red → `502 Bad Gateway` con `{ ok: false, error }`.
- [x] Todos los tests pasan con `fetch` mockeado (nunca se llama a Resend real en tests).
- [x] Worker desplegado con `npx wrangler deploy` responde en la URL pública.
- [x] El contrato `docs/contracts/notify.json` coincide exactamente con lo implementado.
- [x] Si `OVERRIDE_EMAIL_TO` está configurado, el Worker envía todos los eventos a esa dirección mediante Resend en lugar de `payload.to`.
- [x] Con `OVERRIDE_EMAIL_TO` configurado, el HTML indica de forma escapada el destinatario original (`payload.to`) al que iba dirigido el correo.
- [x] Si `OVERRIDE_EMAIL_TO` no está configurado, el Worker conserva el comportamiento actual y envía a `payload.to`.
- [x] La anulación solo cambia el destinatario de entrega en el Worker; el correo real del dueño se conserva en los datos enviados y almacenados por el backend.

## Fuera de alcance

- Reintentos automáticos de envío.
- Cola de mensajes o almacenamiento de eventos.
- Plantillas personalizables por el usuario.
- Adjuntos o imágenes en los correos.