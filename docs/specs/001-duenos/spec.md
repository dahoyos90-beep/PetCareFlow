# 001 - Gestion de duenos

## Objetivo

Implementar el registro y listado de dueños de mascotas aplicando validación de campos obligatorios, formato de correo y unicidad de correo, de modo que cada mascota quede vinculada a un propietario con un canal de notificación válido.

## Historias

- Como operador de recepción, quiero registrar un dueño con nombre, correo electrónico y teléfono para asociarle mascotas y enviarle notificaciones.
- Como operador de recepción, quiero ver la lista de dueños registrados para seleccionar uno al crear una mascota.
- Como operador de recepción, quiero que el sistema me impida registrar dos dueños con el mismo correo para no duplicar notificaciones.

## Criterios de aceptación

- [x] `POST /api/v1/duenos` con `nombre`, `correo` válido y `telefono` retorna `201` y persiste en la tabla `duenos`.
- [x] Si el `correo` ya existe, retorna `409 Conflict` con mensaje claro.
- [x] Si el `correo` tiene formato inválido o faltan campos obligatorios, retorna `400 Bad Request`.
- [x] `GET /api/v1/duenos` retorna `200` con la lista de dueños (o `[]` si no hay registros).
- [x] Existe al menos un test unitario de servicio y un test de controlador (MockMvc) por cada caso anterior y todos pasan.
- [x] El contrato `docs/contracts/dueno.json` coincide exactamente con lo implementado.

## Fuera de alcance

- Edición y eliminación de dueños.
- Búsqueda por nombre o correo.
- Paginación de la lista (se añadirá si crece el volumen).