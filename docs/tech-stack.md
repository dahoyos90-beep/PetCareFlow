# Stack tecnológico — PetCareFlow

Las versiones de esta tabla reflejan las herramientas y resoluciones verificadas en el workspace. Los manifiestos y lockfiles son la fuente de verdad para dependencias npm.

## Versiones congeladas 🔒

| Herramienta | Versión | Uso |
|---|---:|---|
| Java | 21.0.11 (JDK 21) | Backend |
| Maven | 3.9.12 | Build y pruebas del backend |
| Spring Boot | 4.1.3 | API REST |
| PostgreSQL | 16 | Base de datos en Neon |
| React / React DOM | 19.3.1 | Frontend |
| TypeScript | 7.0.2 (frontend); 5.9.3 (Worker) | Tipado |
| Vite | 8.4.0 | Build frontend |
| Vitest | 5.1.2 (frontend); 5.0.5 (Worker) | Pruebas TypeScript |
| Node.js | 24.18.0 | Herramientas locales |
| npm | 11.8.0 | Gestor de paquetes |
| Wrangler | 4.170.0 | Desarrollo y despliegue del Worker |
| Vercel CLI | 68.2.0 | Despliegue frontend |

**Reglas:** no actualizar, sustituir ni sugerir cambiar estas versiones sin justificación escrita, modificación aprobada de esta tabla y aprobación explícita del usuario. Si una herramienta falla por versión, detenerse y preguntar.

## Backend

- Java 21, Spring Boot 4.1.3, Maven 3.9.12.
- Dependencias Spring: Web, Data JPA y Validation; `RestClient` para la comunicación HTTP con el Worker.
- Driver PostgreSQL para producción; H2 en memoria solo en el perfil local `dev`.
- Pruebas: JUnit 5, Mockito y MockMvc.
- Configuración: `backend/src/main/resources/application.yaml`.
- Despliegue: Docker en Render usando `backend/Dockerfile`.

## Base de datos

- PostgreSQL 16 alojado en Neon.
- `DATABASE_URL` se inyecta como secreto/variable en el entorno de ejecución; no se documenta aquí su host ni su valor.
- `spring.jpa.hibernate.ddl-auto=update` según la configuración actual del proyecto.

## Frontend

- React/React DOM 19.3.1, TypeScript 7.0.2, Vite 8.4.0.
- Dependencias de ejecución: React y React DOM. Pruebas y build se gestionan con Vitest 5.1.2, Testing Library, jsdom y el plugin React de Vite.
- Cliente HTTP: `frontend/src/api/client.ts`; servicios por entidad en `frontend/src/api/`.
- Estilos: CSS Modules (`*.module.css`) y `frontend/src/index.css`.
- Iconografía SVG propia en `frontend/src/components/icons/Icon.tsx`; no está instalada `lucide-react`.
- Analítica SVG propia en `frontend/src/components/analytics/`; no se usa una biblioteca externa de gráficas.
- Despliegue: Vercel CLI 68.2.0 con `VITE_API_URL`.

## Worker de notificaciones

- Cloudflare Workers en TypeScript 5.9.3, configurado en `worker-notificaciones/wrangler.jsonc`.
- Wrangler 4.170.0; Vitest 5.0.5 y `@cloudflare/vitest-plugin` para pruebas locales.
- Resend REST API para envío de correo; no se usa SMTP.
- Remitente definido por la implementación: `PetCareFlow <onboarding@resend.dev>`.
- Secretos: `WORKER_SECRET_KEY` y `RESEND_API_KEY`, configurados en Cloudflare y nunca en el archivo de Wrangler.

## Variables de entorno

| Variable | Entorno | Propósito |
|---|---|---|
| `DATABASE_URL` | Render/backend | Conexión JDBC a PostgreSQL de Neon |
| `SPRING_PROFILES_ACTIVE` | Render/backend | Perfil `prod` |
| `WORKER_URL` | Render/backend | URL pública del Worker terminada en `/notify` |
| `WORKER_SECRET_KEY` | Render/backend y secreto Cloudflare | Autenticación `x-api-key` entre backend y Worker |
| `RESEND_API_KEY` | Secreto Cloudflare | Autorización para Resend |
| `CORS_ALLOWED_ORIGIN` | Render/backend | Origen permitido del frontend |
| `VITE_API_URL` | Build frontend/Vercel | URL base de la API, normalmente terminada en `/api/v1` |

No versionar valores reales de estas variables. Los secretos se configuran en los entornos locales ignorados por Git o en los paneles de cada proveedor.

## Plataformas configuradas

- Neon: PostgreSQL 16.
- Render: backend Java 21 en Docker.
- Cloudflare: Worker TypeScript con Wrangler.
- Vercel: SPA React + Vite.

Las URLs y el resultado observado de las comprobaciones están en [deploy.md](deploy.md).
