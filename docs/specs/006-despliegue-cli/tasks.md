# Tasks 006 - Despliegue integral por CLI

- [x] T-006-1: Aprovisionar PostgreSQL 16 en Neon y configurar `DATABASE_URL` JDBC local.
- [x] T-006-2: Verificar los nombres de `WORKER_SECRET_KEY` y `RESEND_API_KEY`, ejecutar `npx wrangler deploy` y confirmar la URL pública del Worker.
- [x] T-006-3: Ejecutar `mvn test` y `mvn clean package -DskipTests` en `backend/`.
- [x] T-006-4: Configurar en Render `SPRING_PROFILES_ACTIVE`, `DATABASE_URL`, `WORKER_URL`, `WORKER_SECRET_KEY` y `CORS_ALLOWED_ORIGIN` (placeholder).
- [x] T-006-5: Desplegar el backend Java 21 en Render y verificar `GET /api/v1/health` (HTTP 200, `database: CONNECTED`).
- [x] T-006-6: Ejecutar `npm test -- --run` y `npm run build` en `frontend/`.
- [x] T-006-7: Desplegar con Vercel CLI y verificar que `VITE_API_URL` apunta al backend en Render.
- [x] T-006-8: Verificar que CORS permite el origen real de Vercel.
- [x] T-006-9: Crear y ejecutar `deploy.sh` y `deploy.ps1` en la raíz; verificar modo ejecutable del script Bash.
- [x] T-006-10: Ejecutar los 10 puntos del checklist post-despliegue de `docs/deploy.md`.
- [x] T-006-11: Verificar flujo E2E en producción: dueño → mascota → atención → correo #1 → `LISTA_PARA_RECOGER` → correo #2 → `ENTREGADA` sin correo → cancelación con correo.
- [x] T-006-12: Simular fallo del Worker y verificar que la atención persiste con `notificacionEnviada = false` y alerta amarilla.
- [x] T-006-13: Commit `deploy: desplegar PetCareFlow en Render, Cloudflare y Vercel`.
- [x] T-006-14: Crear tags `spec-006` y `v1.0-entrega-7dic`.
- [x] T-006-15: Ensayar la demo completa una vez antes del lunes 7 de diciembre.
- [x] T-006-16: Sincronizar README, AGENTS.md, documentación principal, contratos y plantillas de entorno con la configuración vigente; documentar el inventario de configuración.
- [x] T-006-17: Verificar las siete tareas SDD, las suites/build locales, el estado de Git y que no haya archivos de entorno con secretos rastreados.