# Tasks 004 - Worker de notificaciones

- [x] T-004-1: Crear `worker-notificaciones/` con `package.json`, `wrangler.jsonc`, `tsconfig.json` y Vitest configurado.
- [x] T-004-2: Crear `src/types.ts` con `NotifyEvent`, `NotifyPayload` y `Env`.
- [x] T-004-3: Crear `src/templates.ts` con `renderIngreso`, `renderLista` y `renderCancelada`.
- [x] T-004-4: Implementar en `src/index.ts` la validación de `x-api-key` (401) y payload (400).
- [x] T-004-5: Implementar en `src/index.ts` la selección de plantilla por evento y la llamada a Resend.
- [x] T-004-6: Implementar en `src/index.ts` el manejo de error de Resend → 502.
- [x] T-004-7: Escribir `src/index.test.ts` con los casos de aceptación y validación del plan, mockeando `fetch`.
- [x] T-004-8: Ejecutar `npx vitest run` → todos los tests verdes.
- [x] T-004-9: Verificar el contrato contra `docs/contracts/notify.json`.
- [x] T-004-10: Confirmar `WORKER_SECRET_KEY` y `RESEND_API_KEY` configurados en Cloudflare.
- [x] T-004-11: `npx wrangler deploy` y verificar `POST /notify` público con `x-api-key` válida (correo real recibido). Desplegado y correo real recibido confirmado por el usuario.
- [x] T-004-12: Crear el commit `feat(worker): implementar notificaciones serverless` y el tag `spec-004`; el tag se actualizó posteriormente al commit de confirmación del correo de prueba.
- [x] T-004-13: Agregar `OVERRIDE_EMAIL_TO` a `Env` y `wrangler.jsonc`; redirigir a Resend sin modificar `payload.to` y mostrar el destinatario original escapado en el HTML.
- [x] T-004-14: Agregar pruebas Vitest para el override configurado y ausente, incluyendo destinatario final y cuerpo HTML.
- [x] T-004-15: Documentar el comportamiento sandbox en la Spec 004 y `AGENTS.md`; ejecutar `npx vitest run`.
- [x] T-004-16: Desplegar el Worker con `npx wrangler deploy`.
- [x] T-004-17: Convertir el Worker a archivos versionados en `PetCareFlow`, hacer commit y publicar `origin main`.