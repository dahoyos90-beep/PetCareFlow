# PetCareFlow

Sistema web para la operación diaria de guarderías y peluquerías veterinarias. Permite gestionar dueños, mascotas y atenciones, y notifica por correo los cambios relevantes del servicio.

## Requisitos

Instala las versiones congeladas del proyecto antes de comenzar:

- Java JDK **21.0.11** y Maven **3.9.12**.
- Node.js **24.18.0** y npm **11.8.0**.
- Git.
- Para desplegar: cuentas y autenticación de Neon, Render, Cloudflare y Vercel. Vercel CLI se ejecuta fijada en **68.2.0** por los scripts.

Las versiones y resoluciones npm se documentan en [docs/tech-stack.md](docs/tech-stack.md). No actualices las versiones congeladas sin aprobación explícita.

## Clonar e instalar

```powershell
git clone https://github.com/dahoyos90-beep/PetCareFlow.git
Set-Location PetCareFlow

Set-Location backend
mvn dependency:resolve
Set-Location ..\worker-notificaciones
npm ci
Set-Location ..\frontend
npm ci
Set-Location ..
```

`npm ci` instala las versiones del lockfile. No ejecutes `npm install` para preparar un clon reproducible.

## Configuración local

Las plantillas no contienen secretos:

| Servicio | Plantilla | Archivo/uso local |
|---|---|---|
| Backend | `backend/.env.example` | Referencia para las variables exportadas al proceso de Spring. Spring Boot no carga `.env` automáticamente. |
| Frontend | `frontend/.env.example` | Copiar a `frontend/.env.local`; Vite carga este archivo. |
| Worker | `worker-notificaciones/.env.example` | Referencia; copiar `worker-notificaciones/.dev.vars.example` a `.dev.vars` para secretos locales de Wrangler. Wrangler carga `.dev.vars` automáticamente en desarrollo. |

En PowerShell, copia las plantillas solo si aún no existen los archivos locales:

```powershell
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
if (-not (Test-Path frontend\.env.local)) { Copy-Item frontend\.env.example frontend\.env.local }
if (-not (Test-Path worker-notificaciones\.dev.vars)) { Copy-Item worker-notificaciones\.dev.vars.example worker-notificaciones\.dev.vars }
```

Edita las plantillas copiadas con valores locales. Para el backend local, exporta en el terminal donde ejecutarás Spring:

```powershell
$env:SPRING_PROFILES_ACTIVE = "dev"
$env:CORS_ALLOWED_ORIGIN = "http://localhost:5173"
$env:WORKER_URL = "http://localhost:8787/notify"
$env:WORKER_SECRET_KEY = "replace-with-a-local-secret"
```

El perfil `dev` usa H2 en memoria; `DATABASE_URL` solo es necesario con el perfil `prod`. El Worker usa `WORKER_SECRET_KEY` y `RESEND_API_KEY` desde `.dev.vars`. El valor `OVERRIDE_EMAIL_TO` está configurado en `wrangler.jsonc`; mientras exista, los correos se redirigen al destinatario sandbox y el HTML conserva el destinatario original. No retires ese override para pruebas sin una cuenta de correo autorizada.

Abre tres terminales desde la raíz:

```powershell
Set-Location backend
mvn spring-boot:run
```

```powershell
Set-Location worker-notificaciones
npx wrangler dev
```

```powershell
Set-Location frontend
npm run dev
```

La API local usa `http://localhost:8080/api/v1`; el frontend local usa `http://localhost:5173`.

## Módulos

- `backend/`: API REST Java 21 + Spring Boot 4.1.3, persistencia PostgreSQL y notificaciones mediante el Worker.
- `frontend/`: SPA React 19 + TypeScript + Vite con tres vistas operativas, recepción guiada, Kanban y analítica local.
- `worker-notificaciones/`: Cloudflare Worker que valida `x-api-key` y envía correos con tres plantillas HTML mediante Resend.
- `docs/`: documentación de producto, arquitectura, despliegue, pruebas, contratos y especificaciones SDD.

