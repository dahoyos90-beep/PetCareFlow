# Plan 006 - Despliegue integral

## Orden de despliegue

1. PostgreSQL 16 en Neon (ya aprovisionado).
2. Cloudflare Worker con Wrangler.
3. Backend Spring Boot en Render con Java 21.
4. Frontend React + Vite en Vercel.
5. Actualizar `CORS_ALLOWED_ORIGIN` en Render con el dominio real de Vercel.

## Paso 1 — PostgreSQL en Neon

- La base Neon ya está aprovisionada.
- Configurar la URL JDBC de Neon como `DATABASE_URL` en el servicio Render.

## Paso 2 — Cloudflare Worker

- `cd worker-notificaciones`.
- `npx wrangler login`.
- `npx wrangler secret put WORKER_SECRET_KEY`.
- `npx wrangler secret put RESEND_API_KEY`.
- `npx wrangler deploy`.
- Guardar `WORKER_URL` (ej. `https://petcareflow-notify.<subdominio>.workers.dev/notify`).

## Paso 3 — Backend Spring Boot en Render

- `cd backend`.
- `mvn test` → suite verde.
- `mvn clean package -DskipTests`.
- Configurar `SPRING_PROFILES_ACTIVE=prod`, `DATABASE_URL`, `WORKER_URL`, `WORKER_SECRET_KEY` y `CORS_ALLOWED_ORIGIN` en el servicio Render.
- Desplegar el servicio con Java 21 (Docker o Maven).
- Verificar `GET https://<backend>.onrender.com/api/v1/health` → `200 database: CONNECTED`.

## Paso 4 — Frontend React + Vite en Vercel

- `cd frontend`.
- `npm test -- --run` → suite verde.
- `npm run build` → build sin errores.
- `npx vercel login`.
- `npx vercel env add VITE_API_URL production` (valor: `https://<backend>.onrender.com/api/v1`).
- `npx --yes vercel@68.2.0 --prod`.
- Guardar URL pública de Vercel.

## Paso 5 — Cerrar CORS

- `cd backend`.
- Actualizar `CORS_ALLOWED_ORIGIN=https://<app>.vercel.app` en el servicio Render.
- Volver a desplegar/reiniciar el servicio Render si es necesario.

## `deploy.sh`

Scripts `deploy.sh` (Bash) y `deploy.ps1` (Windows PowerShell) en la raíz que:
- Requieren la rama `main` y un árbol de trabajo limpio.
- Corren las 3 suites (`mvn test`, `npx vitest run`, `npm test -- --run`) y el build frontend.
- Verifican autenticación de Wrangler y Vercel.
- Despliegan el Worker, publican `main` y los tags para activar el deploy automático de Render, y despliegan el frontend en Vercel.
- Recuerdan completar las verificaciones post-despliegue y CORS; no configuran secretos ni `CORS_ALLOWED_ORIGIN`.

## Checklist post-despliegue

Ver `docs/deploy.md` → Checklist post-despliegue. Los 10 puntos deben pasar.

## Riesgos y mitigaciones

- **Render free puede tener inicio en frío:** comprobar el healthcheck antes de la sustentación.
- **Cuota de Resend agotada:** verificar en el dashboard antes de la demo.
- **CORS mal configurado:** cerrar el círculo en el Paso 5.
- **Secretos mal seteados:** verificar las variables del servicio Render y `wrangler secret list` antes de la demo.