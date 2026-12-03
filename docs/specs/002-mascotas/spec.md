# 002 - Gestion de mascotas

## Objetivo

Implementar el registro y listado de mascotas asociadas obligatoriamente a un dueño existente, almacenando especie, raza, peso y notas de cuidado para documentar sus condiciones antes del servicio.

## Historias

- Como operador de recepción, quiero registrar una mascota vinculada a un dueño existente indicando especie, raza, peso y notas de cuidado para documentar sus condiciones antes del servicio.
- Como operador de recepción, quiero ver la lista de mascotas con los datos básicos de su dueño para seleccionar una al crear una atención.
- Como operador de recepción, quiero que el sistema me impida registrar una mascota con un dueño inexistente para evitar registros huérfanos.

## Criterios de aceptación

- [x] `POST /api/v1/mascotas` con `nombre`, `especie` (`PERRO`, `GATO`, `OTRO`), `raza`, `pesoKg` > 0, `notasCuidado` y `duenoId` existente retorna `201` con los datos del dueño incluidos.
- [x] Si el `duenoId` no existe, retorna `404 Not Found`.
- [x] Si `pesoKg` <= 0 o `especie` es inválida, retorna `400 Bad Request`.
- [x] El campo `notasCuidado` permite registrar alergias o indicaciones especiales visibles en la orden.
- [x] `GET /api/v1/mascotas` retorna `200` con la lista de mascotas (o `[]` si no hay registros).
- [x] Existe al menos un test unitario de servicio y un test de controlador (MockMvc) por cada caso anterior y todos pasan.
- [x] El contrato `docs/contracts/mascota.json` coincide exactamente con lo implementado.

## Fuera de alcance

- Edición y eliminación de mascotas.
- Historial clínico completo o vacunas.
- Búsqueda por nombre o especie.
- Paginación de la lista (se añadirá si crece el volumen).