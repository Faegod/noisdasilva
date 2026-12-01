#!/usr/bin/env bash
# Gera o build de produção e publica no branch gh-pages (GitHub Pages).
# Uso: npm run publicar
set -euo pipefail
REPO_NAME="$(basename -s .git "$(git config --get remote.origin.url)")"
BASE_PATH="/${REPO_NAME}/" npm run build
cp dist/index.html dist/404.html
touch dist/.nojekyll
TMP="$(mktemp -d)"
git worktree add --detach "$TMP" >/dev/null
(
  cd "$TMP"
  git fetch -q origin gh-pages && git checkout -q -B gh-pages origin/gh-pages || git checkout -q --orphan gh-pages
  git rm -rqf . >/dev/null 2>&1 || true
  cp -r "$OLDPWD/dist/." .
  git add -A
  git commit -qm "Publicação $(date '+%d/%m/%Y %H:%M')" || echo "Nada mudou desde a última publicação."
  git push -q origin gh-pages
)
git worktree remove --force "$TMP"
echo "Publicado em https://<usuario>.github.io/${REPO_NAME}/ (pode levar 1–2 minutos)."
