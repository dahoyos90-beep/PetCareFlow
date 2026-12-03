# Architecture Index

## Implementation Guide

This index is not the full contract. Do not implement from this file alone; follow the artifact paths below.

### Global artifacts

- `unit_graph.yaml`
  - who reads: all implementation workers
  - use for: unit boundaries, entry points, dependencies and dynamic entry points
  - how to consume: find the assigned unit and follow source anchors and shared refs
- `wire_contracts.yaml`
  - who reads: workers touching REST or Worker interfaces
  - use for: HTTP methods, payloads, response and error contracts
  - how to read: filter rows where `unit` matches the assigned unit
- `shared_modules.yaml`
  - who reads: all workers
  - use for: shared source registry and migration strategy
  - how to read: filter rows where `used_by_units` includes the assigned unit; current modules array is empty
- `cross_unit_state.yaml`
  - who reads: all workers
  - use for: implicit state flows
  - how to read: filter flows where `writer.unit` or `reader.unit` matches the assigned unit; current flows array is empty
- `migration_boundary.yaml`
  - who reads: all implementation workers
  - use for: implementation scope and the minimum runtime boundary
  - how to read: implement `must_rewrite`; treat `source_anchors` only as evidence
- `seams.yaml`
  - who reads: frontend and backend notification workers
  - use for: HTTP JSON and notification bridge contracts
  - how to read: filter seams where `cut_between.migrated_side` or `frozen_side` includes the assigned unit
- `project-structure.md`
  - who reads: all workers
  - use for: module and layer orientation
- `tech-stack.md`
  - who reads: all workers
  - use for: observed framework and dependency facts
- `data-model.md`
  - who reads: backend and attention/pet/owner workers
  - use for: configured persistence and planned entities

### Unit: backend-health
- external trigger: `GET /api/v1/health`
- must read:
  - `units/backend-health/behavior.yaml`
  - `units/backend-health/bindings.yaml`
  - `units/backend-health/unit_decomposition.yaml`
- relevant global rows:
  - `wire_contracts.yaml` row `backend-health`
- before DONE report:
  - artifacts_read
  - implemented_must_preserve items
  - unresolved or deferred contracts
  - test/build/runtime evidence

### Unit: duenos-api
- external trigger: `POST/GET /api/v1/duenos`
- must read:
  - `units/duenos-api/behavior.yaml`
  - `units/duenos-api/bindings.yaml`
  - `units/duenos-api/unit_decomposition.yaml`
- relevant global rows:
  - `wire_contracts.yaml` row `duenos-contract`
- before DONE report:
  - artifacts_read
  - implemented_must_preserve items
  - unresolved or deferred contracts
  - test/build/runtime evidence

### Unit: mascotas-api
- external trigger: `POST/GET /api/v1/mascotas`
- must read:
  - `units/mascotas-api/behavior.yaml`
  - `units/mascotas-api/bindings.yaml`
  - `units/mascotas-api/unit_decomposition.yaml`
- relevant global rows:
  - `wire_contracts.yaml` row `mascotas-contract`
- before DONE report:
  - artifacts_read
  - implemented_must_preserve items
  - unresolved or deferred contracts
  - test/build/runtime evidence

### Unit: atenciones-api
- external trigger: `POST/GET/PATCH /api/v1/atenciones`
- must read:
  - `units/atenciones-api/behavior.yaml`
  - `units/atenciones-api/bindings.yaml`
  - `units/atenciones-api/unit_decomposition.yaml`
- relevant global rows:
  - `wire_contracts.yaml` row `atenciones-contract`
- before DONE report:
  - artifacts_read
  - implemented_must_preserve items
  - unresolved or deferred contracts
  - test/build/runtime evidence

### Unit: worker-notifications
- external trigger: `POST /notify`
- must read:
  - `units/worker-notifications/behavior.yaml`
  - `units/worker-notifications/bindings.yaml`
  - `units/worker-notifications/unit_decomposition.yaml`
- relevant global rows:
  - `wire_contracts.yaml` row `worker-notify`
- before DONE report:
  - artifacts_read
  - implemented_must_preserve items
  - unresolved or deferred contracts
  - test/build/runtime evidence

### Unit: frontend-tablero
- external trigger: React SPA at `/`
- must read:
  - `units/frontend-tablero/behavior.yaml`
  - `units/frontend-tablero/bindings.yaml`
  - `units/frontend-tablero/unit_decomposition.yaml`
- relevant global rows:
  - `wire_contracts.yaml` rows for owner, pet and attention units
- before DONE report:
  - artifacts_read
  - implemented_must_preserve items
  - unresolved or deferred contracts
  - test/build/runtime evidence
