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

Comprobado el **6 de diciembre de 2026**, después de publicar el commit `cb0e32b`:

- Vercel: deployment de producción **READY**, ID `dpl_6WuUjX5ZPqPKNshQrEkaoaVfn6Nk`, alias `https://petcareflow-frontend.vercel.app`. La SPA respondió **HTTP 200**, conserva el título `PetCareFlow` y el bundle contiene las vistas Recepción, Tablero operativo y Analítica y métricas.
- Render `GET /api/v1/health`: **HTTP 200**, `status: UP` y `database: CONNECTED` (conexión de Neon verificada desde el backend).
- La primera carga del frontend mostró timeout de 10 s en las listas; después, la vista Recepción cargó y los GET directos de dueños, mascotas y atenciones respondieron **HTTP 200** en aproximadamente 4.7–4.9 s. Revalidar la primera carga si vuelve a ocurrir.
- CORS: preflight del origen `https://petcareflow-frontend.vercel.app` a la API respondió **HTTP 200** y permitió ese origen.
- Worker: `wrangler deployments status` confirmó activa al 100 % la versión `95b646bd-62df-4ced-a27a-f6dfc6a2ffc8`. `GET /notify` responde **HTTP 405**, esperado porque el handler solo acepta `POST`; están configurados los nombres de secretos `RESEND_API_KEY` y `WORKER_SECRET_KEY`. La configuración mantiene `OVERRIDE_EMAIL_TO` para sandbox y el handler usa Resend. No se envió ningún correo durante esta verificación ni se modificó/desplegó el Worker, porque este cambio solo afectó al frontend.
- Suites locales para esta entrega: backend **43 tests**, Worker **16 tests** y frontend **44 tests en 19 archivos**, todos aprobados; build frontend aprobado.

Estas comprobaciones remotas son una observación puntual y no sustituyen las pruebas locales ni el checklist posterior a un despliegue.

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

Después de cada cambio de código, sigue la regla permanente de [`.github/copilot-instructions.md`](../.github/copilot-instructions.md): ejecuta las suites, actualiza la documentación SDD, crea el commit de forma explícita y luego ejecuta el despliegue. Los scripts `deploy.ps1` y `deploy.sh` exigen un commit existente, la rama `main` y un árbol limpio; ejecutan las suites backend, Worker y frontend y el build frontend, verifican autenticación, publican `main` y tags para activar el despliegue de Render, despliegan el Worker y Vercel, y finalmente validan los tres servicios.

El orden completo automatizado es: pruebas/build → `git push origin main --tags` (Render/Neon) → Worker → Vercel → verificaciones en línea. El despliegue de Render inicia el perfil `prod`, que aplica `ddl-auto: update` al esquema Neon; el check de Render requiere HTTP 200 y `database: CONNECTED`. El Worker se comprueba mediante `GET /notify` con respuesta HTTP 405 esperada; Vercel debe responder HTTP 200. La comprobación HTTP del Worker no envía correo ni verifica la entrega por Resend. Las pruebas de email requieren una acción manual autorizada y el sandbox activo.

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

Los scripts no crean commits, no aprovisionan bases de datos, no configuran secretos ni `CORS_ALLOWED_ORIGIN`, y no envían correos de prueba. Después de ejecutarlos, completa manualmente el checklist post-despliegue de esta guía.

## Entradas, salidas y reejecución segura

Registra únicamente nombres de variables, URLs públicas, commit/tag y estado por proveedor. No captures ni pegues valores de credenciales, `DATABASE_URL`, tokens de acceso o secretos en logs, issues, documentos o consola compartida.

| Proveedor | Entradas configuradas (nombres, no valores) | Salida que se registra |
|---|---|---|
| Neon | `DATABASE_URL` (solo panel del backend) | Base/destino asignado y estado de conexión visto desde healthcheck; no copiar host ni credenciales al repositorio. |
| Cloudflare Worker | `WORKER_SECRET_KEY`, `RESEND_API_KEY`; `OVERRIDE_EMAIL_TO` no secreto | URL pública `/notify`, commit/despliegue activo y estado sandbox. |
| Render | `SPRING_PROFILES_ACTIVE`, `DATABASE_URL`, `WORKER_URL`, `WORKER_SECRET_KEY`, `CORS_ALLOWED_ORIGIN` | URL del servicio, commit desplegado y `GET /api/v1/health` (`200`, `database: CONNECTED`). |
| Vercel | `VITE_API_URL` de producción | URL del deployment/alias y página cargada con `<title>PetCareFlow</title>`. |

