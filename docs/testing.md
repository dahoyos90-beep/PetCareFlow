# testing.md — PetCareFlow

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Principios de prueba                                    -->
<!-- Reglas duras: toda task con código incluye pruebas; ninguna     -->
<!-- task se marca [x] si las pruebas fallan.                        -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Principios

- **Toda task que agrega código incluye sus pruebas.**
- **Ninguna task se marca `[x]` si las pruebas fallan.**
- **Ninguna spec se cierra sin suite verde** en las 3 capas.
- **No se mockean reglas de negocio**, solo dependencias externas (BD, Worker, Resend, HTTP).
- **Los tests siguen los criterios de aceptación** de cada `spec.md`.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Backend — pruebas unitarias e integración               -->
<!-- Qué se prueba, con qué herramienta y cómo se corre.             -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Backend (JUnit 5 + MockMvc + Mockito)

### Unitarias (Service)
- `DuenoServiceTest`: correo duplicado (RN-01), validaciones, `existsByCorreo`.
- `MascotaServiceTest`: FK dueño inexistente (RN-02), enum `Especie` inválido, `pesoKg <= 0`.
- `AtencionServiceTest`:
  - Estado inicial forzado `EN_ATENCION` (RN-03).
  - Transiciones válidas e inválidas (RN-04) → `409`.
  - Estados terminales bloqueados → `409`.
  - Matriz de disparo (RN-05): `INGRESO_SERVICIO`, `MASCOTA_LISTA`, `ATENCION_CANCELADA`, y **no** envío en `ENTREGADA`.
  - Fallo del Worker → `notificacionEnviada = false` sin rollback (RN-07).

### Integración (Controller con MockMvc)
- `DuenoControllerTest`: `POST /api/v1/duenos` (201, 400, 409), `GET` (200).
- `MascotaControllerTest`: `POST /api/v1/mascotas` (201, 400, 404), `GET` (200).
- `AtencionControllerTest`: `POST` (201, 400, 404), `PATCH /{id}/estado` (200, 404, 409), `GET ?estado=` (200, 400).
- `HealthControllerTest`: `GET /api/v1/health` (200).

### Comando
```bash
cd backend
mvn test