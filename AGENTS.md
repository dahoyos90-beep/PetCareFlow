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

- **Regla permanente de cierre y despliegue:** `.github/copilot-instructions.md`
- **Producto:** `docs/product.md`
- **Stack y versiones:** `docs/tech-stack.md`
- **Arquitectura:** `docs/architecture.md`
- **Despliegue CLI:** `docs/deploy.md`
- **Estrategia de pruebas:** `docs/testing.md`
- **Guía desde cero:** `README.md`
- **Inventario de configuración:** `.github/modernize/assessment/engines/facts/configuration-inventory.md`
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
- **Frontend:** React/React DOM 19.3.1 + TypeScript 7.0.2 + Vite 8.4.0 → Vercel
- **Serverless:** Cloudflare Workers (TypeScript 5.9.3) + Wrangler 4.170.0 → Resend REST API
- **Pruebas:** JUnit Jupiter 6.0.3 + Mockito 5.23.0 + MockMvc (backend), Vitest 5.1.2 (frontend), Vitest 5.0.5 (Worker)
- **Node:** 24.18.0 (local). **npm:** 11.8.0.

### Estructura funcional vigente

- **API frontend:** `frontend/src/api/client.ts` centraliza `fetch`, timeout y errores; `api/` contiene los servicios de dueños, mascotas y atenciones.
- **Vistas frontend:** `frontend/src/pages/DashboardPage.tsx` controla las pestañas principales, acciones compartidas, cambios de estado y navegación posterior al ingreso.
- **Recepción:** `frontend/src/components/ReceptionWizard.tsx` implementa los pasos dueño → mascota → servicio y los últimos tres ingresos; reutiliza `OwnerForm.tsx` y `PetForm.tsx` con selección de recursos creados.
- **Tema:** `frontend/src/hooks/useTheme.ts` aplica el modo oscuro predeterminado o claro y persiste la selección bajo `petcareflow-theme`; el toggle está junto a “Panel operativo”.
- **Tablero:** `frontend/src/components/AttentionBoard.tsx` ofrece pills para cuatro estados; `Todas` muestra hoy hasta cuatro tarjetas compactas y recientes por columna con `Ver todas →`, y las vistas individuales muestran todas las tarjetas del estado con calendario local `Hoy`/`Ayer`. Conserva scroll interno y drag-and-drop limitado a transiciones válidas. `AttentionCard.tsx` muestra mascota/dueño, servicio, ID real y permite reintentar notificaciones pendientes mediante backend (`POST /api/v1/atenciones/{id}/reintentar-notificacion`, con soporte opcional de `email` alterno mediante el botón `Otro correo`), previsualizar el correo HTML exacto según el estado (`Ver correo` + `EmailPreviewModal.tsx` / `emailPreview.ts`) e imprimir un comprobante de recepción (`Ticket` con `window.print()`); el secreto del Worker nunca se expone en `VITE_*`. La primera carga informa si Render está despertando y cancelar requiere confirmación explícita.
- **Orden:** los endpoints GET de dueños/mascotas y las listas frontend se ordenan A–Z. La búsqueda de recepción usa nombre/correo/teléfono del dueño y nombre de mascota/dueño para seleccionar mascotas; todos los filtros comparten `normalizeSearchValue`.
- **Analítica:** `frontend/src/components/analytics/DashboardAnalytics.tsx` presenta cinco KPI y filtros Hoy/Últimos 7 días/Todo; `LineChart.tsx`, `ServiceBarChart.tsx` y `SpeciesDonutChart.tsx` son gráficas SVG locales con tooltips accesibles.
- **Herramientas:** `frontend/src/utils/analytics.ts`, `formatElapsedTime.ts`, `whatsapp.ts` y `exportAtencionesCsv.ts` implementan analítica, duración, enlace de WhatsApp y CSV.
- **Iconografía:** `frontend/src/components/icons/Icon.tsx` contiene SVG propios. No instalar `lucide-react` ni una biblioteca de gráficas sin aprobación.
- **Estilos:** CSS Modules por componente más `frontend/src/index.css`.
- **Composición responsive:** solo se muestra la vista activa; el tablero ocupa el espacio disponible, y sus columnas tienen altura común con scroll independiente.
- **Worker:** las fuentes viven versionadas en `worker-notificaciones/` dentro de este repositorio; configuración `wrangler.jsonc`, handler `src/index.ts`, plantillas `src/templates.ts`, tipos `src/types.ts`. `OVERRIDE_EMAIL_TO` enruta los envíos al destinatario sandbox sin cambiar el correo original almacenado; el HTML de esos correos muestra el destinatario original. Desactivar/retirar el override para entregas reales a dueños.
- **Backend:** configuración `backend/src/main/resources/application.yaml`; el perfil `dev` usa H2 y `prod` usa `DATABASE_URL`.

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
- Instalar dependencias: `npm ci`
- Ejecutar local: `npm run dev`
- Correr pruebas: `npm test -- --run`
- Build de producción: `npm run build`
- Desplegar: `npx --yes vercel@68.2.0 --prod`

### Worker (`worker-notificaciones/`)
- Instalar dependencias: `npm ci`
- Ejecutar local: `npx wrangler dev`
- Correr pruebas: `npx vitest run`
- Configurar secretos: `npx wrangler secret put WORKER_SECRET_KEY` y `npx wrangler secret put RESEND_API_KEY`
- Desplegar: `npx wrangler deploy`

### Suite completa (las 3 capas)
```powershell
Set-Location backend
mvn test
Set-Location ..\worker-notificaciones
npx vitest run
Set-Location ..\frontend
npm test -- --run
```

El build del frontend se valida desde `frontend/` con `npm run build`. Las URLs y variables de producción se documentan en `docs/deploy.md`; nunca copiar secretos o el host de Neon a los documentos versionados.

Las plantillas `.env.example` son referencias sin secretos. Vite carga `frontend/.env.local`; Wrangler carga `worker-notificaciones/.dev.vars` en desarrollo; Spring Boot no carga `.env` automáticamente. Usa `README.md` para los pasos locales y no copies valores sensibles al repositorio.