# Project Structure

## Project type

Fullstack monorepo with three deployable applications:

- Backend API: Spring Boot Java application in `backend/`.
- Frontend SPA: React and TypeScript application in `frontend/`.
- Serverless handler: Cloudflare Worker in `worker-notificaciones/`.

## Top-level structure

- `backend/src/main/java/com/petcareflow/`: application entrypoint, controllers and configuration.
- `backend/src/main/resources/application.yaml`: profiles and runtime configuration.
- `backend/src/test/java/com/petcareflow/`: context and MockMvc tests.
- `frontend/src/`: React entrypoint, App shell, styles and tests.
- `worker-notificaciones/src/`: Worker fetch handler.
- `worker-notificaciones/test/`: Cloudflare and Vitest tests.
- `docs/`: product, architecture, deployment, testing, contracts and SDD specifications.

## Layer architecture

- Backend: Spring configuration and REST controller; service, repository and entity layers are specified but not yet implemented.
- Frontend: Vite entrypoint and React shell; API, forms and board layers are specified but not yet implemented.
- Worker: one exported fetch handler; validation, templates and Resend integration are specified but not yet implemented.

## Entry points

- `backend/src/main/java/com/petcareflow/BackendApplication.java:6`
- `frontend/src/main.tsx:6`
- `worker-notificaciones/src/index.ts:19`
- `worker-notificaciones/wrangler.jsonc:5`

## Functional areas

- Health check
- Owner management
- Pet management
- Attention lifecycle
- Email notifications
- Operational dashboard
- CLI deployment
