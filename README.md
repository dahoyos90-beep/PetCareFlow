# PetCareFlow

Sistema web para la operación diaria de guarderías y peluquerías veterinarias. Permite gestionar dueños, mascotas y atenciones, y notifica por correo los cambios relevantes del servicio.

## Módulos

- `backend/`: API REST Java 21 + Spring Boot 4.1.3, persistencia PostgreSQL y notificaciones mediante el Worker.
- `frontend/`: SPA React 19 + TypeScript + Vite con formularios, tablero de atenciones y herramientas operativas.
- `worker-notificaciones/`: Cloudflare Worker que valida `x-api-key` y envía correos con tres plantillas HTML mediante Resend.
- `docs/`: documentación de producto, arquitectura, despliegue, pruebas, contratos y especificaciones SDD.

El tablero incluye tres columnas operativas (`EN_ATENCION`, `LISTA_PARA_RECOGER` y `ENTREGADA`), una sección de canceladas, búsqueda en vivo, duración de atenciones, acceso rápido a WhatsApp y exportación diaria CSV. El panel de analítica presenta cinco KPI y gráficas SVG de ingresos de atenciones por día, servicios y especies. La analítica se calcula en el cliente y no cambia contratos ni endpoints del backend.

## URLs configuradas

- Frontend: <https://petcareflow-frontend.vercel.app>
- API: <https://petcareflow.onrender.com>
- Notificaciones: <https://worker-notificaciones.dahoyos90.workers.dev/notify>

El estado de las últimas comprobaciones está en [docs/deploy.md](docs/deploy.md).

## Ejecución local

Desde la raíz del repositorio, ejecutar cada módulo en su propio terminal:

```powershell
Set-Location backend
mvn spring-boot:run
```

```powershell
Set-Location frontend
npm install
npm run dev
```

```powershell
Set-Location worker-notificaciones
npm install
npx wrangler dev
```

## Pruebas y build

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

Las versiones y variables de entorno se describen en [docs/tech-stack.md](docs/tech-stack.md) y [docs/deploy.md](docs/deploy.md). Las versiones del stack están congeladas; revisar [AGENTS.md](AGENTS.md) antes de proponer cambios.
