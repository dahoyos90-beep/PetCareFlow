# Tasks 004 - Worker de notificaciones

- [ ] T-004-1: Crear `worker-notificaciones/` con `package.json`, `wrangler.toml`, `tsconfig.json` y Vitest configurado.
- [ ] T-004-2: Crear `src/types.ts` con `NotifyEvent`, `NotifyPayload` y `Env`.
- [ ] T-004-3: Crear `src/templates.ts` con `renderIngreso`, `renderLista` y `renderCancelada`.
- [ ] T-004-4: Implementar en `src/index.ts` la validación de `x-api-key` (401) y payload (400).
- [ ] T-004-5: Implementar en `src/index.ts` la selección de plantilla por evento y la llamada a Resend.
- [ ] T-004-6: Implementar en `src/index.ts` el manejo de error de Resend → 502.
- [ ] T-004-7: Escribir `src/index.test.ts` con los 9 casos definidos en el plan, mockeando `fetch`.
- [ ] T-004-8: Ejecutar `npx vitest run` → todos los tests verdes.
- [ ] T-004-9: Verificar el contrato contra `docs/contracts/notify.json`.
- [ ] T-004-10: `npx wrangler login`, `npx wrangler secret put WORKER_SECRET_KEY`, `npx wrangler secret put RESEND_API_KEY`.
- [ ] T-004-11: `npx wrangler deploy` y verificar `POST /notify` público con `x-api-key` válida (correo real recibido).
- [ ] T-004-12: Commit `feat(worker): implementar notificaciones serverless` y tag `spec-004`.