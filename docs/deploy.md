# Despliegue — PetCareFlow

## Servicios y URLs configuradas

| Componente | URL configurada |
|---|---|
| Frontend | <https://petcareflow-frontend.vercel.app> |
| API backend | <https://petcareflow.onrender.com> |
| Worker de notificaciones | <https://worker-notificaciones.dahoyos90.workers.dev/notify> |
| Base de datos | Neon PostgreSQL 16; host omitido intencionalmente. Configurar como `DATABASE_URL` secreta. |

Las URLs son los destinos configurados para el proyecto; no implican que cada despliegue remoto corresponda al último código local.

## Estado de verificación observado

Comprobación de endpoints públicos realizada el 5 de diciembre de 2026:

- Render `GET /api/v1/health`: respondió **HTTP 503**. El servicio no se consideró saludable en esa comprobación; volver a verificar tras revisar el despliegue y sus variables.
- Vercel: la URL respondió, pero sirvió el scaffold anterior (`<title>frontend</title>`), no la SPA PetCareFlow actual. El commit local no se ha enviado con `git push`.
- Worker `GET /notify`: respondió **HTTP 405**, esperado porque el endpoint solo acepta `POST`. La comprobación no envía un correo.

No afirmar que el backend o el frontend están actualizados en producción hasta repetir y aprobar sus verificaciones. El usuario confirmó previamente que el Worker desplegado envió un correo real de prueba; las pruebas locales actuales mockean Resend y no envían correo.

## Variables requeridas

### Backend en Render

- `SPRING_PROFILES_ACTIVE=prod`
- `DATABASE_URL`: URL JDBC de Neon con SSL; secreto, no copiar a documentación ni al repositorio.
- `WORKER_URL=https://worker-notificaciones.dahoyos90.workers.dev/notify`
- `WORKER_SECRET_KEY`: mismo secreto que se configura en Cloudflare; no exponer su valor.
- `CORS_ALLOWED_ORIGIN=https://petcareflow-frontend.vercel.app`

### Worker en Cloudflare

- Secretos `WORKER_SECRET_KEY` y `RESEND_API_KEY`.
- El remitente configurado en código es `PetCareFlow <onboarding@resend.dev>`.

### Frontend en Vercel

- `VITE_API_URL=https://petcareflow.onrender.com/api/v1`

`VITE_API_URL` se incorpora al bundle durante el build; volver a desplegar el frontend después de cambiarla.

## Orden de despliegue

1. Aprovisionar PostgreSQL en Neon y configurar `DATABASE_URL` como secreto en Render.
2. Desde `worker-notificaciones/`, autenticar Wrangler, cargar los secretos y ejecutar:

   ```powershell
   npx wrangler secret put WORKER_SECRET_KEY
   npx wrangler secret put RESEND_API_KEY
   npx wrangler deploy
   ```

3. Configurar en Render las cinco variables listadas y revisar los logs. El push de `main` activa el despliegue automático del backend si está habilitado en el servicio.
4. Verificar `GET https://petcareflow.onrender.com/api/v1/health`; esperar HTTP 200 y `database: CONNECTED`.
5. Desde `frontend/`, configurar `VITE_API_URL`, ejecutar `npm run build` y desplegar con `npx vercel --prod`.
6. Verificar que la SPA publicada muestra PetCareFlow y completa llamadas a la API sin errores CORS.

## Automatización por CLI

Los scripts `deploy.sh` y `deploy.ps1` están en la raíz y ejecutan, en orden, las pruebas backend/Worker/frontend y el build frontend; comprueban autenticación de Wrangler y Vercel; despliegan el Worker; publican `main` y los tags con `git push origin main --tags` (lo que activa Render cuando el auto-deploy está configurado); y despliegan el frontend a producción con Vercel.

Antes de ejecutarlos, configura los secretos y variables de plataforma, autentica ambas CLIs y enlaza el proyecto Vercel. El repositorio debe estar limpio y en `main`; el script se detiene si falla cualquier validación o comando. Los scripts no crean ni imprimen secretos, ni configuran `CORS_ALLOWED_ORIGIN`.

```powershell
.\deploy.ps1
```

En Bash:

```bash
./deploy.sh
```

Después, completa el checklist post-despliegue de esta guía; el éxito de los comandos CLI no sustituye la verificación del healthcheck, CORS ni los flujos funcionales.

Para validar el Worker sin emitir correos reales, ejecutar su suite `npx vitest run`, que mockea `fetch`. Las pruebas de extremo a extremo con envío real deben usar un destinatario de prueba autorizado.

## Configuración de backend

La configuración real está en `backend/src/main/resources/application.yaml` (no `application.yml`). El perfil local `dev` usa H2 en memoria; el perfil `prod` usa `DATABASE_URL`. El contenedor Render compila con Maven y Java 21 desde `backend/Dockerfile`.

La configuración real del Worker es `worker-notificaciones/wrangler.jsonc` (no `wrangler.toml`).
