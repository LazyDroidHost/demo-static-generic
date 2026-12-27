#!/usr/bin/env bash
# Packs dist/ into release/site.zip, with index.html at the top of the zip, and writes its checksum
# to release/SHA256SUMS.txt. Run "npm run build" first.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f dist/index.html ] || { echo "error: dist/index.html is missing; run npm run build first" >&2; exit 1; }
# LazyDroidHost refuses packages with links in them, so fail here and not on the phone.
if [ -n "$(find dist -type l)" ]; then
  echo "error: dist/ contains symbolic links" >&2
  exit 1
fi

rm -rf release
mkdir release
(cd dist && zip -q -X -r ../release/site.zip .)
cd release
unzip -tq site.zip
if command -v sha256sum >/dev/null; then sha256sum site.zip; else shasum -a 256 site.zip; fi > SHA256SUMS.txt
cat SHA256SUMS.txt
