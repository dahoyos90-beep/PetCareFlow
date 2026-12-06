# Configuration & Externalized Settings Inventory

PetCareFlow keeps configuration in Spring YAML, npm manifests/lockfiles, Vite and Wrangler configuration, environment templates, and deployment scripts. Production secrets are provisioned in the hosting platforms; the repository contains placeholders only.

## Configuration Sources

| Source | Type | Path/Location | Notes |
|---|---|---|---|
| Spring application configuration | YAML | `backend/src/main/resources/application.yaml` | Common properties and the `dev`/`prod` runtime profiles. |
| Maven build | XML | `backend/pom.xml` | Spring Boot parent 4.1.3, Java 21, dependencies and Spring Boot Maven plugin; no Maven build profiles are declared. |
| Backend container | Dockerfile | `backend/Dockerfile` | Maven 3.9.9 + Temurin 21 build image; Temurin 21 JRE runtime image; uses platform `PORT`. |
| Backend environment template | dotenv-style reference | `backend/.env.example` | Not loaded automatically by Spring Boot. Real `.env` is local/ignored. |
| Frontend package config | JSON + lockfile | `frontend/package.json`, `frontend/package-lock.json` | Scripts and exact npm dependency resolutions; use `npm ci`. |
| Frontend build/test config | TypeScript | `frontend/vite.config.ts`, `frontend/tsconfig*.json` | Vite build and Vitest jsdom environment/setup. |
| Frontend environment template | dotenv | `frontend/.env.example` | Copy to `.env.local`; Vite loads `.env.local`. |
| Worker package config | JSON + lockfile | `worker-notificaciones/package.json`, `worker-notificaciones/package-lock.json` | Scripts and exact npm dependency resolutions; use `npm ci`. |
| Worker runtime config | JSONC | `worker-notificaciones/wrangler.jsonc` | Entry point, compatibility date, observability and non-secret `OVERRIDE_EMAIL_TO`. |
| Worker test/type config | TypeScript | `worker-notificaciones/vitest.config.mts`, `worker-notificaciones/tsconfig.json` | Vitest/Cloudflare Workers test environment and TypeScript checks. |
| Worker local secrets template | dotenv-style | `worker-notificaciones/.dev.vars.example` | Copy to ignored `.dev.vars`; Wrangler loads `.dev.vars` for local development. |
| Worker environment reference | dotenv-style | `worker-notificaciones/.env.example` | Documents Worker keys and sandbox recipient; Wrangler does not use this file as its local secrets source. |
| Deployment automation | PowerShell and Bash | `deploy.ps1`, `deploy.sh` | Test/build, authenticate, deploy Worker, push `main` and tags, deploy frontend. Vercel CLI is pinned to 68.2.0. |
| Shared ignore rules | Git ignore | `.gitignore` and module `.gitignore` files | Excludes local environment files, node_modules, build output and tool caches; example templates are versioned. |
| Runtime provider configuration | External platform settings | Neon, Render, Cloudflare, Resend, Vercel dashboards | Database URL, secrets, CORS origin and Vite build variable are provisioned outside Git. No external configuration server or secret vault is configured. |

## Build Profiles

| Profile | Activation | Purpose | Key Dependencies/Plugins |
|---|---|---|---|
| Maven default | `mvn` command; no named Maven profiles | Compile, test and package the backend | Spring Boot parent 4.1.3; Spring Boot Maven plugin; no profile-specific dependencies |
| Frontend `dev` | `npm run dev` | Vite development server; Vite development mode | Vite 8.4.0, React plugin 6.3.0 |
| Frontend `build` | `npm run build` | Type-check and create production bundle | `tsc -b`, Vite 8.4.0 |
| Frontend `test` | `npm test -- --run` | Run frontend tests once | Vitest 5.1.2, Testing Library, jsdom 31.0.1 |
| Frontend `lint` | `npm run lint` | Lint frontend sources | Oxlint 1.96.0 |
| Worker `dev` | `npx wrangler dev` or `npm run dev` | Run Worker locally with Wrangler | Wrangler 4.170.0 |
| Worker `build` | `npm run build` | Validate Worker bundle without deployment | `wrangler deploy --dry-run` |
| Worker `test` | `npx vitest run` | Run Worker tests in the Workers runtime | Vitest 5.0.5, `@cloudflare/vitest-plugin` 1.10.2 |
| Worker `deploy` | `npx wrangler deploy` | Publish Worker from its module directory | Wrangler 4.170.0 |

## Runtime Profiles

