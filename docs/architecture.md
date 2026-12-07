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

Al crear una atención o cambiarla a `LISTA_PARA_RECOGER` o `CANCELADA`, el backend persiste primero el cambio y luego invoca el Worker de forma síncrona. Un fallo de notificación no revierte la atención; se conserva `notificacionEnviada = false`. `ENTREGADA` no dispara correo. Para reintentos, `POST /api/v1/atenciones/{id}/notificacion/reintentar` reconstruye el evento del estado vigente y conserva la clave del Worker solo en el backend; responde `409` si ya no hay envío pendiente y `502` ante un fallo del proveedor.

## Backend (`backend/`)

- Configuración: `src/main/resources/application.yaml`, con perfiles `dev` (H2) y `prod` (`DATABASE_URL`).
- Paquete raíz: `src/main/java/com/petcareflow/`.
- `controller/`: `DuenoController`, `MascotaController`, `AtencionController`, `HealthController`.
- `service/`: lógica de dueños, mascotas y atenciones; `AtencionPersistenceService` y `WorkerNotificationClient`.
- `entity/`, `repository/`, `dto/`, `exception/` y `config/CorsConfig.java`: modelo, persistencia, contratos, errores y CORS.
- API versionada bajo `/api/v1`; salud en `GET /api/v1/health`.
- `POST /api/v1/atenciones/{id}/notificacion/reintentar`: reintento controlado para atenciones con correo pendiente.
- Imagen de producción: `backend/Dockerfile`.

## Frontend (`frontend/src/`)

- `api/client.ts`: cliente `fetch` único, timeout mediante `AbortController` y errores centralizados.
- `api/`: servicios HTTP para dueños, mascotas y atenciones; `types/` contiene tipos que reflejan `docs/contracts/*.json`.
- `hooks/`: carga de datos, acciones asíncronas y toasts.
- `pages/DashboardPage.tsx`: controla las pestañas Recepción/Tablero operativo/Analítica y métricas, el tema y las operaciones compartidas.
- `hooks/useTheme.ts`: aplica y persiste los temas Soft Slate oscuro y Papel/Crema claro en `localStorage`.
- `components/ReceptionWizard.tsx`: recepción guiada de tres pasos; busca/crea dueño, selecciona/crea mascota vinculada y confirma servicio/notas. Incluye los tres ingresos más recientes.
- `components/OwnerForm.tsx` y `PetForm.tsx`: formularios reutilizados en contexto; notifican el recurso creado al wizard sin cambiar los contratos.
- `components/AttentionBoard.tsx` y `AttentionCard.tsx`: Kanban con `Todas` compacta (hoy, cuatro tarjetas recientes por columna) y vistas individuales completas con calendario local `Hoy`/`Ayer`, además de búsqueda, exportación y drag-and-drop de transiciones permitidas. Las tarjetas pendientes ofrecen reintento seguro de correo.
- `components/analytics/DashboardAnalytics.tsx`: cinco KPI globales o filtrados y selector Hoy/Últimos 7 días/Todo.
- `components/analytics/LineChart.tsx`, `ServiceBarChart.tsx` y `SpeciesDonutChart.tsx`: gráficas SVG locales, tooltips por punto/barra/segmento, nombres descriptivos accesibles y sin leyendas/resúmenes visibles redundantes.
- `components/icons/Icon.tsx`: iconografía SVG local y tipada; no se usa `lucide-react` ni una biblioteca de gráficas.
- `utils/analytics.ts`, `formatElapsedTime.ts`, `whatsapp.ts` y `exportAtencionesCsv.ts`: analítica local/rangos, duración, enlace prellenado de WhatsApp y CSV.
- Los estilos usan CSS Modules (`*.module.css`) y `index.css`; no hay una dependencia de iconos ni de gráficas.

Solo se renderiza una vista principal a la vez. El ingreso guiado reemplaza las tres tarjetas superiores: sus formularios aparecen inline en el paso correspondiente. El tablero ocupa el área disponible debajo del encabezado y la navegación; las cuatro columnas (`EN_ATENCION`, `LISTA_PARA_RECOGER`, `ENTREGADA`, `CANCELADA`) comparten altura y desplazan internamente sus tarjetas. En pantallas estrechas hay desplazamiento horizontal del tablero; al enfocar un estado se muestra una sola columna. Los GET de dueños/mascotas y las opciones locales se ordenan A–Z. La búsqueda del tablero filtra mascota/dueño/servicio y se combina con el estado. La analítica filtra atenciones y servicios por días calendario locales; los totales de dueños/mascotas siguen globales y la distribución de especies considera mascotas atendidas en el rango. Para `Todo`, la línea agrupa por día hasta 31 días y por mes cuando el historial es más extenso. La alerta de demora aparece a partir de 30 minutos en `EN_ATENCION`.

La paleta predeterminada es Soft Slate: fondo `#0F172A`, superficies `#1E293B`, bordes `#334155`, texto `#F8FAFC`/`#94A3B8`, verde `#10B981`, azul `#38BDF8` y ámbar `#F59E0B`; Papel/Crema es el tema claro. `ReceptionWizard.tsx` guía dueño → mascota → servicio en tres pasos. La primera carga puede mostrar un aviso de espera para Render y el cliente conserva un timeout de 120 segundos.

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
