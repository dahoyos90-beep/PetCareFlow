# Plan 005 - Frontend y tablero operativo

## Estructura

- `frontend/`
  - `src/types/` → una interfaz por archivo.
  - `src/api/` → `client.ts` y servicios por entidad.
  - `src/hooks/` → hooks de estado y efectos.
  - `src/components/` → componentes presentacionales, incluidos wizard de recepción, tablero y tarjetas.
  - `src/components/analytics/` → panel y visualizaciones analíticas SVG.
  - `src/components/icons/` → iconografía SVG local y tipada.
  - `src/utils/` → cálculos locales, tiempo transcurrido, WhatsApp y CSV.
  - `src/pages/` → `DashboardPage.tsx`.
  - `src/index.css` → variables CSS en `:root`.
  - `src/App.tsx` → layout principal.

## Tipos (`src/types/`)

- `dueno.ts`: `Dueno`, `DuenoRequest`.
- `mascota.ts`: `Mascota`, `MascotaRequest`, `Especie`.
- `atencion.ts`: `Atencion`, `AtencionRequest`, `AtencionEstadoRequest`, `TipoServicio`, `EstadoAtencion`.
- `api-error.ts`: `ApiError`.
- `notify-payload.ts`: espejo de `docs/contracts/notify.json` (solo para tipar respuestas).

## Cliente HTTP (`src/api/client.ts`)

- `baseUrl = import.meta.env.VITE_API_URL`.
- Función `request<T>(path, options)` con:
  - `AbortController` con timeout 120s para permitir el despertar del servicio gratuito de Render.
  - Cabecera `Content-Type: application/json`.
  - Parseo de JSON.
  - Si `!response.ok`, lanza `ApiError` con `status`, `message` y `path`.
- Prohibido `fetch` fuera de este archivo.

## Servicios (`src/api/`)

- `duenoService.ts`: `crear`, `listar`.
- `mascotaService.ts`: `crear`, `listar`.
- `atencionService.ts`: `crear`, `listar(estado?)`, `cambiarEstado(id, body)`, `reintentarNotificacion(id, email?)`.

## Hooks (`src/hooks/`)

- `useDuenos()`: carga y expone dueños.
- `useMascotas()`: carga y expone mascotas.
- `useAtenciones(estado?)`: carga y expone atenciones filtradas.
- `useToast()`: cola de toasts con auto-dismiss.
- `useAsyncAction()`: envuelve una promesa con `loading`, `error` y `success`.
- `useTheme()`: aplica el tema dark/light y persiste la selección en `localStorage`.

## Componentes (`src/components/`)

- `Header.tsx`: marca, estado operativo y toggle del tema.
- `ReceptionWizard.tsx`: pasos dueño → mascota → servicio y resumen de tres ingresos recientes.
- `OwnerForm.tsx`: formulario de dueño con validación en `onBlur` y callback tipado para el registro creado.
- `PetForm.tsx`: formulario de mascota con selector A–Z o dueño preseleccionado y callback tipado para el registro creado.
- `AttentionBoard.tsx`: pills de estado, vista conjunta compacta limitada a cuatro atenciones recientes por estado en el día local y vista individual completa con calendario y accesos `Hoy`/`Ayer`; conserva búsqueda, exportación y destinos de drop válidos.
- `AttentionCard.tsx`: tarjeta jerarquizada por mascota/dueño, servicio, ID real y acciones contextuales; alerta y reintento de notificación pendiente con opción `Otro correo` (input inline + `Enviar`), además de `Ver correo` (modal de vista previa HTML exacta) y `Ticket` (impresión de comprobante con `window.print()`).
- `EmailPreviewModal.tsx`: modal accesible con asunto, destinatario y `iframe` `sandbox=""` que muestra el HTML exacto del correo según el estado actual generado por `src/utils/emailPreview.ts`.
- `StatusUpdateModal.tsx`: modal para añadir notas antes de cambiar estado y confirmación explícita de la transición terminal a cancelada.
- `Toast.tsx` y `ToastContainer.tsx`: notificaciones.
- `EmptyState.tsx`: mensaje cuando una lista está vacía.
- `ErrorBanner.tsx`: banner cuando falla una carga.

## Página (`src/pages/`)

- `DashboardPage.tsx`: orquesta hooks, acciones, navegación y muestra solo Recepción, Tablero operativo o Analítica y métricas.
- `DashboardPage.tsx`: renderiza el resumen de gestión diaria y el contador de atenciones fuera del panel condicional para mantenerlos junto a la navegación en las tres vistas.
- `DashboardPage.tsx`: muestra un aviso tras 1,8 segundos de carga para la primera petición de Render y conecta el reintento de correo con el endpoint backend sin exponer claves del Worker.