| Profile | Activation Method | Config Files | Key Overrides |
|---|---|---|---|
| Spring `dev` | `spring.profiles.active=dev` in `application.yaml`; default | `application.yaml` | H2 in-memory database; local CORS, Worker URL and local Worker key defaults |
| Spring `prod` | Set `SPRING_PROFILES_ACTIVE=prod` in Render | `application.yaml` | `DATABASE_URL` required; PostgreSQL; SQL logging disabled |
| Vite development | `npm run dev` | Vite config plus `.env`, `.env.local` when present | `VITE_API_URL`; the example points to local API |
| Vite production build | `npm run build` / Vercel build | Vite config plus `.env.production*` when present | `VITE_API_URL` is embedded into the client bundle at build time |
| Wrangler local | `npx wrangler dev` from `worker-notificaciones/` | `wrangler.jsonc` and `.dev.vars` | Local secrets from `.dev.vars`; non-secret `OVERRIDE_EMAIL_TO` from Wrangler config |
| Wrangler deployment | `npx wrangler deploy` from `worker-notificaciones/` | `wrangler.jsonc` and Cloudflare secret store | Configured `OVERRIDE_EMAIL_TO`; `WORKER_SECRET_KEY` and `RESEND_API_KEY` provisioned as secrets |

No separate named Wrangler environments (`env.<name>`) are declared.

## Properties Inventory

### Backend

| Property Key | Default | Profiles | Source |
|---|---|---|---|
| `spring.application.name` | `petcareflow-backend` | all | `application.yaml` |
| `spring.profiles.active` | `dev` | startup default | `application.yaml`; override with `SPRING_PROFILES_ACTIVE` |
| `server.port` | `8080` | all | `application.yaml`; container entrypoint overrides with `${PORT:-8080}` |
| `app.cors.allowed-origin` | `http://localhost:5173` | all | `${CORS_ALLOWED_ORIGIN:...}` |
| `app.worker.url` | `http://localhost:8787/notify` | all | `${WORKER_URL:...}` |
| `app.worker.secret-key` | `dev-secret-key` | all | `${WORKER_SECRET_KEY:...}`; secret in production |
| `spring.datasource.url` | `jdbc:h2:mem:petcareflow` | `dev` | `application.yaml` |
| `spring.datasource.driver-class-name` | `org.h2.Driver` | `dev` | `application.yaml` |
| `spring.datasource.username` / `spring.datasource.password` | `sa` / empty | `dev` | `application.yaml`; local-only |
| `spring.jpa.database-platform` | `org.hibernate.dialect.H2Dialect` | `dev` | `application.yaml` |
| `spring.jpa.hibernate.ddl-auto` | `update` | `dev`, `prod` | `application.yaml` |
| `spring.jpa.show-sql` | `true` | `dev`; `false` in `prod` | `application.yaml` |
| `spring.h2.console.enabled` | `true` | `dev` | `application.yaml` |
| `spring.datasource.url` | required `${DATABASE_URL}` | `prod` | Render environment; JDBC PostgreSQL URL |
| `spring.datasource.driver-class-name` | `org.postgresql.Driver` | `prod` | `application.yaml` |
| `spring.jpa.database-platform` | `org.hibernate.dialect.PostgreSQLDialect` | `prod` | `application.yaml` |

### Frontend

| Property Key | Default | Profiles | Source |
|---|---|---|---|
| `VITE_API_URL` | No application-code fallback; example is `http://localhost:8080/api/v1` | local/production build | `import.meta.env.VITE_API_URL`; `.env.local` locally, Vercel build environment in production |

### Worker

| Property Key | Default | Profiles | Source |
|---|---|---|---|
| `WORKER_SECRET_KEY` | None; required | local/deployed | Local `.dev.vars`; Cloudflare secret store in deployment |
| `RESEND_API_KEY` | None; required for Resend sends | local/deployed | Local `.dev.vars`; Cloudflare secret store in deployment |
| `OVERRIDE_EMAIL_TO` | `dahoyos90@gmail.com` in current config | local/deployed | `wrangler.jsonc`; when set it is Resend's effective recipient, while HTML shows original `payload.to` |
| `compatibility_date` | `2026-11-29` | all | `wrangler.jsonc` |

## Startup Parameters & Resource Requirements

| Service | JVM/Runtime Options | Memory | Instance Count |
|---|---|---|---|
| Backend local | Spring Boot; port 8080; no heap flags configured | Not specified in repository | Not specified |
| Backend container | `java -Dserver.port=${PORT:-8080} -jar /app/app.jar`; no heap flags | Not specified in repository/Render configuration reviewed | Not specified |
| Frontend | Vite dev/build; no Node heap flags configured | Not specified | Vercel-managed |
| Worker | Cloudflare Workers runtime; Wrangler compatibility date `2026-11-29` | Cloudflare-managed; no allocation configured in repository | Cloudflare-managed |

