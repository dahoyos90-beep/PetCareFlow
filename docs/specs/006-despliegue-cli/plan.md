# Plan 006 - Despliegue integral por CLI

## Orden de despliegue

1. PostgreSQL 16 en Railway.
2. Cloudflare Worker con Wrangler.
3. Backend Spring Boot en Railway.
4. Frontend React + Vite en Vercel.
5. Actualizar `CORS_ALLOWED_ORIGIN` en Railway con el dominio real de Vercel.

## Paso 1 — PostgreSQL en Railway

- `railway login`.
- `railway init`.
- `railway add --database postgres`.
- Verificar `railway variables` → `DATABASE_URL`.

## Paso 2 — Cloudflare Worker

- `cd worker-notificaciones`.
- `npx wrangler login`.
- `npx wrangler secret put WORKER_SECRET_KEY`.
- `npx wrangler secret put RESEND_API_KEY`.
- `npx wrangler deploy`.
- Guardar `WORKER_URL` (ej. `https://petcareflow-notify.<subdominio>.workers.dev/notify`).

## Paso 3 — Backend Spring Boot en Railway

- `cd backend`.
- `mvn test` → suite verde.
- `mvn clean package -DskipTests`.
- `railway variables set SPRING_PROFILES_ACTIVE=prod`.
- `railway variables set WORKER_URL=<URL del Worker>`.
- `railway variables set WORKER_SECRET_KEY=<secreto>`.
- `railway variables set CORS_ALLOWED_ORIGIN=https://<app>.vercel.app` (placeholder si el frontend aún no está).
- `railway up`.
- Verificar `GET https://<backend>.up.railway.app/api/v1/health` → `200 database: CONNECTED`.

## Paso 4 — Frontend React + Vite en Vercel

- `cd frontend`.
- `npm test -- --run` → suite verde.
- `npm run build` → build sin errores.
- `npx vercel login`.
- `npx vercel env add VITE_API_URL production` (valor: `https://<backend>.up.railway.app/api/v1`).
- `npx vercel --prod`.
- Guardar URL pública de Vercel.

## Paso 5 — Cerrar CORS

- `cd backend`.
- `railway variables set CORS_ALLOWED_ORIGIN=https://<app>.vercel.app`.
- `railway up` si es necesario para reiniciar con la nueva variable.

## `deploy.sh`

Script en la raíz que:
- Verifica que `railway`, `wrangler` y `vercel` estén instalados y autenticados.
- Corre las 3 suites (`mvn test`, `npx vitest run`, `npm test -- --run`).
- Ejecuta los 4 despliegues en orden.
- Imprime al final las URLs públicas y recuerda actualizar `CORS_ALLOWED_ORIGIN`.

## Checklist post-despliegue

Ver `docs/deploy.md` → Checklist post-despliegue. Los 10 puntos deben pasar.

## Riesgos y mitigaciones

- **Railway free duerme el servicio:** mantener activo durante la sustentación con una petición al healthcheck 10 minutos antes.
- **Cuota de Resend agotada:** verificar en el dashboard antes de la demo.
- **CORS mal configurado:** cerrar el círculo en el Paso 5.
- **Secretos mal seteados:** validar con `railway variables` y `wrangler secret list` antes de la demo.