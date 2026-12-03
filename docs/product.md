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

PetCareFlow centraliza la gestión de dueños, mascotas y atenciones, y automatiza el envío de correos al propietario en los momentos críticos del servicio (ingreso y "lista para recoger"), eliminando llamadas repetitivas y estandarizando el ciclo de vida de cada atención.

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
4. **Motor de notificaciones serverless** en Cloudflare Workers, protegido con `x-api-key`, conectado a Resend para envío real de correos.
5. **Tablero operativo** en React + TypeScript con filtros por estado, acciones contextuales y retroalimentación visual del envío de correo.
6. **Despliegue integral por CLI**: Railway (PostgreSQL + Spring Boot), Vercel (frontend) y Wrangler (Worker).

<!-- ════════════════════════════════════════════════════════════════ -->
<!-- BLOQUE: Fuera de alcance                                        -->
<!-- Lo que NO entra en esta entrega. Se documenta para que el       -->
<!-- evaluador y el agente sepan que es decisión consciente.         -->
<!-- ════════════════════════════════════════════════════════════════ -->

## Fuera del alcance

- Autenticación multi-rol, login, registro de usuarios o JWT.
- Pasarela de pagos en línea o facturación electrónica DIAN.
- Notificaciones por SMS o WhatsApp Business API.
- Base de datos local como entorno objetivo (se usa PostgreSQL en Railway).
- Edición del título de atenciones, ordenamiento avanzado o filtros no especificados.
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
- Reglas de negocio: ver `AGENTS.md` sección "Reglas de negocio (resumen)".