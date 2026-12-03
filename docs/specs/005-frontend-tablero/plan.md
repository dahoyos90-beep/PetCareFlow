# Plan 005 - Frontend y tablero operativo

## Estructura

- `frontend/`
  - `src/types/` → una interfaz por archivo.
  - `src/api/` → `client.ts` y servicios por entidad.
  - `src/hooks/` → hooks de estado y efectos.
  - `src/components/` → componentes presentacionales.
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

## Contrato

- `docs/contracts/*.json` es la fuente de verdad. Los tipos TypeScript deben coincidir exactamente con los campos de esos contratos.

## Despliegue

- `npm run build` debe compilar sin errores.
- `npx vercel --prod` con `VITE_API_URL` apuntando al backend en Railway.