## Componentes de analítica y herramientas (`src/components/`, `src/utils/`)

- `DashboardAnalytics.tsx`: recibe datos cargados, ofrece rangos, calcula cinco KPI y compone las gráficas.
- `AttentionBoard.tsx`: conserva filtro de estado, añade búsqueda normalizada en vivo y controles de exportación; resuelve teléfonos por las relaciones de datos existentes.
- `AttentionCard.tsx`: representa el estado con icono, muestra duración desde `fechaIngreso`, alerta las atenciones activas de al menos 30 minutos y ofrece enlace WhatsApp cuando el teléfono asociado es válido.
- `Footer.tsx`: pie institucional con año actual.
- `Icon.tsx`: conjunto SVG local y tipado para huella, dueños, mascotas, especies, servicios, estados, búsqueda, descarga, WhatsApp y acciones. No añadir dependencia de iconos.
- `LineChart.tsx`, `ServiceBarChart.tsx`, `SpeciesDonutChart.tsx`: visualizaciones SVG responsive con `<title>` por dato y nombre/descripción accesible, sin resúmenes visuales ni leyendas redundantes.

## Analítica y reglas locales

- Los servicios API y sus contratos permanecen sin cambios. `DashboardPage` pasa los resultados ya cargados a `DashboardAnalytics` y al tablero.
- Los servicios `listar` mantienen el orden de entrada del API; la página ordena copias de dueños y mascotas con una comparación española insensible a mayúsculas y diacríticos. Los servicios backend ordenan igualmente por nombre para que sus respuestas GET sean estables A–Z.
- Recepción busca dueños por nombre/correo/teléfono y mascotas por nombre/dueño con `normalizeSearchValue`; los formularios inline conservan la selección creada y no alteran contratos ni llamadas HTTP.
- `DashboardPage` muestra una sola vista principal: recepción guiada, Kanban o analítica.
- El resumen `GESTIÓN DIARIA · Hola, equipo` y el contador de atenciones se mantienen antes de la navegación y fuera del contenido condicional; el tablero dimensiona su fila de contenido para que el encabezado y la navegación permanezcan estables.
- `AttentionBoard` ofrece pills únicas para cuatro columnas simultáneas o una categoría enfocada. `Todas` filtra hoy localmente y limita a cuatro las tarjetas compactas más recientes por columna; la vista enfocada filtra por un calendario local inicializado en hoy y muestra el estado completo. Cada columna conserva scroll vertical independiente.
- Los días se calculan desde `fechaIngreso` en la zona local del navegador; el acceso `Ver todas →` abre el estado enfocado en hoy.
- `atencionService.reintentarNotificacion(id, email?)` llama `POST /atenciones/{id}/reintentar-notificacion` (enviando `{ email }` cuando se especifica un correo alterno). El backend reconstruye el evento del estado vigente, conserva `WORKER_SECRET_KEY` del lado servidor, retorna la atención actualizada al éxito y entrega error HTTP en caso de fallo.
- Durante la carga inicial, `DashboardPage` muestra el mensaje de despertar de Render tras 1,8 s; `request` mantiene AbortController y un timeout de 120 s.
- KPI: total de dueños y mascotas cargados; conteo por estado para `EN_ATENCION` y `LISTA_PARA_RECOGER`; tasa de correos = atenciones con `notificacionEnviada === true` / total de atenciones * 100, redondeada al entero más próximo. Denominador cero produce `0 %`.
- Los KPI de dueños/mascotas son globales; KPI dependientes de atenciones, servicios y especies se filtran por fechas calendario locales.
- Línea: Hoy y Últimos 7 días agrupan por fecha local; Todo agrupa por día si el historial cubre hasta 31 días y por mes si es mayor. Conserva buckets de cero y conecta puntos con curva SVG.
- Barras: conteo por los cuatro valores `TipoServicio` del rango, orden descendente y orden del enum como desempate.
- Donut: conteo/proporción de mascotas que tienen al menos una atención en el rango; sin mascotas en el rango muestra estado vacío.
- Búsqueda: comparación inmediata, insensible a mayúsculas y diacríticos, contra nombre de mascota, dueño y etiqueta de servicio. Se aplica junto al filtro de estado.
- Duración: diferencia entre la hora local actual y `fechaIngreso`, recalculada cada 60 segundos. A partir de 30 minutos, inclusive, una atención `EN_ATENCION` muestra alerta de demora.
- WhatsApp: resolución local `Atencion.mascotaId → Mascota.id → Mascota.duenoId → Dueno.id → Dueno.telefono`. El número se normaliza a dígitos; diez dígitos se consideran Colombia y reciben prefijo `57`; solo se admite un resultado de 8–15 dígitos. El texto se codifica como query string y el enlace usa `https://wa.me/`.
- CSV: exporta atenciones cuyo `fechaIngreso` corresponde al día local actual con nombre `atenciones-YYYY-MM-DD.csv`. Incluye fecha, mascota, dueño, correo, servicio, estado, notas y resultado de notificación; encabezados españoles, BOM UTF-8 y escape de comillas, separadores y saltos de línea.
- WhatsApp: mensaje precargado en español que identifica al dueño, la atención de la mascota, el servicio y el estado legible.
- Pie: marca PetCareFlow y año obtenido en ejecución del reloj del navegador.

