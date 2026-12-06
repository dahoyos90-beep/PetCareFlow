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
- Como operador, quiero consultar indicadores y gráficas calculados con los datos ya cargados para entender la operación sin cambiar los contratos del backend.
- Como operador, quiero buscar atenciones en tiempo real por mascota, dueño o servicio.
- Como operador, quiero identificar cuánto lleva abierta cada atención y detectar las que superan 30 minutos en atención.
- Como operador, quiero abrir WhatsApp con un mensaje prellenado para contactar al dueño desde una tarjeta.
- Como operador, quiero exportar a CSV las atenciones ingresadas hoy y reconocer la aplicación en su pie institucional.
- Como operador, quiero reconocer rápidamente formularios, especies, estados y acciones mediante iconos SVG accesibles.
- Como operador, quiero listas de dueños y mascotas ordenadas alfabéticamente para encontrar registros más rápido.
- Como operador, quiero filtrar en tiempo real los dueños por nombre, correo o teléfono al registrar mascotas.
- Como operador, quiero filtrar en tiempo real las mascotas por nombre o dueño al abrir una atención.
- Como operador, quiero las tres tarjetas de registro alineadas, con igual altura y acciones a la misma altura.
- Como operador, quiero consultar primero el flujo diario y después el resumen analítico.
- Como operador, quiero ver los cuatro estados del tablero en columnas iguales con desplazamiento interno y poder enfocar una categoría.

## Criterios de aceptación

- [x] La app muestra `PetCareFlow` en la cabecera y en el título de la pestaña (`document.title`).
- [x] El formulario de dueño valida campos vacíos y formato de correo antes de enviar, con feedback en `onBlur`.
- [x] El formulario de mascota exige `duenoId` existente y muestra el selector de dueños cargado desde la API.
- [x] El tablero muestra tarjetas agrupadas o filtrables por estado.
- [x] Los botones de acción cambian según el estado: `Lista para Recoger` y `Cancelar` en `EN_ATENCION`; `Entregar` en `LISTA_PARA_RECOGER`.
- [x] Cada acción dispara el `PATCH` correspondiente y actualiza la tarjeta sin recargar la página.
- [x] El modal para cambiar estado admite una nota de servicio opcional; cancelar no requiere motivo y la nota ingresada se envía por el contrato existente.
- [x] Toast de confirmación en éxito y toast de error en fallo de red.
- [x] Alerta amarilla visible en tarjetas con `notificacionEnviada === false`.
- [x] Empty state visible cuando una lista viene vacía.
- [x] Botón de envío se deshabilita mientras la petición está en curso.
- [x] Todas las peticiones usan `src/api/client.ts` con `AbortController` y timeout.
- [x] Todos los tests pasan con `npm test -- --run`.
- [x] El contrato TypeScript coincide con `docs/contracts/*.json`.
- [x] La cabecera, formularios, especies, estados y acciones usan iconos SVG coherentes, decorativos cuando hay texto visible y accesibles cuando son el único contenido del control.
- [x] El panel situado debajo del tablero muestra cinco KPI calculados en el cliente: total de dueños, total de mascotas, atenciones `EN_ATENCION`, atenciones `LISTA_PARA_RECOGER` y tasa de correos enviados.
- [x] La tasa de correos enviados es `notificacionEnviada === true / total de atenciones * 100`; con cero atenciones muestra `0 %`.
- [x] Una gráfica de línea curva agrupa ingresos por día local en siete días calendario, incluyendo hoy y mostrando los días sin ingresos como cero.
- [x] Una gráfica de barras muestra los cuatro servicios ordenados por cantidad descendente; los empates conservan el orden del enum del contrato.
- [x] Una gráfica donut muestra la cantidad y proporción de mascotas por especie (`PERRO`, `GATO`, `OTRO`); con cero mascotas presenta un estado vacío accesible.
- [x] Las gráficas tienen nombre accesible y resumen textual, sin depender solo del color.
- [x] El buscador filtra inmediatamente por nombre de mascota, dueño o etiqueta legible de servicio, sin distinguir mayúsculas ni tildes; se combina con el filtro de estado existente.
- [x] Cada tarjeta muestra el tiempo desde `fechaIngreso`, actualizado al menos cada minuto. Si una atención `EN_ATENCION` alcanza 30 minutos, muestra una alerta visual y textual.
- [x] La acción de WhatsApp obtiene el teléfono mediante `Atencion.mascotaId → Mascota.duenoId → Dueno.telefono`, abre `wa.me` en otra pestaña y precarga un mensaje en español con el dueño, mascota, servicio y estado. Un teléfono no válido no muestra la acción.
- [x] El botón CSV exporta las atenciones cuyo `fechaIngreso` cae en el día calendario local actual, con nombre `atenciones-YYYY-MM-DD.csv`, encabezados en español, UTF-8 y escape CSV correcto.
- [x] La página finaliza con un pie institucional PetCareFlow y año actual.
- [x] Toda analítica, filtrado, enlace WhatsApp y exportación se calcula en el cliente con datos de los servicios ya existentes; no se añaden endpoints ni se modifican contratos del backend.
- [x] Los endpoints `GET` de dueños y mascotas, y las opciones de ambos selectores frontend, se presentan en orden ascendente A–Z por nombre, sin distinguir mayúsculas ni tildes.
- [x] El formulario `Registrar mascota` filtra en tiempo real el selector de dueños por nombre, correo o teléfono; el filtro es insensible a mayúsculas y tildes.
- [x] El formulario `Abrir atención` filtra en tiempo real el selector de mascotas por nombre de mascota o nombre del dueño; el filtro es insensible a mayúsculas y tildes.
- [x] Las tarjetas `Registrar dueño`, `Registrar mascota` y `Abrir atención` tienen igual altura en la fila de escritorio; los formularios se estiran y los botones de envío quedan alineados al fondo sin recortarse.
- [x] El tablero `FLUJO DEL DÍA — Tablero de atenciones` aparece inmediatamente después de los formularios; `RESUMEN OPERATIVO — Analítica del centro` aparece después del tablero.
- [x] El tablero ofrece una vista conjunta de cuatro columnas iguales (`En atención`, `Lista para recoger`, `Entregadas`, `Canceladas`) y una vista enfocada por categoría; las columnas mantienen igual altura y sus listas tienen scroll vertical independiente.
- [x] En ventanas estrechas, las columnas mantienen una disposición utilizable con desplazamiento horizontal, sin generar scroll vertical adicional por las tarjetas.

## Fuera de alcance

- Login o autenticación.
- Paginación o virtualización del tablero (se añadirá si supera 50 tarjetas).
- Edición de dueños, mascotas o atenciones ya creadas.
- Filtros avanzados por fecha, servicio o dueño.
- Modo oscuro o temas personalizados.
- Persistencia de analítica o exportación de datos del servidor.
- Envío automático de mensajes por WhatsApp; el enlace únicamente abre la aplicación con texto prellenado.