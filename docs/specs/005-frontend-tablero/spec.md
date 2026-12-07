# 005 - Frontend y tablero operativo

## Objetivo

Construir la SPA en React 19 + TypeScript + Vite para gestionar dueños, mascotas y atenciones en el tablero operativo, con cliente HTTP único, manejo centralizado de errores, feedback visual del envío de correo y accesibilidad básica.

## Historias

- Como operador, quiero registrar dueño, mascota y atención en un flujo guiado que conserve las selecciones entre pasos.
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
- Como operador, quiero elegir entre Recepción, Tablero operativo y Analítica sin recorrer una página larga.
- Como operador, quiero conservar visible el resumen de gestión diaria y el contador de atenciones al cambiar entre las tres vistas.
- Como operador, quiero un modo oscuro descansado por defecto y poder guardar mi preferencia de tema claro.
- Como operador, quiero completar el ingreso de una atención con un wizard que conserva el dueño y la mascota seleccionados.
- Como operador, quiero mover atenciones entre estados válidos con controles directos o arrastrando la tarjeta.
- Como operador, quiero filtrar las métricas por Hoy, Últimos 7 días o Todo y consultar el detalle al pasar por las gráficas.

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
- [x] La vista de analítica muestra cinco KPI calculados en el cliente: total global de dueños/mascotas, atenciones `EN_ATENCION`, atenciones `LISTA_PARA_RECOGER` y tasa de correos enviados dentro del rango seleccionado.
- [x] La tasa de correos enviados es `notificacionEnviada === true / atenciones del rango * 100`; con cero atenciones en el rango muestra `0 %`.
- [x] La gráfica de línea agrupa ingresos por día local en Hoy/Últimos 7 días; Todo agrega por día hasta 31 días y por mes para historiales más extensos. Los buckets sin ingresos muestran cero.
- [x] La gráfica de barras muestra los cuatro servicios del rango ordenados por cantidad descendente; los empates conservan el orden del enum del contrato.
- [x] La gráfica donut muestra cantidad/proporción por especie para mascotas con atenciones en el rango; sin mascotas en el rango presenta un estado vacío accesible.
- [x] Las gráficas tienen nombres y descripciones accesibles que no dependen solo del color; los valores se consultan mediante tooltips SVG.
- [x] El buscador filtra inmediatamente por nombre de mascota, dueño o etiqueta legible de servicio, sin distinguir mayúsculas ni tildes; se combina con el filtro de estado existente.
- [x] Cada tarjeta muestra el tiempo desde `fechaIngreso`, actualizado al menos cada minuto. Si una atención `EN_ATENCION` alcanza 30 minutos, muestra una alerta visual y textual.
- [x] La acción de WhatsApp obtiene el teléfono mediante `Atencion.mascotaId → Mascota.duenoId → Dueno.telefono`, abre `wa.me` en otra pestaña y precarga un mensaje en español con el dueño, mascota, servicio y estado. Un teléfono no válido no muestra la acción.
- [x] El botón CSV exporta las atenciones cuyo `fechaIngreso` cae en el día calendario local actual, con nombre `atenciones-YYYY-MM-DD.csv`, encabezados en español, UTF-8 y escape CSV correcto.
- [x] La página finaliza con un pie institucional PetCareFlow y año actual.
- [x] Toda analítica, filtrado de fechas, enlace WhatsApp y exportación se calcula en el cliente con datos existentes. El único endpoint añadido es el reintento explícito y seguro de notificación; conserva el payload de atenciones y los demás contratos.
- [x] Los endpoints `GET` de dueños y mascotas, y las opciones de ambos selectores frontend, se presentan en orden ascendente A–Z por nombre, sin distinguir mayúsculas ni tildes.
- [x] El filtro de recepción busca dueños por nombre, correo o teléfono y mascotas por nombre o dueño, sin distinguir mayúsculas ni tildes.
- [x] Los formularios de alta se muestran inline en recepción guiada y mantienen acciones visibles, sin recortes; el layout anterior de tres tarjetas fue sustituido por las vistas principales.
- [x] La navegación separa Recepción, Tablero operativo y Analítica y métricas; las dos últimas ya no se apilan debajo de los formularios en una página larga.
- [x] El tablero ofrece una vista conjunta de cuatro columnas iguales (`En atención`, `Lista para recoger`, `Entregadas`, `Canceladas`) y una vista enfocada por categoría; las columnas mantienen igual altura y sus listas tienen scroll vertical independiente.
- [x] En ventanas estrechas, las columnas mantienen una disposición utilizable con desplazamiento horizontal, sin generar scroll vertical adicional por las tarjetas.
- [x] REQ-005-36: La aplicación usa Soft Slate oscuro por defecto: fondo `#0F172A`, superficies `#1E293B`, bordes `#334155`, texto principal `#F8FAFC`, secundario `#94A3B8`, verde `#10B981`, azul mascota `#38BDF8` y ámbar alerta `#F59E0B`. El tema claro usa fondo salvia `#E5E9E6` y superficies crema `#F4F4F0`, sin blanco puro como fondo de página o tarjeta.
- [x] REQ-005-37: El control ☀️/🌙 aparece junto a “Panel operativo”, alterna temas y persiste `dark`/`light` en `localStorage` con clave `petcareflow-theme`; sin valor almacenado inicia en oscuro.
- [x] REQ-005-38: La navegación principal contiene exclusivamente las vistas `Recepción`, `Tablero operativo` y `Analítica y métricas`; solo el contenido de la vista activa se muestra. Recepción contiene el wizard y los tres ingresos más recientes; el tablero ocupa el espacio disponible del viewport; analítica contiene KPI y tres gráficas.
- [x] REQ-005-39: `Recepción`, paso 1 (`¿Quién trae la mascota?`), filtra dueños en vivo por nombre, correo o teléfono y permite seleccionar uno con un clic o desplegar el formulario de dueño en la misma vista. Al guardar, el dueño creado queda seleccionado.
- [x] REQ-005-40: Paso 2 (`Selecciona o registra la mascota`) muestra como tarjetas seleccionables solo las mascotas del dueño elegido y permite desplegar `+ Nueva mascota` con el dueño vinculado. Al guardar, la mascota nueva queda seleccionada.
- [x] REQ-005-41: Paso 3 (`Detalles del servicio`) resume dueño y mascota seleccionados, permite elegir el servicio y notas, y crea la atención con `Confirmar e ingresar al tablero`; el éxito cambia a `Tablero operativo` y conserva el flujo existente de notificaciones/toasts.
- [x] REQ-005-42: El resumen compacto de recepción presenta como máximo las tres atenciones más recientes por `fechaIngreso`, sin duplicar formularios fuera del wizard.
- [x] REQ-005-43: El tablero presenta pills únicas `Todas`, `En atención`, `Lista para recoger`, `Entregadas`, `Canceladas`; permite ver cuatro columnas en paralelo con scroll interno independiente, sin scroll vertical duplicado de página, y permite enfocar el filtro seleccionado.
- [x] REQ-005-44: Las tarjetas destacan nombre de mascota y responsable; muestran servicio con icono/color y el identificador real `id` en texto secundario (`ID #n`), sin inventar códigos `QA-...` que no existan en el contrato.
- [x] REQ-005-45: El estado puede cambiarse con las acciones existentes o arrastrando una tarjeta a una columna destino. Drag-and-drop solo solicita transiciones ya permitidas por la UI: `EN_ATENCION` → `LISTA_PARA_RECOGER`/`CANCELADA` y `LISTA_PARA_RECOGER` → `ENTREGADA`; las acciones clicables siguen disponibles como alternativa accesible.
- [x] REQ-005-46: Analítica ofrece filtros `Hoy`, `Últimos 7 días` y `Todo`. El rango usa días calendario locales e incluye hoy; filtra atenciones, KPI dependientes de atenciones, servicios y mascotas con al menos una atención en el rango. Los totales de dueños y mascotas siguen siendo totales globales porque la mascota no tiene fecha de registro en el contrato.
- [x] REQ-005-47: La línea agrega por día para Hoy/Últimos 7 días; Todo agrega por día si el historial cubre hasta 31 días y por mes si cubre más. Las gráficas de línea, servicios y especies muestran valores en tooltips SVG al hover/foco, no listas de texto redundantes bajo cada gráfica; los nombres y resúmenes accesibles permanecen disponibles.
- [x] REQ-005-48: El rediseño es responsive, conserva los contratos existentes excepto el endpoint explícito de reintento descrito en REQ-005-52, y mantiene pruebas para tema, wizard, filtros/drag-and-drop, calendario y analítica.
- [x] REQ-005-49: El encabezado de gestión diaria (`GESTIÓN DIARIA · Hola, equipo`) y el contador de atenciones en seguimiento permanecen visibles en Recepción, Tablero operativo y Analítica y métricas. Se renderizan fuera del contenido condicional de la vista, manteniendo la navegación principal en una posición estable al cambiar de pestaña.
- [x] REQ-005-50: `Todas` muestra exclusivamente atenciones cuyo `fechaIngreso` cae en hoy local; cada columna se ordena de más reciente a más antigua, presenta como máximo cuatro tarjetas compactas y ofrece `Ver todas →` cuando hay más. El contador refleja el total filtrado, no solo las cuatro tarjetas.
- [x] REQ-005-51: Cada vista individual de estado muestra todas las tarjetas del día seleccionado y un `<input type="date">` inicializado en hoy, con accesos rápidos `Hoy` y `Ayer`. El filtro compara días calendario locales.
- [x] REQ-005-52: Las tarjetas con `notificacionEnviada === false` ofrecen `Reintentar correo` y `Otro correo` (input inline de email + `Enviar`). El frontend llama `POST /api/v1/atenciones/{id}/reintentar-notificacion` (opcionalmente con `{ "email": "..." }`); el backend conserva las credenciales del Worker, reintenta el evento correspondiente al estado, marca el envío exitoso y responde `400` si el correo alterno es inválido, `409` si no existe un envío pendiente o `502` si el Worker falla.
- [x] REQ-005-53: La primera carga muestra un aviso cordial si las peticiones siguen pendientes después de 1,8 segundos; el cliente HTTP permite hasta 120 segundos para que despierte Render. Cancelar abre una confirmación específica que informa que el estado es terminal.
- [x] REQ-005-54: Cada tarjeta ofrece `Ver correo`, que abre un modal (`EmailPreviewModal`) con la vista previa exacta del correo HTML correspondiente al estado actual de la atención, y `Ticket`, que imprime un comprobante limpio de recepción mediante `window.print()`.

## Fuera de alcance

- Login o autenticación.
- Paginación o virtualización del tablero (se añadirá si supera 50 tarjetas).
- Edición de dueños, mascotas o atenciones ya creadas.
- Filtros avanzados por servicio o dueño.
- Temas distintos del modo Soft Slate oscuro y del modo claro Papel/Crema.
- Persistencia de analítica o exportación de datos del servidor.
- Envío automático de mensajes por WhatsApp; el enlace únicamente abre la aplicación con texto prellenado.