# 006 - Despliegue integral por CLI

## Objetivo

Desplegar PetCareFlow en la nube con Neon (PostgreSQL), Render (Backend), Wrangler (Worker) y Vercel (Frontend), con secretos gestionados por variables de entorno, CORS restringido al dominio productivo y verificación E2E completa antes de la sustentación del lunes 7 de diciembre de 2026.

## Historias

- Como responsable técnico, quiero desplegar los componentes de forma reproducible en sus plataformas objetivo.
- Como responsable técnico, quiero que los secretos vivan en variables de entorno y no en el repo.
- Como responsable técnico, quiero un script `deploy.sh` que documente y orqueste el despliegue.
- Como responsable técnico, quiero que los scripts de despliegue automaticen las pruebas, publicación y verificación de los servicios en un orden reproducible.
- Como evaluador, quiero ver el flujo completo funcionando en producción con correos reales.

## Criterios de aceptación

- [x] PostgreSQL 16 aprovisionado en Neon y `DATABASE_URL` disponible localmente y en el servicio backend.
- [x] Cloudflare Worker desplegado con `wrangler deploy` y secretos `WORKER_SECRET_KEY` y `RESEND_API_KEY` configurados.
- [x] Backend desplegado en Render con variables `DATABASE_URL`, `WORKER_URL`, `WORKER_SECRET_KEY`, `CORS_ALLOWED_ORIGIN` y `SPRING_PROFILES_ACTIVE=prod`.
- [x] Frontend desplegado en Vercel con `VITE_API_URL` apuntando al backend en Render.
- [x] `CORS_ALLOWED_ORIGIN` en Render coincide con el dominio real de Vercel.
- [x] `GET https://<backend>.onrender.com/api/v1/health` responde `200` con `database: CONNECTED`.
- [x] `https://<app>.vercel.app` muestra `PetCareFlow`.
- [x] Flujo E2E en producción: crear dueño, mascota y atención → correo #1 recibido.
- [x] Cambiar a `LISTA_PARA_RECOGER` → correo #2 recibido.
- [x] Marcar `ENTREGADA` → **no** llega correo.
- [x] Cancelar una atención en `EN_ATENCION` → correo de cancelación recibido.
- [x] Simular fallo del Worker → atención persiste con `notificacionEnviada = false` y alerta amarilla visible.
- [x] `deploy.sh` versionado en la raíz del repo.
- [x] Tag `spec-006` y `v1.0-entrega-7dic` creados.
- [x] El procedimiento registra los nombres de entrada/salida de cada plataforma sin incluir secretos y define qué pasos repetir al descubrir una URL o configuración nueva.
- [x] La guía describe cómo volver manualmente a la última versión conocida de Render, Vercel y Worker, y cómo verificar healthchecks/estados después de revertir; la restauración de Neon queda separada y requiere aprobación.
- [x] `deploy.ps1` y `deploy.sh` ejecutan las tres suites y el build frontend, publican `main` y tags para activar Render/Neon, despliegan el Worker y Vercel, y finalmente comprueban Render/Neon, el endpoint del Worker y la web de Vercel.
- [x] Después de cualquier cambio de código, el cierre obligatorio es: ejecutar las tres suites, actualizar la documentación SDD, crear el commit, ejecutar `git push origin main --tags`, desplegar Worker y frontend, y verificar los servicios. Los scripts nunca crean commits automáticamente.

## Fuera de alcance

- Configuración de dominio personalizado.
- CI/CD automatizado (GitHub Actions u otro).
- Monitoreo, alertas o logging centralizado.
- Rollback automatizado. La reversión manual por proveedor y sus verificaciones se documentan en `docs/deploy.md`.