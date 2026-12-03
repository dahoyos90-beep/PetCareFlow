# Tasks 003 - Gestion de atenciones

- [ ] T-003-1: Crear enums `TipoServicio` y `EstadoAtencion`.
- [ ] T-003-2: Crear entidad `Atencion` con `@ManyToOne` hacia `Mascota`, restricciones SQL y `AtencionRepository` con `findByEstado`.
- [ ] T-003-3: Crear DTOs `AtencionRequestDTO`, `AtencionEstadoRequestDTO` y `AtencionResponseDTO`.
- [ ] T-003-4: Implementar `WorkerNotificationClient` con `RestClient`, `x-api-key`, timeout 5s y captura segura de errores (RN-07).
- [ ] T-003-5: Implementar `AtencionService` (`crear`, `cambiarEstado`, `listar`) con RN-03, RN-04, RN-05 y RN-07.
- [ ] T-003-6: Implementar `AtencionController` (`POST`, `GET ?estado=`, `PATCH /{id}/estado`).
- [ ] T-003-7: Implementar excepciones `MascotaNoEncontradaException`, `AtencionNoEncontradaException` y `TransicionInvalidaException` mapeadas a 404 y 409 en `GlobalExceptionHandler`.
- [ ] T-003-8: Escribir `AtencionServiceTest` con los 11 casos definidos en el plan.
- [ ] T-003-9: Escribir `AtencionControllerTest` con MockMvc para los 8 casos definidos en el plan.
- [ ] T-003-10: Ejecutar `mvn test` → todos los tests verdes.
- [ ] T-003-11: Verificar el contrato contra `docs/contracts/atencion.json`.
- [ ] T-003-12: Commit `feat(backend): implementar gestion de atenciones` y tag `spec-003`.