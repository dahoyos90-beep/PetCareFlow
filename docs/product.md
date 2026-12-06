# product.md — PetCareFlow

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Problema que resuelve el producto                       -->
<!-- Define el dolor real del negocio antes de hablar de features.   -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Problema

En guarderías y peluquerías veterinarias, el seguimiento de las mascotas se hace en cuadernos u hojas sueltas. Esto provoca:

- Pérdida de observaciones médicas o alergias anotadas a mano.
- Saturación telefónica de dueños preguntando si su mascota ya está lista.
- Falta de visibilidad del estado real de cada atención (en proceso, lista, entregada, cancelada).
- Incertidumbre del cliente sobre el momento exacto para recoger a su mascota.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Solución propuesta                                      -->
<!-- Resume qué hace PetCareFlow para resolver el problema.          -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Solución

PetCareFlow centraliza la gestión de dueños, mascotas y atenciones, automatiza los correos de ingreso, mascota lista y cancelación, y ofrece un tablero con analítica y herramientas operativas calculadas con los datos ya cargados por el frontend.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Actores del sistema                                     -->
<!-- Define quién usa el sistema y qué espera de él. Sin auth en el  -->
<!-- MVP, pero los roles funcionales existen y guían la UI.          -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Actores

- **Operador de Recepción:** registra dueños y mascotas, abre atenciones, cambia estados en el tablero y consulta el historial del día.
- **Dueño de Mascota:** recibe correos automáticos al ingreso, al quedar lista la mascota y en caso de cancelación. No interactúa con la app.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Alcance del MVP                                         -->
<!-- Lo que SÍ entra en esta entrega. Se alinea con la ERS y evita   -->
<!-- que el agente proponga features fuera de tiempo.                -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Dentro del alcance (MVP)

1. Gestión de **dueños**: registro y listado con validación de correo único y formato.
2. Gestión de **mascotas**: registro y listado vinculados a un dueño, con especie, raza, peso y notas de cuidado/alergias.
3. Gestión de **atenciones**: creación en estado `EN_ATENCION`, transición a `LISTA_PARA_RECOGER`, cierre como `ENTREGADA` y opción de `CANCELADA`.
4. **Motor de notificaciones serverless** en Cloudflare Workers, protegido con `x-api-key`, conectado a Resend. Con `OVERRIDE_EMAIL_TO` configurado, redirige el envío al destinatario sandbox y muestra en el HTML el correo original, sin alterar el correo del dueño almacenado.
5. **Tablero operativo** en React + TypeScript: cuatro columnas (`EN_ATENCION`, `LISTA_PARA_RECOGER`, `ENTREGADA`, `CANCELADA`) con vista conjunta o enfocada, filtros y acciones contextuales, y retroalimentación del envío de correo. Dueños y mascotas se listan en orden A–Z; los selectores incluyen filtros de búsqueda en tiempo real.
6. **Analítica visual local** sobre los datos existentes: KPI para dueños, mascotas, atenciones en curso, listas para recoger y tasa de correos enviados; línea de ingresos de atenciones por día, barras de servicios y donut por especie. Las gráficas se implementan con SVG local, sin dependencia de gráficas y sin cambiar contratos/endpoints.
7. **Herramientas del operador:** búsqueda inmediata por mascota, dueño o servicio; duración de cada atención con alerta desde 30 minutos en `EN_ATENCION`; enlace `wa.me` con mensaje prellenado cuando hay un teléfono válido; exportación a CSV de las atenciones del día calendario local; y pie institucional.
8. **Iconografía accesible** mediante SVG local para cabecera, formularios, especies, estados y acciones.
9. **Despliegue integral**: Neon (PostgreSQL), Render (Spring Boot), Vercel (frontend) y Wrangler (Worker).

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Fuera de alcance                                        -->
<!-- Lo que NO entra en esta entrega. Se documenta para que el       -->
<!-- evaluador y el agente sepan que es decisión consciente.         -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Fuera del alcance

- Autenticación multi-rol, login, registro de usuarios o JWT.
- Pasarela de pagos en línea o facturación electrónica DIAN.
- Envío automático por WhatsApp Business API o SMS. El acceso rápido solo abre WhatsApp con texto prellenado.
- Base de datos local como entorno objetivo (se usa PostgreSQL en Neon).
- Edición del título de atenciones, filtros avanzados o analítica persistida en el servidor.
- Migraciones o actualizaciones de versiones del stack (ver `docs/tech-stack.md`).

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Indicadores de éxito                                    -->
<!-- Métricas que demuestran que el producto cumple su promesa.      -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Indicadores de éxito

- Registro de ingresos recurrentes en menos de 30 segundos.
- Cero omisiones de alergias o notas de cuidado en la ficha de la mascota.
- Correo de ingreso entregado en menos de 10 segundos tras crear la atención.
- Eliminación de llamadas de seguimiento a recepción (el dueño recibe aviso automático).
- Visibilidad inmediata del 100% de atenciones activas filtrables por estado en el tablero.

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Referencias                                             -->
<!-- Enlaces a documentos que profundizan en cada aspecto.           -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Referencias

- ERS: `ERS-PCF-2026-V1.0` (documento base del proyecto).
- Stack: `docs/tech-stack.md`.
- Arquitectura: `docs/architecture.md`.
- Reglas de negocio: `docs/specs/001-duenos/`, `docs/specs/002-mascotas/`, `docs/specs/003-atenciones/` y `docs/specs/004-worker-notificaciones/`.