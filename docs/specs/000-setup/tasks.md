# Tasks 000 - Setup

- [x] T-000-1: Crear estructura de carpetas `docs/specs/000-setup/` a `006-despliegue-cli/`, `docs/contracts/`, `backend/`, `frontend/`, `worker-notificaciones/`.
- [x] T-000-2: Crear `.gitignore` raíz con las exclusiones definidas en el plan.
- [x] T-000-3: `git init` y primer commit con `AGENTS.md` + `docs/`.
- [x] T-000-4: Crear `backend/` con Spring Boot 4.1.3 + Java 21, `HealthController` en `/api/v1/health`, `CorsConfig` con `CORS_ALLOWED_ORIGIN`, `application.yaml` con perfil `dev` (H2) y `prod` (`DATABASE_URL`).
- [x] T-000-5: Escribir `HealthControllerTest` con `@WebMvcTest` y ejecutar `mvn test` → 1 test verde.
- [x] T-000-6: Crear `frontend/` con Vite + React 19 + TypeScript, `App.tsx` con `<h1>PetCareFlow</h1>`, `.env.example` con `VITE_API_URL`.
- [x] T-000-7: Escribir `App.test.tsx` con Vitest + Testing Library y ejecutar `npm test -- --run` → 1 test verde.
- [x] T-000-8: Crear `worker-notificaciones/` con Wrangler + TypeScript, handler `POST /notify` mínimo, `wrangler.jsonc`.
- [x] T-000-9: Escribir `index.test.ts` con Vitest y ejecutar `npx vitest run` → 1 test verde.
- [ ] T-000-10: `railway add --database postgres` y verificar `DATABASE_URL` disponible con `railway variables`.
- [ ] T-000-11: `npx wrangler deploy` del Worker y verificar `POST /notify` público con `x-api-key`.
- [ ] T-000-12: `railway up` del Backend con `DATABASE_URL`, `CORS_ALLOWED_ORIGIN` configuradas y verificar `GET /api/v1/health` público con `database: CONNECTED`.
- [ ] T-000-13: `npx vercel --prod` del Frontend con `VITE_API_URL` apuntando a Railway y verificar que la URL pública muestra `PetCareFlow`.
- [ ] T-000-14: Verificar todos los criterios de aceptación de esta spec, marcar `[x]` y crear el tag `spec-000`.