## Iconos

- SVG en línea, `viewBox="0 0 24 24"`, trazo consistente, `aria-hidden="true"` junto a etiqueta visible. Los botones icon-only requieren `aria-label`.
- Usar iconos en cabecera, encabezados de formulario, selección de especie, insignias de estado y botones de crear, cambiar estado, buscar, exportar y WhatsApp.
- No se añade dependencia; los nombres de icono son una unión TypeScript cerrada.

## Estilos

- `src/index.css` con tokens Soft Slate oscuros por defecto y tema Papel/Crema.
- CSS Modules por componente (`*.module.css`).
- Mobile-First con `min-width`.
- `text-overflow: ellipsis` en nombres largos.
- Estados `:hover`, `:focus`, `:active` en interactivos.

## Accesibilidad

- `role="dialog"` y `aria-modal="true"` en el modal.
- `aria-live="polite"` en el contenedor de toasts.
- `alt` en imágenes y `aria-label` en botones con icono.
- Contraste WCAG AA en colores base.
- Foco visible en todos los interactivos.

## Pruebas (`src/**/*.test.tsx`)

- `App.test.tsx`: renderiza `PetCareFlow` y actualiza `document.title`.
- `OwnerForm.test.tsx`: validación de campos vacíos y correo inválido; submit deshabilitado durante la petición.
- `PetForm.test.tsx`: exige `duenoId`; carga dueños desde el servicio mockeado.
- `AttentionBoard.test.tsx`: renderiza tarjetas por estado; verifica límite de cuatro, orden reciente, `Ver todas →`, calendario y filtrado por día.
- `AttentionCard.test.tsx`: muestra alerta y acción de reintento si `notificacionEnviada === false`; botones contextuales según estado.
- `StatusUpdateModal.test.tsx`: confirma el texto explícito de cancelación terminal.
- `client.test.ts`: timeout con `AbortController`; lanza `ApiError` en 4xx/5xx.
- `atencionService.test.ts`: cada método llama a la URL y verbo correctos.
- Backend `AtencionServiceTest` y `AtencionControllerTest`: evento de reintento por estado, envío pendiente, respuesta actualizada, `409` y `502`.
- `useTheme.test.tsx`: tema oscuro inicial, toggle y restauración desde `localStorage`.
- `ReceptionWizard.test.tsx`: búsqueda y selección de dueño, altas inline, servicio y los últimos tres ingresos.
- `DashboardPage.test.tsx`: navegación exclusiva y toggle del tema.
- `DashboardPage.test.tsx`: resumen superior y contador permanecen visibles en las tres pestañas.
- `DashboardAnalytics.test.tsx`: KPI, rangos, buckets, tooltips SVG, servicios, especies y estado vacío.
- `AttentionBoard.test.tsx`: búsqueda por mascota/dueño/servicio y combinación con estado.
- `AttentionCard.test.tsx`: duración, umbral de 30 minutos y WhatsApp válido/no válido.
- `exportAtencionesCsv.test.ts`: día local, columnas, valores con comas/comillas/saltos y archivo vacío.
- `whatsapp.test.ts`: correlación de teléfono, normalización, prefijo colombiano, mensaje y rechazo de teléfonos no válidos.
- `Icon.test.tsx`: iconos decorativos y etiquetado accesible de botones icon-only.

## Contrato

- `docs/contracts/*.json` es la fuente de verdad. Los tipos TypeScript deben coincidir exactamente con los campos de esos contratos.

## Despliegue

- `npm run build` debe compilar sin errores.
- `npx --yes vercel@68.2.0 --prod` con `VITE_API_URL` apuntando al backend en Render.
- El único contrato REST agregado es `POST /api/v1/atenciones/{id}/notificacion/reintentar`; no se publica el secreto del Worker en variables `VITE_*`.

