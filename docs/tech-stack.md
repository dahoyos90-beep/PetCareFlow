# Stack tecnológico — PetCareFlow

Las versiones de esta tabla reflejan las herramientas locales y las dependencias resueltas en el workspace. Los archivos `package-lock.json` fijan las instalaciones npm; usa `npm ci` en cada módulo para reproducirlas.

## Versiones congeladas 🔒

| Herramienta | Versión | Uso |
|---|---:|---|
| Java | 21.0.11 (JDK 21) | Backend |
| Maven | 3.9.12 | Build y pruebas del backend |
| Spring Boot | 4.1.3 | API REST |
| Spring Framework | 7.0.11 | Resolución transitiva del backend |
| Hibernate ORM | 7.4.15.Final | Resolución transitiva del backend |
| PostgreSQL JDBC | 42.7.14 | Driver de producción |
| H2 | 2.4.240 | Base local `dev` |
| JUnit Jupiter | 6.0.3 | Pruebas backend |
| Mockito | 5.23.0 | Dobles de prueba backend |
| PostgreSQL | 16 | Base de datos en Neon |
| React / React DOM | 19.3.1 | Frontend |
| TypeScript | 7.0.2 (frontend); 5.9.3 (Worker) | Tipado |
| Vite | 8.4.0 | Build frontend |
| Vitest | 5.1.2 (frontend); 5.0.5 (Worker) | Pruebas TypeScript |
| Oxlint | 1.96.0 | Lint frontend |
| `@vitejs/plugin-react` | 6.3.0 | Integración React/Vite |
| `@cloudflare/vitest-plugin` | 1.10.2 | Pruebas Worker |
| Testing Library React / jest-dom | 16.3.3 / 8.0.0 | Pruebas de componentes frontend |
| jsdom | 31.0.1 | Entorno DOM de Vitest frontend |
| `@types/node` | 26.6.11 | Tipos Node en frontend y Worker |
| `@types/react` / `@types/react-dom` | 19.3.3 / 19.3.0 | Tipos React frontend |
| Node.js | 24.18.0 | Herramientas locales |
| npm | 11.8.0 | Gestor de paquetes |
| Wrangler | 4.170.0 | Desarrollo y despliegue del Worker |
| Vercel CLI | 68.2.0 | Despliegue frontend |

**Reglas:** no actualizar, sustituir ni sugerir cambiar estas versiones sin justificación escrita, modificación aprobada de esta tabla y aprobación explícita del usuario. Si una herramienta falla por versión, detenerse y preguntar.

El proyecto no declara un perfil Maven de build; el perfil de ejecución Spring se configura por separado. El contenedor backend usa `maven:3.9.9-eclipse-temurin-21` para compilar y `eclipse-temurin:21-jre` para ejecutar. La versión local documentada de Maven es 3.9.12. Los scripts llaman Vercel fijado explícitamente a 68.2.0; ejecuta Wrangler desde `worker-notificaciones/` para usar la versión del lockfile, no una instalación global.

## Backend

- Java 21, Spring Boot 4.1.3, Maven 3.9.12.
- Dependencias Spring: Web, Data JPA y Validation; `RestClient` para la comunicación HTTP con el Worker.
- Driver PostgreSQL para producción; H2 en memoria solo en el perfil local `dev`.
- Resoluciones verificadas: Spring Framework 7.0.11, Hibernate ORM 7.4.15.Final, PostgreSQL JDBC 42.7.14, H2 2.4.240, JUnit Jupiter 6.0.3 y Mockito 5.23.0.
- Pruebas: JUnit Jupiter, Mockito y MockMvc, provistos por `spring-boot-starter-test` y `spring-boot-starter-webmvc-test`.
- Configuración: `backend/src/main/resources/application.yaml`.
- Desarrollo (`dev`) predeterminado: H2 en memoria, puerto 8080, CORS `http://localhost:5173`, Worker `http://localhost:8787/notify` y clave local `dev-secret-key`.
- Producción (`prod`): requiere `DATABASE_URL`; Render aporta `PORT`. `WORKER_URL`, `WORKER_SECRET_KEY` y `CORS_ALLOWED_ORIGIN` tienen valores locales por defecto.
- Despliegue: Docker en Render con `backend/Dockerfile`; build image `maven:3.9.9-eclipse-temurin-21`, runtime `eclipse-temurin:21-jre`.

## Base de datos

- PostgreSQL 16 alojado en Neon.
- `DATABASE_URL` se inyecta como secreto/variable en el entorno de ejecución; no se documenta aquí su host ni su valor.
- `spring.jpa.hibernate.ddl-auto=update` según la configuración actual del proyecto.

## Frontend