Si una URL o configuración cambia, actualiza primero el proveedor que la posee y repite desde la primera dependencia indicada:

| Cambio | Acciones dependientes que se repiten |
|---|---|
| URL o credenciales de Neon | Actualizar `DATABASE_URL` en Render, desplegar/reiniciar backend y verificar healthcheck con `database: CONNECTED`. No modificar datos ni restaurar backups como parte de esta actualización. |
| URL del Worker o clave compartida | Actualizar `WORKER_URL`/`WORKER_SECRET_KEY` en Render; comprobar que `WORKER_SECRET_KEY` existe en Cloudflare sin mostrar su valor; desplegar el backend y verificar salud. Usar solo una prueba de correo autorizada y conservar el override sandbox. |
| Remitente, plantilla, `OVERRIDE_EMAIL_TO` o código del Worker | Ejecutar `npx vitest run`, desplegar con `npx wrangler deploy`, confirmar URL/versión y que `GET /notify` devuelve `405` (solo acepta POST). Antes de producción real, revisar expresamente el override. |
| URL/alias de Vercel | Actualizar `CORS_ALLOWED_ORIGIN` en Render; redeplegar/reiniciar backend y validar healthcheck y preflight CORS desde el origen nuevo. |
| `VITE_API_URL` | Actualizar la variable de build en Vercel y volver a ejecutar el build/despliegue frontend. Luego validar llamadas API, CORS y carga de la SPA. |

No ejecutar un paso dependiente con una URL antigua. Después de cualquier cambio, registra el commit y las comprobaciones sin almacenar valores secretos.

## Rollback manual por proveedor

Los scripts CLI no automatizan rollback. Antes de revertir, identifica y registra el último commit/deployment saludable por servicio. Usa el historial de despliegues del proveedor para volver a la versión anterior; no elimines recursos ni modifiques secretos como atajo.

- **Vercel:** desde el proyecto, selecciona el último deployment saludable y promuévelo/restáuralo como producción. Verifica alias, página y `VITE_API_URL`; confirma que el backend permite el origen del frontend.
- **Render:** desde el servicio, vuelve al último deployment saludable o despliega el commit conocido. Verifica `GET /api/v1/health` (`200`, `database: CONNECTED`), `WORKER_URL`, CORS y variables requeridas sin revelar sus valores.
- **Cloudflare Workers:** desde el Worker, selecciona/activa la última versión saludable del historial de deployments. Verifica URL y versión, disponibilidad del handler (GET `/notify` → `405`) y presencia de los nombres de secretos mediante `npx wrangler secret list` sin copiar valores.
- **Neon:** no forma parte del rollback automático de aplicaciones. Restaurar o cambiar una rama/base puede afectar datos y requiere respaldo, análisis de impacto y aprobación explícita del responsable; después se debe actualizar `DATABASE_URL` en Render y validar healthcheck.

Después de un rollback, comprueba: frontend y alias de producción; CORS desde el origen actual de Vercel; Render con base conectada; Worker activo y aún en sandbox; y el flujo funcional usando exclusivamente un correo de prueba autorizado. `GET /notify` con `405` comprueba la ruta/método, no el envío; cualquier POST de prueba debe cumplir autenticación y no dirigirse a un dueño real.

## Checklist post-despliegue

- [ ] Rama, commit y tags esperados; suites/build aprobados y árbol de trabajo limpio.
- [ ] Ningún `.env`, `.dev.vars`, token o secreto real queda rastreado o en logs.
- [ ] Neon está disponible y Render conecta usando la variable `DATABASE_URL` configurada.
- [ ] Healthcheck Render devuelve HTTP 200 y `database: CONNECTED`.
- [ ] `CORS_ALLOWED_ORIGIN` coincide exactamente con el alias Vercel vigente; preflight permite ese origen.
- [ ] La SPA carga y muestra `PetCareFlow`; Vercel usa el `VITE_API_URL` esperado.
- [ ] El frontend alcanza los endpoints existentes y conserva los contratos JSON.
- [ ] El Worker responde en su URL; GET `/notify` devuelve 405 como se espera.
- [ ] Los nombres de secretos Cloudflare/Render están configurados sin imprimir sus valores y `OVERRIDE_EMAIL_TO` mantiene el sandbox requerido.
- [ ] Cualquier prueba de correo es aprobada y usa el destinatario sandbox; no se envían correos a dueños reales durante la verificación.
