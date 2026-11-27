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
