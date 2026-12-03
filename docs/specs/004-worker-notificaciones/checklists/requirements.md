# Spec Quality Checklist: 004 Worker

- [x] User and system needs are clear.
- [x] Authentication behavior is explicit.
- [x] Three events and provider failures are covered.
- [x] Scope excludes retries and queues.
- [x] Tests must use mocked fetch.
- [ ] Cross-contract payload consistency: FAIL. The ERS cancellation example omits fields that `notify.json` requires for every event, including `duenoNombre`, `tipoServicio` and `estado`.
- [ ] Provider response mapping: PARTIAL. Resend response `id` is documented, but the exact mapping to `providerId` should be explicit.

Verdict: FAIL - normalize the cancellation payload and Resend-to-providerId mapping.
