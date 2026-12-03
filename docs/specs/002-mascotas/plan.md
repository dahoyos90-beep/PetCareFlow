# Plan 002 - Gestion de mascotas

## Backend — Enum

- `Especie`: `PERRO`, `GATO`, `OTRO`.

## Backend — Entidad y repositorio

- Entidad `Mascota`: `id` (BIGSERIAL), `nombre` (VARCHAR 80, NOT NULL), `especie` (VARCHAR 30, NOT NULL, enum), `raza` (VARCHAR 80, NULL), `pesoKg` (NUMERIC(5,2), NULL, CHECK > 0), `notasCuidado` (TEXT, NULL), `duenoId` (BIGINT, NOT NULL, FK → `duenos.id`).
- Relación `@ManyToOne` hacia `Dueno` con `fetch = LAZY`.
- `MascotaRepository extends JpaRepository<Mascota, Long>`.

## Backend — DTOs

- `MascotaRequestDTO`: `nombre` (`@NotBlank`), `especie` (`@NotNull`, enum), `raza` (opcional), `pesoKg` (opcional, `@Positive`), `notasCuidado` (opcional), `duenoId` (`@NotNull`).
- `MascotaResponseDTO`: `id`, `nombre`, `especie`, `raza`, `pesoKg`, `notasCuidado`, `duenoId`, `duenoNombre`, `duenoCorreo`.

## Backend — Service

- `MascotaService`:
  - `crear(MascotaRequestDTO)`: valida que `duenoId` exista con `duenoRepository.findById`; si no existe lanza `DuenoNoEncontradoException` (→ 404); persiste y devuelve `MascotaResponseDTO` con datos del dueño.
  - `listar()`: devuelve todas las mascotas con datos del dueño.

## Backend — Controller

- `MascotaController`:
  - `POST /api/v1/mascotas` → `201 Created` con `MascotaResponseDTO`.
  - `GET /api/v1/mascotas` → `200 OK` con `List<MascotaResponseDTO>`.

## Backend — Manejo de errores

- `DuenoNoEncontradoException` mapeada a `404` en `GlobalExceptionHandler`.
- Validaciones de `@NotBlank`, `@NotNull`, `@Positive` y enum inválido mapeadas a `400`.

## Pruebas

- `MascotaServiceTest`:
  - Crear mascota con dueño válido → persiste y devuelve DTO con datos del dueño.
  - `duenoId` inexistente → lanza `DuenoNoEncontradoException`.
  - `pesoKg` <= 0 → lanza `ConstraintViolationException`.
  - `especie` inválida → lanza `HttpMessageNotReadableException`.
  - Listar → devuelve lista vacía y lista con registros.
- `MascotaControllerTest` (MockMvc):
  - `POST` válido → 201.
  - `POST` `duenoId` inexistente → 404.
  - `POST` `pesoKg` <= 0 → 400.
  - `POST` `especie` inválida → 400.
  - `GET` → 200 con lista.

## Contrato

- `docs/contracts/mascota.json` ya existe y es la fuente de verdad. La implementación debe ajustarse a él, no al revés.