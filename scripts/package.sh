#!/usr/bin/env bash
# Builds the zip to upload to the Chrome Web Store: only the files the extension needs.
set -euo pipefail

cd "$(dirname "$0")/.."
version=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])")
out="dist/rotate-page-${version}.zip"

mkdir -p dist
rm -f "$out"
zip -q -r "$out" manifest.json background.js rotate.js popup.html popup.css popup.js \
  icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png

echo "Built $out"
unzip -l "$out"
