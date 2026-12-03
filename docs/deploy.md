# deploy.md — PetCareFlow

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Regla de despliegue                                     -->
<!-- 100% por CLI. Orden obligatorio: BD → Worker → Backend → Front. -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Regla de despliegue

- **100% por CLI.** Railway CLI, Wrangler CLI y Vercel CLI.
- **Orden obligatorio:** PostgreSQL → Worker → Backend → Frontend.
- **Sin secretos en el repo.** Todos por variables/secretos CLI.
- **Cada despliegue requiere push previo** (ver `AGENTS.md` → Versionamiento del código).

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Paso 1 — PostgreSQL en Railway                         -->
<!-- Aprovisiona la BD. Se ejecuta antes que todo lo demás.          -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Paso 1 — PostgreSQL 16 en Railway

```bash
railway login
railway init
railway add --database postgres