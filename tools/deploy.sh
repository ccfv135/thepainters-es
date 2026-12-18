#!/usr/bin/env bash
# Despliegue a producción: regenera el sitemap, construye dist/ (solo lo público), lo verifica y sube SOLO dist/.
# Uso: bash tools/deploy.sh            -> producción
#      bash tools/deploy.sh --branch=prueba   -> vista previa (URL *.thepainters.pages.dev)
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/build-sitemap.mjs
node tools/build-dist.mjs
node tools/verify-dist.mjs --record
npx wrangler pages deploy dist --project-name=thepainters --commit-dirty=true "$@"
# Aviso a IndexNow solo en producción (sin argumentos); un fallo aquí no anula el despliegue.
if [ "$#" -eq 0 ]; then node tools/indexnow.mjs || echo "IndexNow: no se pudo avisar"; fi
