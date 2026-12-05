# Tasks 002 - Gestion de mascotas

- [x] T-002-1: Crear enum `Especie` (`PERRO`, `GATO`, `OTRO`).
- [x] T-002-2: Crear entidad `Mascota` con `@ManyToOne` hacia `Dueno`, restricciones SQL y `MascotaRepository`.
- [x] T-002-3: Crear `MascotaRequestDTO` con validaciones y `MascotaResponseDTO` con datos del dueño.
- [x] T-002-4: Implementar `MascotaService` (`crear`, `listar`) con validación de `duenoId` existente.
- [x] T-002-5: Implementar `MascotaController` (`POST`, `GET`) y `DuenoNoEncontradoException` mapeada a 404 en `GlobalExceptionHandler`.
- [x] T-002-6: Escribir `MascotaServiceTest` con los 5 casos definidos en el plan.
- [x] T-002-7: Escribir `MascotaControllerTest` con MockMvc para 201, 404, 400 (dos casos) y 200.
- [x] T-002-8: Ejecutar `mvn test` → todos los tests verdes.
- [x] T-002-9: Verificar el contrato contra `docs/contracts/mascota.json`.
- [x] T-002-10: Registrar en Git la implementacion ya incluida en el commit inicial y crear el tag `spec-002`.