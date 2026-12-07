# 003 - Gestion de atenciones

## Objetivo

Implementar la creación, consulta filtrable y cambio de estado de atenciones, con estado inicial forzado `EN_ATENCION`, máquina de estados unidireccional, disparo de notificaciones al Cloudflare Worker según el evento y tolerancia a fallos del Worker sin perder la transacción en PostgreSQL.

## Historias

- Como operador, quiero abrir una orden de atención para una mascota seleccionando el servicio y notas de ingreso para iniciar su seguimiento y notificar al dueño.
- Como operador, quiero marcar una atención como `LISTA_PARA_RECOGER` agregando observaciones finales para avisar inmediatamente al dueño por correo.
- Como operador, quiero registrar la entrega final (`ENTREGADA`) o cancelación (`CANCELADA`) de una atención para mantener limpio el tablero operativo.
- Como operador, quiero consultar y filtrar las atenciones por estado para gestionar rápidamente el flujo diario.
- Como operador, quiero que si el servicio externo de correo falla temporalmente, la atención igual quede guardada y se me indique que la notificación quedó pendiente.

## Criterios de aceptación

- [x] `POST /api/v1/atenciones` crea la atención con estado forzado `EN_ATENCION` y dispara evento `INGRESO_SERVICIO` al Worker.
- [x] `PATCH /api/v1/atenciones/{id}/estado` aplica máquina de estados unidireccional: `EN_ATENCION → LISTA_PARA_RECOGER | CANCELADA`; `LISTA_PARA_RECOGER → ENTREGADA`; bloquea cambios desde `ENTREGADA` o `CANCELADA` con `409`.
- [x] Al pasar a `LISTA_PARA_RECOGER` dispara `MASCOTA_LISTA`; al pasar a `CANCELADA` dispara `ATENCION_CANCELADA`; al pasar a `ENTREGADA` **no** envía correo.
- [x] La atención y su estado se confirman en PostgreSQL antes de llamar síncronamente al Worker. Si este falla, responde 4xx/5xx o supera el timeout de 5 segundos, no se revierte la atención; se responde normalmente (`201` para POST, `200` para PATCH) con `notificacionEnviada = false` para indicar que la notificación quedó pendiente. No hay reintento automático.
- [x] `GET /api/v1/atenciones?estado=...` filtra por estado válido; sin parámetro retorna todas.
- [x] `POST /api/v1/atenciones/{id}/reintentar-notificacion` (y alias `/{id}/notificacion/reintentar`) reintenta el envío pendiente y acepta un body JSON opcional `{ "email": "..." }` para reenviar a un correo alterno validado (`400` si es inválido, `409` si no hay notificación pendiente, `502` si falla el Worker).
- [x] `PATCH` sobre atención inexistente retorna `404`.
- [x] `PATCH` con transición inválida retorna `409`.
- [x] Existe al menos un test unitario de servicio y un test de controlador (MockMvc) por cada caso anterior y todos pasan.
- [x] El contrato `docs/contracts/atencion.json` coincide exactamente con lo implementado.

## Fuera de alcance

- Edición de notas de servicio sin cambio de estado.
- Historial de transiciones (auditoría detallada).
- Paginación de la lista (se añadirá si crece el volumen).
- Reintento automático de notificaciones fallidas.