- React/React DOM 19.3.1, TypeScript 7.0.2, Vite 8.4.0.
- Dependencias de ejecución: React y React DOM. Versiones resueltas de herramientas: Vitest 5.1.2, `@testing-library/react` 16.3.3, `@testing-library/jest-dom` 8.0.0, jsdom 31.0.1, `@vitejs/plugin-react` 6.3.0 y Oxlint 1.96.0.
- Tipos resueltos: `@types/node` 26.6.11, `@types/react` 19.3.3 y `@types/react-dom` 19.3.0.
- Scripts: `dev` (Vite), `build` (`tsc -b && vite build`), `test` (Vitest) y `lint` (Oxlint). `vite.config.ts` configura Vitest con jsdom y `src/setupTests.ts`.
- Cliente HTTP: `frontend/src/api/client.ts`; servicios por entidad en `frontend/src/api/`.
- Vistas principales en `frontend/src/pages/DashboardPage.tsx`: Recepción, Tablero operativo y Analítica y métricas; solo se renderiza la vista activa.
- Recepción: `frontend/src/components/ReceptionWizard.tsx`, wizard de dueño → mascota → servicio y resumen de tres ingresos recientes. `OwnerForm.tsx` y `PetForm.tsx` admiten callbacks de éxito para seleccionar el recurso creado.
- Tema: `frontend/src/hooks/useTheme.ts` guarda `dark`/`light` con la clave `petcareflow-theme`; Soft Slate oscuro es el valor predeterminado y Papel/Crema es la opción clara.
- Tablero: `AttentionBoard.tsx` conserva búsqueda y CSV, integra cuatro pills de estado, scroll interno independiente y drag-and-drop HTML5 limitado a las transiciones válidas; `AttentionCard.tsx` mantiene las acciones por clic.
- Analítica: `utils/analytics.ts` filtra atenciones por fecha calendario local y agrupa `Todo` por día (hasta 31 días) o mes (más de 31); totales de dueños/mascotas son globales y especies se calculan entre mascotas atendidas en el rango.
- Tooltips por dato se implementan con elementos `<title>` en SVG; las gráficas exponen nombres accesibles sin listas ni resúmenes visuales redundantes.
- Estilos: CSS Modules (`*.module.css`) y `frontend/src/index.css`.
- Iconografía SVG propia en `frontend/src/components/icons/Icon.tsx`; no está instalada `lucide-react`.
- Analítica SVG propia en `frontend/src/components/analytics/`; no se usa una biblioteca externa de gráficas.
- Despliegue: Vercel CLI 68.2.0 con `VITE_API_URL`.

## Worker de notificaciones

- Cloudflare Workers en TypeScript 5.9.3, configurado en `worker-notificaciones/wrangler.jsonc`.
- Wrangler 4.170.0; Vitest 5.0.5 y `@cloudflare/vitest-plugin` 1.10.2 para pruebas locales.
- `compatibility_date=2026-11-29`; `OVERRIDE_EMAIL_TO=dahoyos90@gmail.com` está configurado como variable de Wrangler, no como secreto.
- `@types/node` 26.6.11.
- Resend REST API para envío de correo; no se usa SMTP.
- Remitente definido por la implementación: `PetCareFlow <onboarding@resend.dev>`.
- Secretos: `WORKER_SECRET_KEY` y `RESEND_API_KEY`, configurados en Cloudflare y nunca en el archivo de Wrangler.
- En desarrollo local, Wrangler lee los secretos desde `worker-notificaciones/.dev.vars`; `.dev.vars.example` es la plantilla.

## Variables de entorno

| Variable | Entorno | Propósito |
|---|---|---|
| `DATABASE_URL` | Render/backend | Conexión JDBC a PostgreSQL de Neon |
| `SPRING_PROFILES_ACTIVE` | Render/backend | Perfil `prod` |
| `WORKER_URL` | Render/backend | URL pública del Worker terminada en `/notify` |
| `WORKER_SECRET_KEY` | Render/backend y secreto Cloudflare | Autenticación `x-api-key` entre backend y Worker |
| `RESEND_API_KEY` | Secreto Cloudflare | Autorización para Resend |
| `OVERRIDE_EMAIL_TO` | Wrangler/Worker | Destinatario sandbox; si está definido, Resend usa este valor y el HTML muestra el `payload.to` original |
| `CORS_ALLOWED_ORIGIN` | Render/backend | Origen permitido del frontend |
| `VITE_API_URL` | Build frontend/Vercel | URL base de la API, normalmente terminada en `/api/v1` |

No versionar valores reales de secretos. `OVERRIDE_EMAIL_TO` no es secreto y su valor de sandbox sí está versionado en `wrangler.jsonc`; mientras esté configurado, los correos no se envían a los dueños. Las plantillas `.env.example` no son cargadas uniformemente por cada framework: Vite usa `.env.local`, Wrangler usa `.dev.vars` localmente y Spring Boot recibe las variables en el proceso. Ver [README.md](../README.md) y el inventario de configuración para los pasos exactos.

En el workspace actual, `npm ls --depth=0` también reporta `@emnapi/runtime@1.11.3`, `@img/sharp-wasm32@0.35.5` y `tslib@2.9.1` como `extraneous` en el Worker. No están en `package.json` ni en el lockfile y no forman parte de una instalación reproducible; `npm ci` instala únicamente el árbol fijado por `package-lock.json`.

## Plataformas configuradas

- Neon: PostgreSQL 16.
- Render: backend Java 21 en Docker.
- Cloudflare: Worker TypeScript con Wrangler.
- Vercel: SPA React + Vite.

Las URLs y el resultado observado de las comprobaciones están en [deploy.md](deploy.md).
