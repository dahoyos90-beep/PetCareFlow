#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

fail() {
  printf 'Error: %s\n' "$*" >&2
  exit 1
}

run() {
  local label="$1"
  local directory="$2"
  shift 2
  printf '\n== %s ==\n' "$label"
  (cd "$directory" && "$@")
}

cd "$ROOT_DIR"
[[ "$(git branch --show-current)" == "main" ]] || fail "Ejecuta el despliegue desde la rama main."
[[ -z "$(git status --porcelain --untracked-files=all)" ]] || fail "El árbol de trabajo debe estar limpio y todos los cambios deben estar commiteados."

run "Pruebas backend" "$ROOT_DIR/backend" mvn test
run "Pruebas Worker" "$ROOT_DIR/worker-notificaciones" npx vitest run
run "Pruebas frontend" "$ROOT_DIR/frontend" npm test -- --run
run "Build frontend" "$ROOT_DIR/frontend" npm run build

run "Verificar sesión Wrangler" "$ROOT_DIR/worker-notificaciones" npx wrangler whoami
run "Verificar sesión Vercel" "$ROOT_DIR/frontend" npx --yes vercel@68.2.0 whoami

run "Publicar main y tags (activa el deploy automático de Render)" "$ROOT_DIR" git push origin main --tags
run "Desplegar Worker" "$ROOT_DIR/worker-notificaciones" npx wrangler deploy
run "Desplegar frontend en Vercel" "$ROOT_DIR/frontend" npx --yes vercel@68.2.0 --prod

API_HEALTH_URL="https://petcareflow.onrender.com/api/v1/health"
WORKER_URL="https://worker-notificaciones.dahoyos90.workers.dev/notify"
FRONTEND_URL="https://petcareflow-frontend.vercel.app"

printf '\n== Verificar Render y Neon ==\n'
health_body="$(curl --fail --silent --show-error --max-time 30 "$API_HEALTH_URL")" \
  || fail "No se pudo consultar el healthcheck de Render."
grep -Eq '"status"[[:space:]]*:[[:space:]]*"UP"' <<<"$health_body" \
  || fail "Render no reportó status UP."
grep -Eq '"database"[[:space:]]*:[[:space:]]*"CONNECTED"' <<<"$health_body" \
  || fail "Render no confirmó database CONNECTED."
printf 'Render responde y Neon está CONNECTED.\n'

printf '\n== Verificar Worker ==\n'
worker_status="$(curl --silent --show-error --output /dev/null --write-out '%{http_code}' --max-time 30 "$WORKER_URL")" \
  || fail "No se pudo consultar el Worker."
[[ "$worker_status" == "405" ]] \
  || fail "El Worker debe responder HTTP 405 a GET /notify; respondió HTTP $worker_status."
printf 'Worker responde HTTP 405 (método GET no admitido); no se envió ningún correo.\n'

printf '\n== Verificar Vercel ==\n'
curl --fail --location --silent --show-error --output /dev/null --max-time 30 "$FRONTEND_URL" \
  || fail "Vercel no respondió correctamente."
printf 'Vercel responde HTTP 200.\n'
printf '\nDespliegue CLI y verificaciones completados.\n'
