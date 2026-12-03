# 005 - Frontend y tablero operativo

## Objetivo

Construir la SPA en React 19 + TypeScript + Vite para gestionar dueños, mascotas y atenciones en el tablero operativo, con cliente HTTP único, manejo centralizado de errores, feedback visual del envío de correo y accesibilidad básica.

## Historias

- Como operador, quiero registrar un dueño desde un formulario para asociarle mascotas y enviarle notificaciones.
- Como operador, quiero registrar una mascota vinculada a un dueño existente indicando especie, raza, peso y notas de cuidado.
- Como operador, quiero abrir una atención para una mascota seleccionando el servicio y notas de ingreso.
- Como operador, quiero ver un tablero con tarjetas por estado (`EN_ATENCION`, `LISTA_PARA_RECOGER`, `ENTREGADA`, `CANCELADA`) y filtros para gestionar el flujo diario.
- Como operador, quiero marcar una atención como `LISTA_PARA_RECOGER`, `ENTREGADA` o `CANCELADA` desde la tarjeta.
- Como operador, quiero ver un toast de confirmación o error tras cada operación.
- Como operador, quiero ver una alerta amarilla cuando `notificacionEnviada === false`.

## Criterios de aceptación

- [ ] La app muestra `PetCareFlow` en la cabecera y en el título de la pestaña (`document.title`).
- [ ] El formulario de dueño valida campos vacíos y formato de correo antes de enviar, con feedback en `onBlur`.
- [ ] El formulario de mascota exige `duenoId` existente y muestra el selector de dueños cargado desde la API.
- [ ] El tablero muestra tarjetas agrupadas o filtrables por estado.
- [ ] Los botones de acción cambian según el estado: `Lista para Recoger` y `Cancelar` en `EN_ATENCION`; `Entregar` en `LISTA_PARA_RECOGER`.
- [ ] Cada acción dispara el `PATCH` correspondiente y actualiza la tarjeta sin recargar la página.
- [ ] Toast de confirmación en éxito y toast de error en fallo de red.
- [ ] Alerta amarilla visible en tarjetas con `notificacionEnviada === false`.
- [ ] Empty state visible cuando una lista viene vacía.
- [ ] Botón de envío se deshabilita mientras la petición está en curso.
- [ ] Todas las peticiones usan `src/api/client.ts` con `AbortController` y timeout.
- [ ] Todos los tests pasan con `npm test -- --run`.
- [ ] El contrato TypeScript coincide con `docs/contracts/*.json`.

## Fuera de alcance

- Login o autenticación.
- Paginación o virtualización del tablero (se añadirá si supera 50 tarjetas).
- Edición de dueños, mascotas o atenciones ya creadas.
- Filtros avanzados por fecha, servicio o dueño.
- Modo oscuro o temas personalizados.