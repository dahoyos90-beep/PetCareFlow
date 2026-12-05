# Plan 000 - Setup

## Backend (`backend/`)

- Crear proyecto Spring Boot 4.1.3 con Java 21.
- Dependencias: `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`, `org.postgresql:postgresql`.
- `application.yml` con perfiles `dev` y `prod`:
  - `dev`: H2 en memoria para arrancar sin BD local.
  - `prod`: `spring.datasource.url = ${DATABASE_URL}`.
  - `spring.jpa.hibernate.ddl-auto = update`.
- `HealthController` en `/api/v1/health` que consulta `DataSource` y devuelve `{ status, database, timestamp }`.
- `CorsConfig` leyendo `CORS_ALLOWED_ORIGIN` (default `http://localhost:5173`).
- `HealthControllerTest` con `@WebMvcTest` + mock de `DataSource`.

## Frontend (`frontend/`)

- Crear con `npm create vite@latest frontend -- --template react-ts`.
- `App.tsx` muestra `<h1>PetCareFlow</h1>`.
- `App.test.tsx` con Vitest + Testing Library verificando el texto `PetCareFlow`.
- `.env.example` con `VITE_API_URL=http://localhost:8080/api/v1`.
- `vite.config.ts` con plugin React y configuración de Vitest.

## Worker (`worker-notificaciones/`)

- Crear con `npm create cloudflare@latest worker-notificaciones -- --type=hello-world --ts`.
- `src/index.ts` con handler `POST /notify` que devuelve `200 { ok: true }` (sin validar aún, eso es spec 004).
- `wrangler.jsonc` con `name = "worker-notificaciones"`, `main = "src/index.ts"`, compatibility date actual del proyecto.
- `src/index.test.ts` con Vitest verificando que `POST /notify` responde 200.

## Pruebas mínimas

- Backend: `HealthControllerTest` → 200 + body con `status: UP`.
- Frontend: `App.test.tsx` → renderiza `PetCareFlow`.
- Worker: `index.test.ts` → `POST /notify` responde 200.

## Git

- `git init` en la raíz `PetCareFlow/`.
- `.gitignore` raíz con: `node_modules/`, `target/`, `dist/`, `.env`, `.env.*.local`, `.wrangler/`, `.vercel/`, `.railway/`, `*.log`, `.DS_Store`, `Thumbs.db`.
- Primer commit: `docs(spec-000): agregar AGENTS.md y documentacion base`.
- Tag `spec-000` al cerrar.

## Despliegue inicial

- PostgreSQL en Neon con `DATABASE_URL` JDBC configurada en `backend/.env` local y como variable del servicio backend.
- Worker: `npx wrangler deploy`.
- Backend: desplegar en Render con Java 21 y `DATABASE_URL`, `CORS_ALLOWED_ORIGIN` configuradas.
- Frontend: `npx vercel --prod` con `VITE_API_URL` apuntando al Backend en Render.