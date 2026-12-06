# Arquitectura — PetCareFlow

## Componentes y comunicación

PetCareFlow tiene cuatro piezas desplegables y desacopladas:

1. **Frontend**: SPA React 19 + TypeScript + Vite, desplegada en Vercel.
2. **Backend**: API REST Spring Boot 4.1.3 sobre Java 21, desplegada en Render.
3. **Persistencia**: PostgreSQL 16 en Neon; el perfil local `dev` usa H2 en memoria.
4. **Notificaciones**: Cloudflare Worker TypeScript/Wrangler que envía correo mediante Resend.

```text
Navegador
  │ HTTPS / JSON (CORS)
  ▼
Frontend Vercel ──► Backend Render ──► PostgreSQL Neon
                         │
                         │ POST /notify + x-api-key
                         ▼
                 Cloudflare Worker
                         │ POST /emails + Bearer RESEND_API_KEY
                         ▼
                       Resend ──► correo a OVERRIDE_EMAIL_TO si está definido;
                                  si no, a payload.to
```

Al crear una atención o cambiarla a `LISTA_PARA_RECOGER` o `CANCELADA`, el backend persiste primero el cambio y luego invoca el Worker de forma síncrona. Un fallo de notificación no revierte la atención; se conserva `notificacionEnviada = false`. `ENTREGADA` no dispara correo.

## Backend (`backend/`)

- Configuración: `src/main/resources/application.yaml`, con perfiles `dev` (H2) y `prod` (`DATABASE_URL`).
- Paquete raíz: `src/main/java/com/petcareflow/`.
- `controller/`: `DuenoController`, `MascotaController`, `AtencionController`, `HealthController`.
- `service/`: lógica de dueños, mascotas y atenciones; `AtencionPersistenceService` y `WorkerNotificationClient`.
- `entity/`, `repository/`, `dto/`, `exception/` y `config/CorsConfig.java`: modelo, persistencia, contratos, errores y CORS.
- API versionada bajo `/api/v1`; salud en `GET /api/v1/health`.
- Imagen de producción: `backend/Dockerfile`.

## Frontend (`frontend/src/`)

- `api/client.ts`: cliente `fetch` único, timeout mediante `AbortController` y errores centralizados.
- `api/`: servicios HTTP para dueños, mascotas y atenciones; `types/` contiene tipos que reflejan `docs/contracts/*.json`.
- `hooks/`: carga de datos, acciones asíncronas y toasts.
- `components/`: formularios, tablero, tarjetas, modal de estado, errores y pie institucional.
- `components/analytics/DashboardAnalytics.tsx`: cinco KPI calculados en el cliente.
- `components/analytics/LineChart.tsx`, `ServiceBarChart.tsx` y `SpeciesDonutChart.tsx`: gráficas SVG propias, accesibles y responsive.
- `components/icons/Icon.tsx`: iconografía SVG local y tipada; no se usa `lucide-react` ni una biblioteca de gráficas.
- `utils/analytics.ts`, `formatElapsedTime.ts`, `whatsapp.ts` y `exportAtencionesCsv.ts`: analítica, duración, enlace prellenado de WhatsApp y CSV.
- Los estilos usan CSS Modules (`*.module.css`) y `index.css`; no hay una dependencia de iconos ni de gráficas.

El tablero presenta cuatro columnas de igual altura (`EN_ATENCION`, `LISTA_PARA_RECOGER`, `ENTREGADA` y `CANCELADA`) con pestañas para la vista conjunta o una categoría enfocada. Cada columna tiene scroll vertical independiente; en pantallas estrechas el tablero permite desplazamiento horizontal. Las tres tarjetas de registro tienen altura común y sus botones se alinean abajo. El flujo diario aparece antes del resumen analítico. Los GET de dueños y mascotas, y los selectores correspondientes, se ordenan A–Z por nombre. Los filtros de los formularios buscan en tiempo real dueños por nombre/correo/teléfono y mascotas por nombre de mascota/dueño; el buscador del tablero filtra por mascota, dueño o servicio y se combina con el filtro de estado. La alerta de demora aparece a partir de 30 minutos en `EN_ATENCION`.

## Worker (`worker-notificaciones/`)

- Configuración: `wrangler.jsonc`; entrada: `src/index.ts`.
- `src/types.ts`: tipos de entorno y contrato del payload.
- `src/templates.ts`: plantillas HTML `INGRESO_SERVICIO`, `MASCOTA_LISTA` y `ATENCION_CANCELADA`, con escape de valores.
- `POST /notify`: exige `x-api-key`, valida el payload y llama a `https://api.resend.com/emails`.
- El `id` devuelto por Resend se expone como `providerId`; errores del proveedor se responden con `502`.
- `WORKER_SECRET_KEY` y `RESEND_API_KEY` son secretos de Cloudflare y no se guardan en `wrangler.jsonc`.
- `OVERRIDE_EMAIL_TO` es una variable no secreta configurada en `wrangler.jsonc`; cuando está definida, Resend recibe ese destinatario y la plantilla HTML indica el `payload.to` original. La base de datos conserva el correo real del dueño. Retirar el override antes de habilitar envíos reales a dueños.

## Contratos y configuración

Los contratos JSON versionados en `docs/contracts/` son la fuente de verdad para la API y el Worker. La matriz de configuración completa está en `.github/modernize/assessment/engines/facts/configuration-inventory.md`; las variables por plataforma y las URLs configuradas están en [deploy.md](deploy.md), sin valores sensibles.
