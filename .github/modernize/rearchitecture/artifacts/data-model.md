# Data Model

## Entity inventory

- No JPA entity classes are currently present under `backend/src/main/java`.
- No database schema migrations or SQL schema files are present.
- PostgreSQL and H2 are configured, but no persisted domain model is implemented.
- The ERS defines three persisted tables: `duenos`, `mascotas` and `atenciones`.

## Configured persistence

- Development datasource: H2 in-memory `jdbc:h2:mem:petcareflow`.
- Production datasource: PostgreSQL via `DATABASE_URL`.
- Hibernate DDL mode: `update`.
- PostgreSQL dialect: `org.hibernate.dialect.PostgreSQLDialect`.
- H2 dialect: `org.hibernate.dialect.H2Dialect`.

## Planned data model contracts

- Owner fields: `id`, `nombre`, `correo`, `telefono`, `creado_en`.
- Pet fields: `id`, `nombre`, `especie`, `raza`, `peso_kg`, `notas_cuidado`, `dueno_id`.
- Attention fields: `id`, `mascota_id`, `tipo_servicio`, `estado`, `notas_servicio`, `notificacion_enviada`, `fecha_ingreso`, `fecha_actualizacion`.
- Owner uniqueness: `duenos.correo` is unique.
- Pet relationship: `mascotas.dueno_id` is a required foreign key to `duenos.id`.
- Attention relationship: `atenciones.mascota_id` is a required foreign key to `mascotas.id`.

## ERS constraints

- Owner `nombre`, `correo` and `telefono` are required.
- Pet `nombre`, `especie` and `dueno_id` are required.
- Pet `peso_kg`, when present, must be greater than zero.
- Pet `especie` is restricted to `PERRO`, `GATO`, `OTRO`.
- Attention `mascota_id`, `tipo_servicio` and `estado` are required.
- Attention `tipo_servicio` is restricted to `BANO_Y_CORTE`, `GUARDERIA_DIA`, `CONSULTA_GENERAL`, `DESPARASITACION`.
- Attention `estado` is restricted to `EN_ATENCION`, `LISTA_PARA_RECOGER`, `ENTREGADA`, `CANCELADA`.

## Key entities summary

- Dueno: planned owner/notification recipient.
- Mascota: planned pet owned by a Dueno.
- Atencion: planned lifecycle record for a Mascota.