## Startup Dependency Chain

1. **Local development:** backend `dev` uses in-memory H2; no database service must start first.
2. **Local UI:** frontend Vite can start independently, but application requests require the backend at `http://localhost:8080`.
3. **Local notifications:** Wrangler dev can start independently; a notification request uses the Worker and then Resend. The backend and Worker must use the same local `WORKER_SECRET_KEY`.
4. **Production data path:** Neon PostgreSQL must be reachable by the Render backend. The backend health endpoint reports database connectivity.
5. **Production UI path:** the Vercel frontend requires the Render API to be available and `CORS_ALLOWED_ORIGIN` to match the deployed frontend origin.
6. **Production notification path:** the backend invokes Cloudflare Worker; the Worker invokes Resend using its secret key. No startup wait script or cross-service readiness orchestration is configured in the repository.

## Secrets & Sensitive Configuration

| Secret Reference | Type | Storage (masked) |
|---|---|---|
| `DATABASE_URL` | Neon PostgreSQL JDBC connection string | Render environment; local process environment when using `prod`; `[MASKED]` |
| `WORKER_SECRET_KEY` | Shared backend-to-Worker authentication secret | Render environment and Cloudflare Worker secret; local `.dev.vars`; `[MASKED]` |
| `RESEND_API_KEY` | Resend API credential | Cloudflare Worker secret; local `.dev.vars`; `[MASKED]` |

`OVERRIDE_EMAIL_TO` is a non-secret delivery-routing variable. `CORS_ALLOWED_ORIGIN` and `VITE_API_URL` are configuration, not credentials. The example templates contain placeholders only.

### Secrets Provisioning Workflow

Create the Neon database and provide its JDBC URL to Render as `DATABASE_URL`. Set the same generated `WORKER_SECRET_KEY` in Render and as a Cloudflare Worker secret; set the Resend API key only as a Cloudflare secret. For local development, create ignored `worker-notificaciones/.dev.vars` from `.dev.vars.example` and export the same Worker key to the backend process. Vercel receives `VITE_API_URL` as a build variable; it is not a secret. Provider-account identity and role assignments are managed outside this repository and are not specified here.

## Feature Flags

| Flag Name | Default | Controlled By |
|---|---|---|
| Sandbox recipient override | Enabled; `dahoyos90@gmail.com` | `OVERRIDE_EMAIL_TO` in `wrangler.jsonc`; when defined redirects Resend delivery and leaves the original recipient in HTML |
| Spring runtime profile | `dev` | `spring.profiles.active` / `SPRING_PROFILES_ACTIVE`; selects local H2 or production PostgreSQL configuration |

## Framework & Runtime Versions

| Component | Version | Source |
|---|---|---|
| Java | 21.0.11 | Local runtime observed; `pom.xml` targets Java 21 |
| Maven local | 3.9.12 | Local runtime observed |
| Maven container builder | 3.9.9 | `backend/Dockerfile` image tag |
| Spring Boot | 4.1.3 | `pom.xml` parent |
| Spring Framework | 7.0.11 | Resolved Maven dependency |
| Hibernate ORM | 7.4.15.Final | Resolved Maven dependency |
| PostgreSQL / JDBC | 16 / 42.7.14 | Database deployment / resolved Maven dependency |
| H2 | 2.4.240 | Resolved Maven dependency |
| JUnit Jupiter / Mockito | 6.0.3 / 5.23.0 | Resolved Maven test dependencies |
| Node.js / npm | 24.18.0 / 11.8.0 | Local runtimes observed |
| React / React DOM | 19.3.1 | Frontend lockfile |
| TypeScript frontend / Worker | 7.0.2 / 5.9.3 | npm lockfiles |
| Vite / Vitest frontend | 8.4.0 / 5.1.2 | Frontend lockfile |
| Vitest Worker / Cloudflare Vitest plugin | 5.0.5 / 1.10.2 | Worker lockfile |
| Wrangler | 4.170.0 | Worker lockfile; run from Worker directory |
| Vercel CLI | 68.2.0 | Pinned by deployment scripts |
| Oxlint | 1.96.0 | Frontend lockfile |
| Backend container images | `maven:3.9.9-eclipse-temurin-21`; `eclipse-temurin:21-jre` | `backend/Dockerfile` |
