# Plan 003 - Gestion de atenciones

## Backend — Enums

- `TipoServicio`: `BANO_Y_CORTE`, `GUARDERIA_DIA`, `CONSULTA_GENERAL`, `DESPARASITACION`.
- `EstadoAtencion`: `EN_ATENCION`, `LISTA_PARA_RECOGER`, `ENTREGADA`, `CANCELADA`.

## Backend — Entidad y repositorio

- Entidad `Atencion`: `id` (BIGSERIAL), `mascotaId` (BIGINT, NOT NULL, FK → `mascotas.id`), `tipoServicio` (VARCHAR 40, NOT NULL, enum), `estado` (VARCHAR 30, NOT NULL, enum), `notasServicio` (TEXT, NULL), `notificacionEnviada` (BOOLEAN, NOT NULL, DEFAULT FALSE), `fechaIngreso` (TIMESTAMP, NOT NULL, DEFAULT NOW()), `fechaActualizacion` (TIMESTAMP, NOT NULL, DEFAULT NOW()).
- Relación `@ManyToOne` hacia `Mascota` con `fetch = LAZY`.
- `AtencionRepository extends JpaRepository<Atencion, Long>` con `List<Atencion> findByEstado(EstadoAtencion estado)`.

## Backend — DTOs

- `AtencionRequestDTO`: `mascotaId` (`@NotNull`), `tipoServicio` (`@NotNull`, enum), `notasServicio` (opcional).
- `AtencionEstadoRequestDTO`: `estado` (`@NotNull`, enum), `notasServicio` (opcional).
- `ReintentarNotificacionRequestDTO`: `email` (opcional; cuando no es nulo ni blanco, se valida formato de correo electrónico).
- `AtencionResponseDTO`: `id`, `mascotaId`, `mascotaNombre`, `duenoNombre`, `duenoCorreo`, `tipoServicio`, `estado`, `notasServicio`, `notificacionEnviada`, `fechaIngreso`, `fechaActualizacion`.

## Backend — WorkerNotificationClient

- Clase `WorkerNotificationClient` que usa `RestClient` con:
  - `baseUrl = ${WORKER_URL}`.
  - Cabecera `x-api-key: ${WORKER_SECRET_KEY}`.
  - Timeout de conexión/lectura de 5s.
  - Método `enviarNotificacion(NotificationPayload payload)` que devuelve `boolean` (`true` si 200, `false` si 4xx/5xx/timeout).
  - Captura `RestClientException` y loguea, sin propagar la excepción. No reintenta automáticamente.

## Backend — Service

- `AtencionService`:
  - `crear(AtencionRequestDTO)`:
    - Valida `mascotaId` existente (`mascotaRepository.findById`); si no, lanza `MascotaNoEncontradaException` (→ 404).
    - Fuerza `estado = EN_ATENCION` (RN-03).
    - Confirma la atención en una transacción antes de invocar `WorkerNotificationClient` con evento `INGRESO_SERVICIO`.
    - Si el Worker responde 200, actualiza `notificacionEnviada = true` en una segunda transacción; si falla, responde con la atención persistida y `notificacionEnviada = false` (RN-07).
    - Devuelve `AtencionResponseDTO`.
  - `cambiarEstado(id, AtencionEstadoRequestDTO)`:
    - Busca atención; si no existe, lanza `AtencionNoEncontradaException` (→ 404).
    - Valida transición con `validarTransicion(estadoActual, nuevoEstado)` (RN-04); si inválida, lanza `TransicionInvalidaException` (→ 409).
    - Actualiza `estado`, `notasServicio` y `fechaActualizacion`, y confirma esos cambios en una transacción antes de llamar al Worker.
    - Según matriz (RN-05):
      - `LISTA_PARA_RECOGER` → evento `MASCOTA_LISTA`.
      - `CANCELADA` → evento `ATENCION_CANCELADA`.
      - `ENTREGADA` → **no** invoca al Worker.
    - Si el Worker responde 200, actualiza `notificacionEnviada = true` en una segunda transacción; ante error/timeout deja `false` y conserva el cambio de estado (RN-07).
    - Devuelve `AtencionResponseDTO`.
  - `listar(Optional<EstadoAtencion> estado)`: filtra por estado si viene, retorna todas si no.
  - `reintentarNotificacion(Long id, String emailAlterno)`: verifica `notificacionEnviada == false` y estado notificable, usa `emailAlterno.trim()` si no es nulo/blanco o `atencion.duenoCorreo()` en caso contrario, invoca al Worker y marca `notificacionEnviada = true` si responde OK.

## Backend — Controller

- `AtencionController`:
  - `POST /api/v1/atenciones` → `201 Created`.
  - `GET /api/v1/atenciones?estado=...` → `200 OK`.
  - `PATCH /api/v1/atenciones/{id}/estado` → `200 OK`.
  - `POST /api/v1/atenciones/{id}/reintentar-notificacion` (y alias `/{id}/notificacion/reintentar`) con `ReintentarNotificacionRequestDTO` opcional → `200 OK`, `400` si `email` es inválido, `409` si no está pendiente, `502` si falla el Worker.

## Backend — Manejo de errores

- `MascotaNoEncontradaException` → `404`.
- `AtencionNoEncontradaException` → `404`.
- `TransicionInvalidaException` → `409`.
- Validaciones y enums inválidos → `400`.

## Pruebas

- `AtencionServiceTest`:
  - Crear atención válida → estado `EN_ATENCION` y `notificacionEnviada = true` (Worker mock OK).
  - Crear atención con `mascotaId` inexistente → `MascotaNoEncontradaException`.
  - Crear atención con Worker fallido → persiste con `notificacionEnviada = false` (RN-07).
  - `EN_ATENCION → LISTA_PARA_RECOGER` → dispara `MASCOTA_LISTA`.
  - `EN_ATENCION → CANCELADA` → dispara `ATENCION_CANCELADA`.
  - `LISTA_PARA_RECOGER → ENTREGADA` → **no** dispara Worker.
  - `EN_ATENCION → ENTREGADA` → `TransicionInvalidaException`.
  - `ENTREGADA → LISTA_PARA_RECOGER` → `TransicionInvalidaException`.
  - `CANCELADA → LISTA_PARA_RECOGER` → `TransicionInvalidaException`.
  - `listar(Optional.empty)` → todas.
  - `listar(Optional.of(EN_ATENCION))` → solo `EN_ATENCION`.
- `AtencionControllerTest` (MockMvc):
  - `POST` válido → 201.
  - `POST` `mascotaId` inexistente → 404.
  - `POST` `tipoServicio` inválido → 400.
  - `PATCH` transición válida → 200.
  - `PATCH` transición inválida → 409.
  - `PATCH` id inexistente → 404.
  - `GET ?estado=` válido → 200.
  - `GET ?estado=` inválido → 400.

## Contrato

- `docs/contracts/atencion.json` ya existe y es la fuente de verdad. La implementación debe ajustarse a él, no al revés.