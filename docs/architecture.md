# architecture.md — PetCareFlow

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Visión general de la arquitectura                       -->
<!-- Describe las 4 piezas y cómo se comunican. Es el mapa mental    -->
<!-- que debe tener cualquier agente antes de tocar código.          -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Visión general

PetCareFlow se compone de 4 piezas desacopladas:

1. **Frontend SPA** (React 19 + Vite) desplegado en Vercel.
2. **Backend API REST** (Spring Boot 3.4) desplegado en Railway.
3. **Base de datos** PostgreSQL 16 en Railway.
4. **Cloudflare Worker** (TypeScript) que envía correos vía Resend.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Diagrama de comunicación                                -->
<!-- Flujo de una petición real desde el navegador hasta el correo.  -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Diagrama de comunicación

```text
[React 19 + Vite (Vercel)]
        │  HTTPS JSON (CORS)
        ▼
[Spring Boot 3.4 (Railway)] ◄──► [PostgreSQL 16 (Railway)]
        │
        │  POST /notify  +  x-api-key
        ▼
[Cloudflare Worker (Wrangler)]
        │
        │  POST /emails  +  Bearer RESEND_API_KEY
        ▼
[Resend REST API]
        │
        ▼
[Correo del Dueño]