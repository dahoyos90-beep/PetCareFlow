# Instrucciones permanentes de cierre y despliegue

Después de cualquier cambio de código, no cierres la tarea hasta completar estos pasos:

1. Ejecuta las suites de las tres capas desde sus directorios: `mvn test` en `backend/`, `npx vitest run` en `worker-notificaciones/` y `npm test -- --run` en `frontend/`. Para cambios frontend, ejecuta también `npm run build`.
2. Actualiza la documentación SDD directamente relacionada en `docs/specs/` (`spec.md`, `plan.md` y `tasks.md`) y sincroniza la documentación general que corresponda.
3. Revisa los cambios y crea un commit explícito. Los scripts de despliegue nunca crean commits automáticamente.
4. Desde `main` y con el árbol de trabajo limpio, ejecuta `git push origin main --tags`. El push activa el despliegue automático de Render cuando el servicio está configurado para ello; el perfil `prod` aplica `ddl-auto: update` al iniciar y el healthcheck valida que Neon esté conectado.
5. Despliega el Worker con `npx wrangler deploy`.
6. Despliega el frontend con `npx --yes vercel@68.2.0 --prod`. Mantén las versiones congeladas documentadas en `docs/tech-stack.md`.
7. Verifica los servicios: Render `/api/v1/health` debe devolver HTTP 200 y `database: CONNECTED`; `GET /notify` del Worker debe responder HTTP 405 (el handler solo admite POST); Vercel debe responder HTTP 200. No envíes correos de prueba automáticamente: cualquier prueba de correo debe ser autorizada y permanecer en sandbox.

`deploy.ps1` y `deploy.sh` automatizan las pruebas y el build, el push, ambos despliegues y los healthchecks en ese orden. Requieren que el commit ya exista, la rama sea `main`, el árbol esté limpio y las sesiones de Wrangler y Vercel estén autenticadas. No configuran secretos, no crean commits y no sustituyen una prueba de entrega de correo a través de Resend.
