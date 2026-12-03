# Tasks 005 - Frontend y tablero operativo

- [ ] T-005-1: Crear `src/types/` con `dueno.ts`, `mascota.ts`, `atencion.ts`, `api-error.ts` y `notify-payload.ts`.
- [ ] T-005-2: Implementar `src/api/client.ts` con `AbortController`, timeout y `ApiError`.
- [ ] T-005-3: Implementar `src/api/duenoService.ts`, `mascotaService.ts` y `atencionService.ts`.
- [ ] T-005-4: Implementar `src/hooks/useDuenos.ts`, `useMascotas.ts`, `useAtenciones.ts`, `useToast.ts` y `useAsyncAction.ts`.
- [ ] T-005-5: Implementar `Header.tsx`, `OwnerForm.tsx` y `PetForm.tsx` con validaciones y feedback en `onBlur`.
- [ ] T-005-6: Implementar `AttentionBoard.tsx`, `AttentionCard.tsx`, `StatusUpdateModal.tsx`, `EmptyState.tsx` y `ErrorBanner.tsx`.
- [ ] T-005-7: Implementar `Toast.tsx` y `ToastContainer.tsx` con `aria-live="polite"`.
- [ ] T-005-8: Implementar `DashboardPage.tsx` y `App.tsx` con `document.title = "PetCareFlow"`.
- [ ] T-005-9: Crear `src/index.css` con variables en `:root` y CSS Modules por componente.
- [ ] T-005-10: Escribir los 7 archivos de test definidos en el plan.
- [ ] T-005-11: Ejecutar `npm test -- --run` → todos los tests verdes.
- [ ] T-005-12: Ejecutar `npm run build` → build sin errores.
- [ ] T-005-13: Verificar que los tipos TypeScript coinciden con `docs/contracts/*.json`.
- [ ] T-005-14: Commit `feat(frontend): implementar tablero operativo` y tag `spec-005`.