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

run "Desplegar Worker" "$ROOT_DIR/worker-notificaciones" npx wrangler deploy
run "Publicar main y tags (activa el deploy automático de Render)" "$ROOT_DIR" git push origin main --tags
run "Desplegar frontend en Vercel" "$ROOT_DIR/frontend" npx --yes vercel@68.2.0 --prod

printf '\nDespliegue CLI completado. Verifica el healthcheck de Render, CORS y el checklist de docs/deploy.md.\n'
