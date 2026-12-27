#!/bin/sh
# Adopts the screenshots CI rendered as the new visual baselines.
#   sh scripts/adopt-visual.sh <run-id>      (run-id of the failed CI run; needs gh and arasydafa logged in)
# Baselines must come from CI: the same Chromium on a different Linux image differs by about 1% of pixels.
set -eu
RUN=${1:?usage: sh scripts/adopt-visual.sh <run-id>}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
TMP=$(mktemp -d)
gh run download "$RUN" -R arasydafa/omega-os -n visual-actual -D "$TMP"
DEST="$ROOT/e2e/visual.spec.ts-snapshots"
mkdir -p "$DEST"
find "$TMP" -name '*-actual.png' | while read -r f; do
  base=$(basename "$f" -actual.png)
  cp "$f" "$DEST/${base}-linux.png"
done
echo "Wrote $(ls "$DEST" | wc -l) baselines to e2e/visual.spec.ts-snapshots"
rm -rf "$TMP"
