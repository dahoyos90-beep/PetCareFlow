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

Verificación realizada el 5 de diciembre de 2026, después de publicar el commit `f8bac88`:

- Render `GET /api/v1/health`: **HTTP 200**, `status: UP`, `database: CONNECTED`.
- Vercel: **HTTP 200**, sirve `<title>PetCareFlow</title>`; el bundle apunta a `https://petcareflow.onrender.com/api/v1`.
- CORS: preflight desde `https://petcareflow-frontend.vercel.app` respondió **HTTP 200** y permitió ese origen.
- Worker: despliegue CLI exitoso; `GET /notify` responde **HTTP 405**, esperado porque el endpoint solo acepta `POST`.
- `wrangler secret list` confirma que existen los nombres `WORKER_SECRET_KEY` y `RESEND_API_KEY`; sus valores no se consultan ni se imprimen.
- Las suites locales pasaron: backend **41**, Worker **15** y frontend **31** pruebas; `mvn clean package -DskipTests` y `npm run build` también finalizaron correctamente.
- Render ejecuta el commit `f8bac88`; el healthcheck posterior respondió **HTTP 200** con `database: CONNECTED`.

### Verificación E2E en producción

- Se reutilizó el dueño QA que ya estaba registrado con el destinatario autorizado y se creó una mascota QA.
- Se completó un ciclo continuo de atención: ingreso, `LISTA_PARA_RECOGER` y `ENTREGADA`. Las notificaciones de ingreso y lista fueron aceptadas por el Worker/Resend; la entrega no generó alerta de correo pendiente.
- Se comprobó por separado la cancelación de una atención QA; el Worker/Resend aceptó la notificación de cancelación.
- La primera transición a lista falló porque el backend enviaba `notas: null` y el Worker rechaza `null` para ese campo opcional. `f8bac88` omite el campo nulo y añade una prueba de regresión; el flujo posterior pasó.
- También se verificó el fallo controlado anterior: la atención persistió con `notificacionEnviada = false` y la UI mostró la alerta amarilla.
- El usuario confirmó que todos los correos de prueba llegaron a Gmail; no se accedió al buzón.

### Checklist post-despliegue verificado

1. Rama `main` y árbol limpio antes de ejecutar los scripts.
2. No hay archivos `.env` con secretos rastreados por Git; solo están versionadas las plantillas `.env.example`.
3. Wrangler ejecutado con la versión fijada `4.170.0`.
4. Pruebas backend: 41 pasaron.
5. Empaquetado Maven: correcto.
6. Pruebas Worker: 15 pasaron.
7. Pruebas frontend: 31 pasaron.
8. Build de producción frontend: correcto.
9. Worker desplegado y ambos nombres de secretos presentes.
10. Render saludable, SPA vigente en Vercel, `VITE_API_URL` correcto y CORS permitido.

El destinatario confirmó la recepción de los correos reales de prueba; las pruebas locales mockean Resend y no envían correo.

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
