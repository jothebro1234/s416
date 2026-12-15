#!/usr/bin/env bash
# Build the static site and publish ./out to the gh-pages branch.
# Usage: scripts/deploy-gh-pages.sh   (run from the repo root, needs push access to origin)
set -euo pipefail
repo_url=$(git remote get-url origin)
name=$(basename -s .git "$repo_url")
owner=$(echo "$repo_url" | sed -E 's#.*github.com[:/]([^/]+)/.*#\1#')
PAGES_BASE_PATH="/$name" NEXT_PUBLIC_SITE_URL="https://$owner.github.io/$name" npm run build
touch out/.nojekyll
tmp=$(mktemp -d)
cp -R out/. "$tmp"
cd "$tmp"
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git push -f "$repo_url" gh-pages
rm -rf "$tmp"
echo "Published: https://$owner.github.io/$name/"
