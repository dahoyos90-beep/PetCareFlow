# Pruebas — PetCareFlow

## Principios

- Cada cambio de comportamiento debe tener pruebas del comportamiento afectado.
- Los tests cubren los criterios de aceptación de las especificaciones.
- Las dependencias externas se mockean en pruebas unitarias; las pruebas locales no envían correo real.
- No cerrar una spec con pruebas fallidas.

## Backend (JUnit 5, Mockito y MockMvc)

Las pruebas unitarias cubren validaciones y reglas de negocio para dueños, mascotas y atenciones, incluyendo transiciones, estados terminales, disparo de notificaciones y el caso de fallo del Worker sin rollback. Las pruebas MockMvc validan controladores, códigos HTTP, contratos y `GET /api/v1/health`.

Desde `backend/`:

```powershell
mvn test
```

## Worker (Vitest)

`worker-notificaciones/src/index.test.ts` cubre autenticación, JSON inválido, campos requeridos, validación de email y enums, las tres plantillas, escape de HTML, errores HTTP/red de Resend, método y ruta. `fetch` está mockeado.

Desde `worker-notificaciones/`:

```powershell
npx vitest run
```

## Frontend (Vitest y Testing Library)

Las pruebas cubren cliente HTTP, servicios, formularios, tablero, transiciones de estado, componentes de analítica, accesibilidad de iconos, tiempo transcurrido, enlaces de WhatsApp y exportación CSV.

Desde `frontend/`:

```powershell
npm test -- --run
npm run build
```

`npm run build` ejecuta `tsc -b` y `vite build`.

## Resultado de verificación local

En la sincronización documental del 5 de diciembre de 2026 se ejecutaron los comandos anteriores sobre el árbol local:

| Capa | Resultado |
|---|---|
| Backend `mvn test` | PASS — 40 tests, 0 fallidos |
| Worker `npx vitest run` | PASS — 15 tests, 0 fallidos |
| Frontend `npm test -- --run` | PASS — 29 tests en 14 archivos |
| Frontend `npm run build` | PASS — TypeScript y Vite completaron el build |

Estos resultados validan el código local en esa fecha; no certifican el estado de los servicios remotos. Consultar [deploy.md](deploy.md) para el estado de las URLs de producción.
