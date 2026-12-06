# Tech Stack

## Languages and runtimes

- Java 21 source level.
- TypeScript for frontend and Worker.
- JavaScript-compatible browser runtime for Vite output.
- Cloudflare Workers runtime for serverless notification handling.
- Node local tooling.

## Backend

- Spring Boot parent `4.1.3` in `backend/pom.xml:5-8`.
- `spring-boot-starter-web`.
- `spring-boot-starter-data-jpa`.
- `spring-boot-starter-validation`.
- PostgreSQL driver.
- H2 runtime dependency for development/tests.
- JUnit Jupiter 6.0.3 and MockMvc through Spring test starters.

## Frontend

- React `^19.3.1`.
- React DOM `^19.3.1`.
- Vite `^8.4.0`.
- TypeScript `~7.0.2`.
- Vitest `^5.1.2`.
- Testing Library React `^16.3.3`.
- jsdom `^31.0.1`.

## Worker

- Wrangler `^4.170.0`.
- TypeScript `^5.5.2`.
- Vitest `~5.0.3`.
- Cloudflare Vitest plugin `^1.4.3`.
- Resend is the declared provider but is not yet implemented in source.

## Configuration

- `spring.profiles.active=dev` by default.
- H2 in-memory datasource for `dev`.
- PostgreSQL datasource for `prod` via `DATABASE_URL`.
- `ddl-auto=update`.
- CORS origin via `app.cors.allowed-origin`.
- Worker URL and secret via `app.worker.url` and `app.worker.secret-key`.
- Frontend API URL via `VITE_API_URL`.
- Worker secrets via `WORKER_SECRET_KEY` and `RESEND_API_KEY`.

## Declared versus manifest discrepancy

- Documentation freezes Spring Boot 3.4.x, but `backend/pom.xml` declares Spring Boot `4.1.3`.
- Documentation freezes Vite/TypeScript/React package versions, while manifests declare React `19.3.1`, Vite `8.4.0`, TypeScript `7.0.2` and Vitest `5.1.2`.
- Documentation does not provide exact frozen values for all npm packages; the manifest values above are the observed source facts.
- These discrepancies must be resolved under the project approval process before dependency or runtime decisions.
