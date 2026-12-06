# Despliegue — PetCareFlow

## Servicios y URLs configuradas

| Componente | URL configurada |
|---|---|
| Frontend | <https://petcareflow-frontend.vercel.app> |
| API backend | <https://petcareflow.onrender.com> |
| Worker de notificaciones | <https://worker-notificaciones.dahoyos90.workers.dev/notify> |
| Base de datos | Neon PostgreSQL 16; host omitido intencionalmente. Configurar como `DATABASE_URL` secreta. |

Las URLs identifican los destinos configurados, no garantizan por sí solas que todos los recursos estén disponibles.

## Estado remoto observado

Comprobado el **6 de diciembre de 2026, 01:30 UTC**:

- Render `GET /api/v1/health`: **HTTP 200**, `status: UP` y `database: CONNECTED`.
- Vercel: la página respondió y contiene `<title>PetCareFlow</title>`.
- CORS: preflight del origen `https://petcareflow-frontend.vercel.app` a la API respondió **HTTP 200** y permitió ese origen.
- Worker: la última versión desplegada para el sandbox fue `95b646bd-62df-4ced-a27a-f6dfc6a2ffc8`. `GET /notify` responde **HTTP 405**, esperado porque el handler solo acepta `POST`.
- La suite local no envía correos reales: las llamadas a Resend se mockean en las pruebas.

Estas comprobaciones remotas son una observación puntual y no sustituyen las pruebas locales ni el checklist posterior a un despliegue. Esta auditoría documental no desplegó servicios.

## Enrutamiento sandbox de correo

`worker-notificaciones/wrangler.jsonc` define `OVERRIDE_EMAIL_TO=dahoyos90@gmail.com`. Mientras esa variable esté presente, el Worker envía cada correo de Resend a esa dirección, muestra en el HTML el `payload.to` original y no modifica el correo real guardado por el backend. Este ajuste es intencional para pruebas sandbox.

**Antes de enviar correos a dueños reales, elimina o cambia `OVERRIDE_EMAIL_TO` en la configuración de Wrangler y vuelve a desplegar el Worker.** En el entorno local, Wrangler acepta secretos desde `worker-notificaciones/.dev.vars`; las variables no secretas, incluida la configuración del override, proceden de `wrangler.jsonc`.

## Requisitos y configuración

Usa las versiones indicadas en [tech-stack.md](tech-stack.md): Java 21.0.11, Maven 3.9.12, Node.js 24.18.0, npm 11.8.0, Wrangler 4.170.0 y Vercel CLI 68.2.0. Los lockfiles npm están versionados; prepara un clon con `npm ci` dentro de `worker-notificaciones/` y `frontend/`.

Las plantillas versionadas no contienen secretos:

| Servicio | Variables | Plantilla/archivo activo |
|---|---|---|
| Backend | `SPRING_PROFILES_ACTIVE`, `DATABASE_URL`, `WORKER_URL`, `WORKER_SECRET_KEY`, `CORS_ALLOWED_ORIGIN` | `backend/.env.example` es referencia. Spring Boot no carga `.env`; exporta las variables al proceso. El perfil local `dev` usa H2; producción requiere `prod` y `DATABASE_URL`. |
| Worker | `WORKER_SECRET_KEY`, `RESEND_API_KEY`, `OVERRIDE_EMAIL_TO` | Los dos primeros son secretos. Cloudflare usa `npx wrangler secret put ...`; en local Wrangler lee `.dev.vars`, preparado desde `.dev.vars.example`. `OVERRIDE_EMAIL_TO` se configura en `wrangler.jsonc`. |
| Frontend | `VITE_API_URL` | Copia `frontend/.env.example` a `frontend/.env.local`; Vite carga este archivo. |

Los valores de `.env.example` son plantillas, no secretos productivos. No versionar `backend/.env`, `frontend/.env.local`, `worker-notificaciones/.dev.vars` ni valores de Neon, Resend o Cloudflare.

### Backend en Render

- `SPRING_PROFILES_ACTIVE=prod`
- `DATABASE_URL`: URL JDBC de Neon con SSL, por ejemplo `jdbc:postgresql://<host>/<database>?sslmode=require`. No incluir aquí un host o una credencial real.
- `WORKER_URL=https://worker-notificaciones.dahoyos90.workers.dev/notify`
- `WORKER_SECRET_KEY`: mismo valor secreto que `WORKER_SECRET_KEY` en Cloudflare.
- `CORS_ALLOWED_ORIGIN=https://petcareflow-frontend.vercel.app`

Render construye la imagen definida por `backend/Dockerfile`; `PORT` lo aporta la plataforma y el entrypoint lo usa para el puerto HTTP.

### Worker en Cloudflare

Desde `worker-notificaciones/`, configura los secretos sin imprimir sus valores:

```powershell
npx wrangler secret put WORKER_SECRET_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler deploy
```

El remitente es `PetCareFlow <onboarding@resend.dev>`. La variable `OVERRIDE_EMAIL_TO` no es secreta; su valor vigente está en `wrangler.jsonc`. El Worker usa `https://api.resend.com/emails`.

### Frontend en Vercel

- `VITE_API_URL=https://petcareflow.onrender.com/api/v1`

`VITE_API_URL` se incorpora durante el build; vuelve a desplegar el frontend después de cambiarla. El repositorio no incluye credenciales de Vercel.

## Orden de despliegue manual

1. Aprovisionar PostgreSQL 16 en Neon y configurar `DATABASE_URL` en Render.
2. Desde `worker-notificaciones/`, configurar los dos secretos de Cloudflare y ejecutar `npx wrangler deploy`.
3. Configurar las variables del backend en Render. Un push a `main` activa su despliegue automático si esa opción está habilitada.
4. Verificar `GET https://petcareflow.onrender.com/api/v1/health`; esperar HTTP 200 y `database: CONNECTED`.
5. Configurar `VITE_API_URL` en Vercel y desplegar el frontend desde `frontend/`:

   ```powershell
   npx --yes vercel@68.2.0 --prod
   ```

6. Verificar la SPA, las llamadas a la API y CORS desde el origen Vercel.
7. Probar el Worker únicamente con un destinatario autorizado y confirmar que el override sandbox continúa activo si la prueba debe evitar correos a dueños.

## Despliegue automatizado por CLI

Los scripts `deploy.ps1` y `deploy.sh` del repositorio ejecutan las pruebas backend, Worker y frontend, y el build frontend; verifican autenticación de Wrangler y Vercel; despliegan el Worker; ejecutan `git push origin main --tags` (puede activar el despliegue automático de Render); y despliegan el frontend usando Vercel CLI **68.2.0**.

Antes de ejecutar:

1. Instala dependencias con `mvn dependency:resolve` en `backend/` y `npm ci` en `worker-notificaciones/` y `frontend/`.
2. Configura los secretos/variables de producción y autentica Wrangler y Vercel; enlaza el proyecto Vercel.
3. Confirma la rama `main` y un árbol limpio: los scripts se detienen si hay cambios o archivos sin seguimiento.
4. Revisa el estado de `OVERRIDE_EMAIL_TO`. El valor actual mantiene el envío en sandbox.

PowerShell:

```powershell
.\deploy.ps1
```

Bash:

```bash
./deploy.sh
```

Los scripts no aprovisionan bases de datos, no configuran secretos ni `CORS_ALLOWED_ORIGIN`, y no validan por sí mismos el healthcheck de Render ni el funcionamiento visual. Después de ejecutarlos, verifica manualmente las URLs y el checklist de esta guía.