## Rediseño UX/UI — navegación por vistas y recepción guiada

### Decisiones de arquitectura

- `DashboardPage.tsx` sigue siendo el propietario de los datos compartidos, crea dueño/mascota/atención y ahora controla la vista principal y el tema persistido. No se introducen rutas ni dependencias nuevas.
- `Header.tsx` recibe tema y callback del toggle; `DashboardPage` limita la vista visible a Recepción, Tablero operativo o Analítica y métricas.
- Se agrega `components/ReceptionWizard.tsx` con estado local para paso, dueño, mascota y servicio. Reutiliza `OwnerForm` y `PetForm` con callbacks tipados para seleccionar recursos creados; el formulario compacto del servicio pertenece al wizard. Los contratos REST permanecen intactos.
- `AttentionBoard.tsx` mantiene una sola barra de pills y agrega HTML5 drag-and-drop en las transiciones ya soportadas por la UI. `AttentionCard.tsx` mantiene botones de acción para operar sin drag-and-drop y resalta datos legibles; muestra el `id` existente en segundo plano.
- `getAnalyticsData` recibe un rango local. Los KPI de dueños/mascotas continúan globales; métricas de atenciones, barras y distribución de especies derivada de mascotas atendidas respetan el rango.
- Los charts SVG conservan `aria-label` descriptivo y añaden `<title>` por marca/segmento para tooltips nativos al hover/foco. Se eliminan resúmenes visuales y leyendas de texto redundantes.
- `index.css` define tokens Soft Slate oscuro por defecto y Papel/Crema claro; los CSS Modules consumen tokens para fondos, bordes, texto, campos, estados y alertas.

### Requirement Mapping

| Requirement | Implementation | Verification |
|---|---|---|
| REQ-005-36, REQ-005-37 | `index.css`, `Header.tsx`, `useTheme.ts` | Tema predeterminado, toggle y persistencia |
| REQ-005-38 | `DashboardPage.tsx` | Navegación exclusiva y contenido de vista activa |
| REQ-005-39 | `ReceptionWizard.tsx`, `OwnerForm.tsx` | Búsqueda, alta inline y selección del dueño creado |
| REQ-005-40 | `ReceptionWizard.tsx`, `PetForm.tsx` | Filtrado por dueño, alta vinculada y selección de mascota creada |
| REQ-005-41, REQ-005-42 | `ReceptionWizard.tsx` | Confirmación y últimos tres ingresos por fecha |
| REQ-005-43, REQ-005-45 | `AttentionBoard.tsx`, CSS Modules | Pills, scroll interno y transiciones válidas en drag-and-drop |
| REQ-005-44 | `AttentionCard.tsx` | Jerarquía legible con ID real `#n` |
| REQ-005-46, REQ-005-47 | `utils/analytics.ts`, `DashboardAnalytics.tsx`, SVG charts | Rangos locales, bucketing, tooltips y sin listas visibles |
| REQ-005-48 | Tests frontend, build y contratos | `npm test -- --run`, `npm run build` y contratos existentes intactos salvo reintento |
| REQ-005-49 | `DashboardPage.tsx`, `DashboardPage.module.css` | Navegar entre las tres pestañas conserva visible el resumen y contador |
| REQ-005-50, REQ-005-51 | `AttentionBoard.tsx`, `AttentionCard.tsx`, CSS Modules | Cuatro tarjetas recientes en `Todas`; calendario local en estado enfocado |
| REQ-005-52 | `AttentionCard.tsx`, `atencionService.ts`, backend `AtencionController`/`AtencionService` | Reintento sin exponer claves; eventos por estado y errores explícitos |
| REQ-005-53 | `DashboardPage.tsx`, `StatusUpdateModal.tsx`, `client.ts` | Aviso de Render, espera HTTP de 120 s y confirmación de cancelación terminal |

### Secuencia de tareas

1. T-005-36 define requisitos UX y trazabilidad (completado antes del código).
2. T-005-37 a T-005-41 implementan tema, navegación y wizard; dueño y mascota se reutilizan con callbacks de selección tipados.
3. T-005-42 y T-005-43 rediseñan el tablero; dependen de la navegación y preservan el flujo de transición vigente.
4. T-005-44 y T-005-45 implementan los rangos y tooltips sin alterar contratos; el filtrado de mascotas se deriva de las atenciones cargadas.
5. T-005-46 añade pruebas de los comportamientos anteriores y de responsive; T-005-47 sincroniza toda la documentación.
6. T-005-48 valida localmente y T-005-49 publica/depliega en el orden autorizado por la tarea.