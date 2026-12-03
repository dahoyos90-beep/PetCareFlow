# Plan 001 - Gestion de duenos

## Backend — Entidad y repositorio

- Entidad `Dueno`: `id` (BIGSERIAL), `nombre` (VARCHAR 120, NOT NULL), `correo` (VARCHAR 150, NOT NULL, UNIQUE), `telefono` (VARCHAR 20, NOT NULL), `creadoEn` (TIMESTAMP, DEFAULT NOW()).
- `DuenoRepository extends JpaRepository<Dueno, Long>` con `boolean existsByCorreo(String correo)`.

## Backend — DTOs

- `DuenoRequestDTO`: `nombre`, `correo`, `telefono` con `@NotBlank` y `@Email`.
- `DuenoResponseDTO`: `id`, `nombre`, `correo`, `telefono`, `creadoEn`.

## Backend — Service

- `DuenoService`:
  - `crear(DuenoRequestDTO)`: valida unicidad con `existsByCorreo`; si existe lanza `CorreoDuplicadoException` (→ 409); persiste y devuelve `DuenoResponseDTO`.
  - `listar()`: devuelve todos los dueños como `List<DuenoResponseDTO>`.

## Backend — Controller

- `DuenoController`:
  - `POST /api/v1/duenos` → `201 Created` con `DuenoResponseDTO`.
  - `GET /api/v1/duenos` → `200 OK` con `List<DuenoResponseDTO>`.

## Backend — Manejo de errores

- `CorreoDuplicadoException` mapeada a `409` en `GlobalExceptionHandler`.
- Validaciones de `@NotBlank`/`@Email` mapeadas a `400` con el JSON estándar `{ timestamp, status, error, message, path }`.

## Pruebas

- `DuenoServiceTest`:
  - Crear dueño válido → persiste y devuelve DTO.
  - Correo duplicado → lanza `CorreoDuplicadoException`.
  - Listar → devuelve lista vacía y lista con registros.
- `DuenoControllerTest` (MockMvc):
  - `POST` válido → 201.
  - `POST` correo inválido → 400.
  - `POST` campos vacíos → 400.
  - `POST` correo duplicado → 409.
  - `GET` → 200 con lista.

## Contrato

- `docs/contracts/dueno.json` ya existe y es la fuente de verdad. La implementación debe ajustarse a él, no al revés.