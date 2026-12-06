# Pruebas — PetCareFlow

## Principios

- Cada cambio de comportamiento debe tener pruebas del comportamiento afectado.
- Los tests cubren los criterios de aceptación de las especificaciones.
- Las dependencias externas se mockean en pruebas unitarias; las pruebas locales no envían correo real.
- No cerrar una spec con pruebas fallidas.

## Backend (JUnit Jupiter 6, Mockito y MockMvc)

Las pruebas unitarias cubren validaciones y reglas de negocio para dueños, mascotas y atenciones, incluyendo el orden A–Z de los GET, transiciones, estados terminales, disparo de notificaciones y el caso de fallo del Worker sin rollback. Las pruebas MockMvc validan controladores, códigos HTTP, contratos y `GET /api/v1/health`.

Desde `backend/`:

```powershell
mvn test
```

## Worker (Vitest)

`worker-notificaciones/src/index.test.ts` cubre autenticación, JSON inválido, campos requeridos, validación de email y enums, las tres plantillas, escape de HTML, redirección y destinatario original con/sin `OVERRIDE_EMAIL_TO`, errores HTTP/red de Resend, método y ruta. `fetch` está mockeado.

Desde `worker-notificaciones/`:

```powershell
npx vitest run
```

## Frontend (Vitest y Testing Library)

Las pruebas cubren cliente HTTP, servicios, orden A–Z, formularios, filtros normalizados, persistencia del tema, navegación exclusiva de vistas, los tres pasos de recepción y selección de recursos creados, los tres ingresos más recientes, cuatro columnas y filtros pill, transiciones por clic y drag-and-drop válidas, rangos analíticos locales, buckets mensuales, tooltips SVG, accesibilidad, tiempo transcurrido, WhatsApp y CSV.

Desde `frontend/`:

```powershell
npm test -- --run
npm run build
```

`npm run build` ejecuta `tsc -b` y `vite build`.

## Resultado de verificación local

Resultados verificados para el rediseño de UX/UI:

| Capa | Resultado |
|---|---|
| Backend `mvn test` | PASS — 43 tests, 0 fallidos |
| Worker `npx vitest run` | PASS — 16 tests, 0 fallidos |
| Frontend `npm test -- --run` | PASS — 44 tests en 19 archivos |
| Frontend `npm run build` | PASS — TypeScript y Vite completaron el build |

Las suites locales no certifican el estado actual de producción. Consultar [deploy.md](deploy.md) para el estado puntual de las URLs.
