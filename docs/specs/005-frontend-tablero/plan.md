# Plan 005 - Frontend y tablero operativo

## Estructura

- `frontend/`
  - `src/types/` → una interfaz por archivo.
  - `src/api/` → `client.ts` y servicios por entidad.
  - `src/hooks/` → hooks de estado y efectos.
  - `src/components/` → componentes presentacionales.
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
  - `AbortController` con timeout 10s.
  - Cabecera `Content-Type: application/json`.
  - Parseo de JSON.
  - Si `!response.ok`, lanza `ApiError` con `status`, `message` y `path`.
- Prohibido `fetch` fuera de este archivo.

## Servicios (`src/api/`)

- `duenoService.ts`: `crear`, `listar`.
- `mascotaService.ts`: `crear`, `listar`.
- `atencionService.ts`: `crear`, `listar(estado?)`, `cambiarEstado(id, body)`.

## Hooks (`src/hooks/`)

- `useDuenos()`: carga y expone dueños.
- `useMascotas()`: carga y expone mascotas.
- `useAtenciones(estado?)`: carga y expone atenciones filtradas.
- `useToast()`: cola de toasts con auto-dismiss.
- `useAsyncAction()`: envuelve una promesa con `loading`, `error` y `success`.

## Componentes (`src/components/`)

- `Header.tsx`: título `PetCareFlow`.
- `OwnerForm.tsx`: formulario de dueño con validación en `onBlur`.
- `PetForm.tsx`: formulario de mascota con selector de dueños.
- `AttentionBoard.tsx`: filtros por estado y grid de tarjetas.
- `AttentionCard.tsx`: tarjeta con datos, acciones contextuales y alerta amarilla si `notificacionEnviada === false`.
- `StatusUpdateModal.tsx`: modal para añadir notas antes de cambiar estado.
- `Toast.tsx` y `ToastContainer.tsx`: notificaciones.
- `EmptyState.tsx`: mensaje cuando una lista está vacía.
- `ErrorBanner.tsx`: banner cuando falla una carga.

## Página (`src/pages/`)

- `DashboardPage.tsx`: compone formularios y tablero; orquesta hooks y acciones.

## Componentes de analítica y herramientas (`src/components/`, `src/utils/`)

- `DashboardAnalytics.tsx`: recibe los dueños, mascotas y atenciones ya cargados, calcula los cinco KPI y compone las gráficas.
- `AttentionBoard.tsx`: conserva filtro de estado, añade búsqueda normalizada en vivo y controles de exportación; resuelve teléfonos por las relaciones de datos existentes.
- `AttentionCard.tsx`: representa el estado con icono, muestra duración desde `fechaIngreso`, alerta las atenciones activas de al menos 30 minutos y ofrece enlace WhatsApp cuando el teléfono asociado es válido.
- `Footer.tsx`: pie institucional con año actual.
- `Icon.tsx`: conjunto SVG local y tipado para huella, dueños, mascotas, especies, servicios, estados, búsqueda, descarga, WhatsApp y acciones. No añadir dependencia de iconos.
- `LineChart.tsx`, `ServiceBarChart.tsx`, `SpeciesDonutChart.tsx`: visualizaciones SVG responsive, accesibles con `role="img"`, nombre y resumen textual. La línea se dibuja con segmentos Bézier curvos; barras y donut incluyen etiquetas y valores.

## Analítica y reglas locales

- Los servicios API y sus contratos permanecen sin cambios. `DashboardPage` pasa los resultados ya cargados a `DashboardAnalytics` y al tablero.
- Los servicios `listar` mantienen el orden de entrada del API; la página ordena copias de dueños y mascotas con una comparación española insensible a mayúsculas y diacríticos. Los servicios backend ordenan igualmente por nombre para que sus respuestas GET sean estables A–Z.
- `PetForm` incorpora un filtro local de dueños sobre nombre, correo y teléfono; `AttentionForm` filtra localmente mascotas por nombre de mascota y dueño. Los filtros reutilizan `normalizeSearchValue` y no alteran contratos ni llamadas HTTP.
- Las tres tarjetas superiores y sus formularios usan stretch; cada formulario lleva su botón de envío al final para alinear las acciones.
- `DashboardPage` presenta formularios, `AttentionBoard` y luego `DashboardAnalytics`, en ese orden.
- `AttentionBoard` ofrece una barra de pestañas para cuatro columnas simultáneas o una categoría única. Las cuatro columnas tienen altura común, las tarjetas desplazan verticalmente dentro de cada columna y el tablero permite desplazamiento horizontal cuando no caben.
- KPI: total de dueños y mascotas cargados; conteo por estado para `EN_ATENCION` y `LISTA_PARA_RECOGER`; tasa de correos = atenciones con `notificacionEnviada === true` / total de atenciones * 100, redondeada al entero más próximo. Denominador cero produce `0 %`.
- Línea: siete fechas calendario según la zona local del navegador, incluyendo hoy; agrupa por `fechaIngreso`, conserva fechas con valor cero y conecta puntos con curva SVG.
- Barras: conteo por los cuatro valores `TipoServicio` entre todas las atenciones cargadas, orden descendente y orden del enum como desempate.
- Donut: conteo/proporción entre las mascotas cargadas para cada `Especie`; sin mascotas se muestra estado vacío en vez de segmentos inválidos.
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

- `src/index.css` con variables en `:root` (colores, tipografía, espaciados).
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
- `AttentionBoard.test.tsx`: renderiza tarjetas por estado; filtra al cambiar el filtro.
- `AttentionCard.test.tsx`: muestra alerta amarilla si `notificacionEnviada === false`; botones contextuales según estado.
- `client.test.ts`: timeout con `AbortController`; lanza `ApiError` en 4xx/5xx.
- `atencionService.test.ts`: cada método llama a la URL y verbo correctos.
- `DashboardAnalytics.test.tsx`: valida KPI, buckets de siete días, servicios, especies y estados vacíos.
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
- Analítica, visualizaciones y herramientas usan exclusivamente datos frontend existentes; no cambiar `docs/contracts/*.json`, servicios HTTP ni rutas backend.