La interfaz ofrece las vistas **Recepción**, **Tablero operativo** y **Analítica y métricas**. Recepción guía el ingreso de una atención en tres pasos (dueño, mascota y servicio), permite registrar dueño/mascota en contexto y muestra los tres ingresos más recientes. El tablero Kanban mantiene cuatro columnas con scroll interno independiente, filtros tipo pill y drag-and-drop limitado a las transiciones válidas; también conserva botones de estado. Analítica ofrece rangos Hoy, Últimos 7 días y Todo, con KPI y gráficas SVG locales con tooltips. El tema oscuro Soft Slate es el predeterminado; el toggle ☀️/🌙 persiste el tema elegido en `localStorage`. Las listas de dueños/mascotas continúan ordenadas A–Z y la aplicación conserva búsqueda del tablero, alertas de duración, enlace a WhatsApp y exportación CSV sin cambiar contratos ni endpoints.

## URLs configuradas

- Frontend: <https://petcareflow-frontend.vercel.app>
- API: <https://petcareflow.onrender.com>
- Notificaciones: <https://worker-notificaciones.dahoyos90.workers.dev/notify>

El estado y la fecha de las últimas comprobaciones están en [docs/deploy.md](docs/deploy.md).

## Pruebas y build

Ejecuta cada comando desde el directorio indicado:

```powershell
Set-Location backend
mvn test
```

```powershell
Set-Location worker-notificaciones
npx vitest run
```

```powershell
Set-Location frontend
npm test -- --run
npm run build
```

Los tests del Worker mockean Resend y no envían correos. Para validar el Worker localmente, usa un `RESEND_API_KEY` de prueba y conserva el override sandbox.

## Despliegue por CLI

Los scripts requieren un árbol de Git limpio en la rama `main`, dependencias instaladas, autenticación de Wrangler y Vercel, variables y secretos de producción previamente configurados y el enlace del proyecto Vercel.

En PowerShell:

```powershell
.\deploy.ps1
```

En Bash:

```bash
./deploy.sh
```

Los scripts ejecutan las suites y el build, despliegan el Worker, publican `main` y los tags a `origin` (lo que puede activar el despliegue automático de Render) y despliegan el frontend a Vercel. La configuración actual de `OVERRIDE_EMAIL_TO` envía los correos al destinatario sandbox; revisa [docs/deploy.md](docs/deploy.md) antes de usarlo con destinatarios reales.

El despliegue manual del frontend también debe usar la versión fijada:

```powershell
Set-Location frontend
npx --yes vercel@68.2.0 --prod
```

Consulta [docs/deploy.md](docs/deploy.md) para el aprovisionamiento, variables por servicio, secretos, checklist y resultados observados. Revisa [AGENTS.md](AGENTS.md) antes de proponer cambios; la metodología del proyecto exige seguir `spec.md` → `plan.md` → `tasks.md` antes de implementar.
## Tablero operativo y despliegue actualizados

`DashboardPage.tsx` coordina `ReceptionWizard.tsx` (dueño → mascota → servicio, tres pasos), `AttentionBoard.tsx` y `AttentionCard.tsx`. La vista `Todas` presenta las atenciones de hoy, con hasta cuatro tarjetas compactas y recientes por estado; cada estado individual ofrece un calendario local con accesos `Hoy` y `Ayer`. Las tarjetas con correo pendiente permiten reintentar el envío mediante el backend (`POST /api/v1/atenciones/{id}/reintentar-notificacion`) o usar el botón `Otro correo` para enviar a un correo alterno opcional; además, cada tarjeta incluye `Ver correo` (modal con la vista previa HTML exacta según el estado) y `Ticket` (comprobante imprimible con `window.print()`). El secreto del Worker permanece en el backend. La paleta predeterminada Soft Slate usa fondo `#0F172A`, superficies `#1E293B`, borde `#334155`, texto `#F8FAFC`/`#94A3B8`, verde `#10B981`, azul `#38BDF8` y ámbar `#F59E0B`.

Para validar cambios, ejecuta `mvn test` desde `backend/`, `npx vitest run` desde `worker-notificaciones/` y `npm test -- --run` más `npm run build` desde `frontend/`. Publica desde `main` limpia con `git push origin main --tags`; despliega el Worker con `npx wrangler deploy` y el frontend con `npx --yes vercel@68.2.0 --prod`. `OVERRIDE_EMAIL_TO=dahoyos90@gmail.com` mantiene el envío en sandbox mientras esté configurado en Wrangler.
