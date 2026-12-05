# Tasks 006 - Despliegue integral por CLI

- [x] T-006-1: Aprovisionar PostgreSQL 16 en Neon y configurar `DATABASE_URL` JDBC local.
- [ ] T-006-2: `npx wrangler login`, configurar `WORKER_SECRET_KEY` y `RESEND_API_KEY`, ejecutar `npx wrangler deploy` y guardar `WORKER_URL`.
- [ ] T-006-3: Ejecutar `mvn test` y `mvn clean package -DskipTests` en `backend/`.
- [ ] T-006-4: Configurar en Render `SPRING_PROFILES_ACTIVE`, `DATABASE_URL`, `WORKER_URL`, `WORKER_SECRET_KEY` y `CORS_ALLOWED_ORIGIN` (placeholder).
- [ ] T-006-5: Desplegar el backend Java 21 en Render y verificar `GET /api/v1/health` en la URL pública.
- [ ] T-006-6: Ejecutar `npm test -- --run` y `npm run build` en `frontend/`.
- [ ] T-006-7: `npx vercel login`, `npx vercel env add VITE_API_URL production`, `npx vercel --prod` y guardar URL pública.
- [ ] T-006-8: Actualizar `CORS_ALLOWED_ORIGIN` en Render con la URL real de Vercel y reiniciar backend.
- [ ] T-006-9: Crear `deploy.sh` en la raíz con los pasos anteriores y verificar que sea ejecutable.
- [ ] T-006-10: Ejecutar el checklist post-despliegue de `docs/deploy.md` completo (los 10 puntos).
- [ ] T-006-11: Verificar flujo E2E en producción: dueño → mascota → atención → correo #1 → `LISTA_PARA_RECOGER` → correo #2 → `ENTREGADA` sin correo → cancelación con correo.
- [ ] T-006-12: Simular fallo del Worker y verificar que la atención persiste con `notificacionEnviada = false` y alerta amarilla.
- [ ] T-006-13: Commit `deploy: desplegar PetCareFlow en Render, Cloudflare y Vercel`.
- [ ] T-006-14: Crear tags `spec-006` y `v1.0-entrega-7dic`.
- [ ] T-006-15: Ensayar la demo completa una vez antes del lunes 7 de diciembre.