# PetCareFlow

Sistema web para gestión operativa de mascotas, guardería y peluquería veterinaria.

## Componentes

- `backend/`: API REST con Java 21 y Spring Boot 4.1.3.
- `frontend/`: SPA con React, TypeScript y Vite.
- `worker-notificaciones/`: Worker de Cloudflare para enviar correos mediante Resend.
- `docs/`: especificaciones, contratos y arquitectura SDD.

## Ejecución local

```bash
cd backend
mvn spring-boot:run
```

```bash
cd frontend
npm install
npm run dev
```

```bash
cd worker-notificaciones
npm install
npx wrangler dev
```

## Pruebas

```bash
cd backend && mvn test
cd ../worker-notificaciones && npx vitest run
cd ../frontend && npm test -- --run
```
