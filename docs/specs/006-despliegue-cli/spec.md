# 006 - Despliegue integral por CLI

## Objetivo

Desplegar el 100% de PetCareFlow en la nube mediante CLI (Railway, Wrangler, Vercel), con secretos gestionados por variables de entorno, CORS restringido al dominio productivo y verificación E2E completa antes de la sustentación del lunes 7 de diciembre de 2026.

## Historias

- Como responsable técnico, quiero que todos los componentes estén desplegados por CLI para demostrar reproducibilidad.
- Como responsable técnico, quiero que los secretos vivan en variables de entorno y no en el repo.
- Como responsable técnico, quiero un script `deploy.sh` que documente y orqueste el despliegue.
- Como evaluador, quiero ver el flujo completo funcionando en producción con correos reales.

## Criterios de aceptación

- [ ] PostgreSQL 16 aprovisionado en Railway y `DATABASE_URL` disponible en el servicio backend.
- [ ] Cloudflare Worker desplegado con `wrangler deploy` y secretos `WORKER_SECRET_KEY` y `RESEND_API_KEY` configurados.
- [ ] Backend desplegado en Railway con variables `DATABASE_URL`, `WORKER_URL`, `WORKER_SECRET_KEY`, `CORS_ALLOWED_ORIGIN` y `SPRING_PROFILES_ACTIVE=prod`.
- [ ] Frontend desplegado en Vercel con `VITE_API_URL` apuntando al backend en Railway.
- [ ] `CORS_ALLOWED_ORIGIN` en Railway coincide con el dominio real de Vercel.
- [ ] `GET https://<backend>.up.railway.app/api/v1/health` responde `200` con `database: CONNECTED`.
- [ ] `https://<app>.vercel.app` muestra `PetCareFlow`.
- [ ] Flujo E2E en producción: crear dueño, mascota y atención → correo #1 recibido.
- [ ] Cambiar a `LISTA_PARA_RECOGER` → correo #2 recibido.
- [ ] Marcar `ENTREGADA` → **no** llega correo.
- [ ] Cancelar una atención en `EN_ATENCION` → correo de cancelación recibido.
- [ ] Simular fallo del Worker → atención persiste con `notificacionEnviada = false` y alerta amarilla visible.
- [ ] `deploy.sh` versionado en la raíz del repo.
- [ ] Tag `spec-006` y `v1.0-entrega-7dic` creados.

## Fuera de alcance

- Configuración de dominio personalizado.
- CI/CD automatizado (GitHub Actions u otro).
- Monitoreo, alertas o logging centralizado.
- Rollback automatizado (documentado en `docs/deploy.md` como manual).