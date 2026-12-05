# Despliegue — PetCareFlow

## Infraestructura y orden

- Base de datos PostgreSQL 16 gratuita en Neon (ya aprovisionada).
- Orden: PostgreSQL → Cloudflare Worker → Backend en Render → Frontend en Vercel.
- Mantener secretos fuera del repositorio. La URL de Neon debe guardarse como `DATABASE_URL` en el entorno de despliegue.
- Para despliegues desde el repositorio, completar los cambios requeridos y hacer push a la rama conectada al servicio.

## 1. Neon PostgreSQL

La base de datos ya está creada. `backend/.env` contiene la URL local en formato JDBC; no publicar ni copiar su valor a archivos versionados. Configurar el mismo valor como variable `DATABASE_URL` del servicio Render, con SSL requerido.

Para verificar localmente la conexión, ejecutar el backend con `SPRING_PROFILES_ACTIVE=prod` y `DATABASE_URL` cargada desde `backend/.env`, y consultar `GET http://localhost:8080/api/v1/health`. La respuesta debe incluir `database: CONNECTED`.

## 2. Cloudflare Worker

Desde `worker-notificaciones/`:

```bash
npx wrangler login
npx wrangler secret put WORKER_SECRET_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler deploy
```

URL pública desplegada: `https://worker-notificaciones.dahoyos90.workers.dev/notify`. Usar esta dirección como `WORKER_URL` del Backend.

## 3. Backend en Render

Configurar el servicio Render con la raíz `backend/` y el runtime Docker usando `Dockerfile` como ruta relativa a esa raíz; el Dockerfile compila el proyecto con Maven y Java 21 y ejecuta el `.jar` en el puerto de `PORT` (8080 como valor local predeterminado). Desplegar desde la rama conectada. Configurar estas variables en el servicio:

- `SPRING_PROFILES_ACTIVE=prod`
- `DATABASE_URL` (URL JDBC de Neon con SSL)
- `WORKER_URL` (URL pública del Worker terminada en `/notify`)
- `WORKER_SECRET_KEY`
- `CORS_ALLOWED_ORIGIN` (origen público de Vercel)

URL pública desplegada: `https://petcareflow.onrender.com`. Verificar `GET https://petcareflow.onrender.com/api/v1/health` → HTTP 200 y `database: CONNECTED`.

## 4. Frontend en Vercel

Desde `frontend/`:

```bash
npx vercel login
npx vercel env add VITE_API_URL production
npx vercel --prod
```

URL pública desplegada: `https://petcareflow-frontend.vercel.app`. Configurar `VITE_API_URL=https://petcareflow.onrender.com/api/v1`. Verificar que la URL pública muestra `PetCareFlow`.