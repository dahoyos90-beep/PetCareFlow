# Tasks 001 - Gestion de duenos

- [x] T-001-1: Crear entidad `Dueno` con restricciones SQL (`UNIQUE` en `correo`) y `DuenoRepository` con `existsByCorreo`.
- [x] T-001-2: Crear `DuenoRequestDTO` con `@NotBlank`, `@Email` y `DuenoResponseDTO`.
- [x] T-001-3: Implementar `DuenoService` (`crear`, `listar`) con validación de unicidad.
- [x] T-001-4: Implementar `DuenoController` (`POST`, `GET`) y `CorreoDuplicadoException` mapeada a 409 en `GlobalExceptionHandler`.
- [x] T-001-5: Escribir `DuenoServiceTest` con los 3 casos definidos en el plan.
- [x] T-001-6: Escribir `DuenoControllerTest` con MockMvc para 201, 400 (dos casos) y 409.
- [x] T-001-7: Ejecutar `mvn test` → todos los tests verdes.
- [x] T-001-8: Verificar el contrato contra `docs/contracts/dueno.json`.
- [x] T-001-9: Registrar en Git la implementacion ya incluida en el commit inicial y crear el tag `spec-001`.