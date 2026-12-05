# 000 - Setup del proyecto PetCareFlow

## Objetivo

Dejar el esqueleto mínimo funcional de PetCareFlow en sus 4 piezas (Backend Spring Boot, Frontend React + Vite, Cloudflare Worker y PostgreSQL en Neon) sin lógica de negocio, de modo que las specs 001 a 006 se construyan sobre una base que ya compila, arranca, se prueba y se despliega.

## Historias

- Como desarrollador, quiero levantar backend, frontend y worker con un comando cada uno.
- Como desarrollador, quiero ejecutar las pruebas de cada capa con un comando.
- Como desarrollador, quiero verificar que el backend conecta a PostgreSQL en Neon mediante un healthcheck.
- Como evaluador, quiero ver un despliegue inicial por CLI de las 4 piezas antes de empezar la lógica de negocio.

## Criterios de aceptación

- [x] `GET http://localhost:8080/api/v1/health` responde `200` con `{ "status": "UP", "database": "CONNECTED", "timestamp": "..." }`.
- [x] `http://localhost:5173` muestra el texto `PetCareFlow`.
- [x] El Worker responde a `POST /notify` en entorno local (`npx wrangler dev`) con `200 { "ok": true }`.
- [x] Backend, frontend y worker tienen al menos una prueba unitaria cada uno y todas pasan.
- [x] `mvn test`, `npx vitest run` y `npm test -- --run` corren sin errores.
- [x] PostgreSQL en Neon está aprovisionado y `DATABASE_URL` JDBC está configurada localmente.
- [ ] Backend desplegado en Render responde `GET /api/v1/health` con `database: CONNECTED` en la URL pública.
- [ ] Frontend desplegado en Vercel muestra `PetCareFlow` en la URL pública.
- [ ] Worker desplegado con `wrangler deploy` y responde a `POST /notify` con `x-api-key` válida.
- [x] El repositorio Git tiene su primer commit con `AGENTS.md`, `docs/` y la estructura base.
- [ ] Existe un tag `spec-000` al cerrar esta spec.

## Fuera de alcance

- Lógica de dueños, mascotas y atenciones (specs 001, 002, 003).
- Envío real de correos vía Resend (spec 004).
- Tablero operativo, formularios y filtros (spec 005).
- CORS fino, manejo global de errores, catálogo completo de respuestas (specs 001 a 005).
- Pruebas E2E de flujo completo (spec 006).