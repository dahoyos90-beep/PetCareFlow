# tech-stack.md — PetCareFlow

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Versiones congeladas                                    -->
<!-- Regla dura: no se actualizan ni cambian. Cualquier cambio       -->
<!-- requiere justificación + actualización de este archivo +        -->
<!-- aprobación explícita del usuario.                               -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Versiones congeladas 🔒

| Herramienta | Versión congelada | Uso |
|---|---|---|
| Java | 21 (JDK 21.0.11 LTS) | Backend |
| Maven | 3.9.12 | Build backend |
| Spring Boot | 4.1.3 | Backend |
| PostgreSQL | 16 | BD en Neon |
| React | 19 | Frontend |
| TypeScript | (la que fije la plantilla de Vite) | Frontend y Worker |
| Vite | (la que fije `npm create vite@latest` con React 19) | Build frontend |
| Node.js | 24.18.0 | Local |
| npm | 11.8.0 | Local |
| Wrangler | 4.170.0 | Worker |
| Vercel CLI | 68.2.0 | Despliegue frontend |

**Reglas:**
- **Prohibido actualizar, cambiar o sugerir versiones.**
- Si una herramienta falla por versión, **detente y pregunta**.
- No proponer migraciones a versiones más nuevas, frameworks alternativos ni reemplazos de librerías.
- Cualquier cambio requiere: (1) justificación escrita, (2) actualización de este archivo, (3) aprobación explícita del usuario.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Backend                                                 -->
<!-- Tecnologías, versiones y propósito de cada una en la capa API.  -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Backend

- **Lenguaje:** Java 21.
- **Framework:** Spring Boot 3.4.x.
- **Módulos Spring:**
  - `spring-boot-starter-web` → API REST.
  - `spring-boot-starter-data-jpa` → persistencia.
  - `spring-boot-starter-validation` → validaciones declarativas (`@NotBlank`, `@Email`, `@NotNull`).
  - `RestClient` (nativo de Spring 6+) → cliente HTTP hacia el Worker.
- **Driver BD:** `org.postgresql:postgresql`.
- **Build:** Maven 3.9.12.
- **Pruebas:** JUnit 5 + MockMvc + Mockito.
- **Despliegue:** Render (servicio Java 21 mediante Docker o Maven).

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Base de datos                                           -->
<!-- Motor, versión y cómo se inyecta la conexión.                   -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Base de datos

- **Motor:** PostgreSQL 16.
- **Hosting:** Neon PostgreSQL.
- **Conexión:** `DATABASE_URL` en formato JDBC, configurada en `backend/.env` local y como variable de entorno del servicio Render.
- **Migraciones:** `spring.jpa.hibernate.ddl-auto = update` (temporal, hasta estabilizar el esquema).
- **Sin BD local** como entorno objetivo (ver `docs/product.md` → Fuera de alcance).

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Frontend                                                -->
<!-- Stack, build y pruebas de la SPA.                               -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Frontend

- **Lenguaje:** TypeScript (strict).
- **Framework:** React 19.
- **Bundler:** Vite.
- **Estilos:** CSS Modules (una sola metodología, sin mezclar).
- **Cliente HTTP:** `fetch` centralizado en `src/api/client.ts` con `AbortController` para timeout.
- **Pruebas:** Vitest + Testing Library.
- **Despliegue:** Vercel CLI (`npx vercel --prod`).

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Serverless                                              -->
<!-- Runtime, lenguaje y proveedor de correo.                        -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Serverless

- **Runtime:** Cloudflare Workers (red edge).
- **Lenguaje:** TypeScript.
- **CLI:** Wrangler 4.170.0.
- **Endpoint:** `POST /notify` protegido con `x-api-key`.
- **Proveedor de correo:** Resend REST API (`POST https://api.resend.com/emails`).
- **Por qué REST y no SMTP:** los Workers no permiten sockets TCP salientes (puertos 25/465/587).
- **Pruebas:** Vitest con `fetch` mockeado.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Variables de entorno                                    -->
<!-- Lista cerrada de variables. Prohibido inventar otras.           -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Variables de entorno

| Variable | Dónde vive | Propósito |
|---|---|---|
| `DATABASE_URL` | Render (backend) | Conexión JDBC a PostgreSQL en Neon |
| `WORKER_URL` | Render (backend) | URL pública del Worker (`/notify`) |
| `WORKER_SECRET_KEY` | Render (backend) + Cloudflare (secret) | Autenticación `x-api-key` |
| `RESEND_API_KEY` | Cloudflare (secret) | Envío de correos vía Resend |
| `VITE_API_URL` | Vercel (frontend) | URL base del backend |
| `CORS_ALLOWED_ORIGIN` | Render (backend) | Origen permitido para CORS |

**Nunca** se versionan valores reales. Solo `.env.example` con placeholders.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Herramientas de despliegue                              -->
<!-- CLIs obligatorios y su versión congelada.                       -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Herramientas de despliegue

- **Render** → Backend Spring Boot con Java 21.
- **Neon** → PostgreSQL 16.
- **Wrangler CLI 4.170.0** → Cloudflare Worker.
- **Vercel CLI 68.2.0** → Frontend React + Vite.

El Worker y el frontend se despliegan mediante Wrangler y Vercel CLI. El backend se despliega en el servicio Render configurado para Java 21 y conectado a la rama del repositorio.