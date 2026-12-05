# Tasks 004 - Worker de notificaciones

- [x] T-004-1: Crear `worker-notificaciones/` con `package.json`, `wrangler.jsonc`, `tsconfig.json` y Vitest configurado.
- [x] T-004-2: Crear `src/types.ts` con `NotifyEvent`, `NotifyPayload` y `Env`.
- [x] T-004-3: Crear `src/templates.ts` con `renderIngreso`, `renderLista` y `renderCancelada`.
- [x] T-004-4: Implementar en `src/index.ts` la validación de `x-api-key` (401) y payload (400).
- [x] T-004-5: Implementar en `src/index.ts` la selección de plantilla por evento y la llamada a Resend.
- [x] T-004-6: Implementar en `src/index.ts` el manejo de error de Resend → 502.
- [x] T-004-7: Escribir `src/index.test.ts` con los 9 casos definidos en el plan, mockeando `fetch`.
- [x] T-004-8: Ejecutar `npx vitest run` → todos los tests verdes.
- [x] T-004-9: Verificar el contrato contra `docs/contracts/notify.json`.
- [x] T-004-10: Confirmar `WORKER_SECRET_KEY` y `RESEND_API_KEY` configurados en Cloudflare.
- [ ] T-004-11: `npx wrangler deploy` y verificar `POST /notify` público con `x-api-key` válida (correo real recibido). Desplegado; el POST sigue respondiendo 401 tras sincronizar `WORKER_SECRET_KEY`. Pendiente diagnosticar la autenticación y confirmar la recepción del correo.
- [x] T-004-12: Commit `feat(worker): implementar notificaciones serverless` y tag `spec-004`.