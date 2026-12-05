# AGENTS.md — PetCareFlow

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Identidad del proyecto                                  -->
<!-- Define qué es PetCareFlow, modalidad, fecha de entrega y         -->
<!-- metodología. Es lo primero que debe leer cualquier agente o      -->
<!-- persona nueva en el repo.                                        -->
<!-- ════════════════════════════════════════════════════════════════ -->

PetCareFlow es un sistema web de control de mascotas, guardería y peluquería veterinaria con notificaciones serverless por correo electrónico.

- **Modalidad:** desarrollo individual (1 desarrollador full-stack).
- **Entrega:** sustentación única el lunes 7 de diciembre de 2026.
- **Metodología:** Specification-Driven Development (SDD) estricto. Primero `spec.md`, luego `plan.md`, luego `tasks.md`, y solo al final código.
- **Despliegue:** Neon PostgreSQL, Backend en Render, Cloudflare Worker con Wrangler y Frontend en Vercel.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Documentación del proyecto                              -->
<!-- Indica dónde vive cada tipo de documentación para que el agente -->
<!-- no improvise rutas ni busque archivos que no existen.           -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Documentación

- **Producto:** `docs/product.md`
- **Stack y versiones:** `docs/tech-stack.md`
- **Arquitectura:** `docs/architecture.md`
- **Despliegue CLI:** `docs/deploy.md`
- **Estrategia de pruebas:** `docs/testing.md`
- **Contratos JSON:** `docs/contracts/dueno.json`, `mascota.json`, `atencion.json`, `notify.json`
- **Specs por módulo:** `docs/specs/NNN-nombre/` con `spec.md`, `plan.md`, `tasks.md`
  - `000-setup/`
  - `001-duenos/`
  - `002-mascotas/`
  - `003-atenciones/`
  - `004-worker-notificaciones/`
  - `005-frontend-tablero/`
  - `006-despliegue-cli/`

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Stack tecnológico y versiones congeladas               -->
<!-- Fija las versiones exactas para que nadie instale otra cosa ni  -->
<!-- actualice sin justificarlo. Coincide con docs/tech-stack.md.    -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Stack

- **Backend:** Java 21 + Spring Boot 4.1.3 (Web, JPA, Validation, RestClient) → Render
- **Base de datos:** PostgreSQL 16 → Neon (`DATABASE_URL` JDBC)
- **Frontend:** React 19 + TypeScript + Vite → Vercel
- **Serverless:** Cloudflare Workers (TypeScript) + Wrangler → Resend REST API
- **Pruebas:** JUnit 5 + MockMvc (backend), Vitest + Testing Library (frontend y worker)
- **Node:** 24.x (local). **npm:** 11.x.

### Versiones congeladas 🔒

- **Prohibido actualizar, cambiar o sugerir versiones** de Java, Spring Boot, PostgreSQL, React, Vite, Node, npm, Wrangler o Vercel CLI.
- Las versiones exactas están en `docs/tech-stack.md` y son **inmutables** para este proyecto, salvo cambios aprobados explícitamente.
- Si una herramienta falla por versión, **detente y pregunta**; no actualices por iniciativa propia.
- No proponer migraciones a versiones más nuevas, frameworks alternativos ni reemplazos de librerías.
- Cualquier cambio de versión requiere: (1) justificación escrita, (2) actualización de `docs/tech-stack.md`, (3) aprobación explícita del usuario.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Comandos por capa                                       -->
<!-- Comandos literales para instalar, ejecutar, probar y desplegar. -->
<!-- Cualquier agente debe usar estos y no inventar otros.           -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Comandos

### Backend (`backend/`)
- Instalar dependencias: `mvn dependency:resolve`
- Ejecutar local: `mvn spring-boot:run`
- Correr pruebas: `mvn test`
- Empaquetar: `mvn clean package -DskipTests`
- Desplegar: servicio Render (Java 21); ver `docs/deploy.md`

### Frontend (`frontend/`)
- Instalar dependencias: `npm install`
- Ejecutar local: `npm run dev`
- Correr pruebas: `npm test -- --run`
- Build de producción: `npm run build`
- Desplegar: `npx vercel --prod`

### Worker (`worker-notificaciones/`)
- Instalar dependencias: `npm install`
- Ejecutar local: `npx wrangler dev`
- Correr pruebas: `npx vitest run`
- Configurar secretos: `npx wrangler secret put WORKER_SECRET_KEY` y `npx wrangler secret put RESEND_API_KEY`
- Desplegar: `npx wrangler deploy`

### Suite completa (las 3 capas)
```bash
cd backend && mvn test
cd ../worker-notificaciones && npx vitest run
cd ../frontend && npm test -- --run