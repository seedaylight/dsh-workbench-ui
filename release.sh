#!/usr/bin/env bash
# dsh-workbench-ui release script.
#
# Usage:  ./release.sh <version> ["commit message"]
#   e.g.  ./release.sh 0.3.4 "fix: widget alignment"
#
# Steps:
#   1. bump version in package.json (semver, e.g. 0.3.4)
#   2. commit all changes
#   3. create tag v<version> (deletes a stale local tag first)
#   4. push main + tag, retrying on flaky GitHub connectivity
#   5. verify the tag exists on the remote
set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "usage: ./release.sh <version> [commit message]" >&2
  exit 1
fi

VERSION="$1"
MESSAGE="${2:-release v${VERSION}}"
TAG="v${VERSION}"
ROOT="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT"

# --- 1. version bump -------------------------------------------------------
python3 - "$VERSION" <<'EOF'
import json, sys
ver = sys.argv[1]
with open('package.json') as f:
    data = json.load(f)
data['version'] = ver
with open('package.json', 'w') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write('\n')
print('package.json version ->', ver)
EOF

git add -A
git commit -m "$MESSAGE" >/dev/null || echo "(nothing to commit — proceeding)"

# --- 2. tag -----------------------------------------------------------------
git tag -d "$TAG" 2>/dev/null || true
git tag "$TAG"
echo "tag created: $TAG -> $(git rev-parse --short HEAD)"

# --- 3. push main (retry on flaky network) ---------------------------------
push_ok=0
for i in $(seq 1 8); do
  echo "--- push main (attempt $i) ---"
  if git push origin main >/dev/null 2>&1; then
    if ! git status -sb | grep -q 'ahead'; then push_ok=1; break; fi
  fi
  sleep 20
done
if [ "$push_ok" != "1" ]; then
  echo "ERROR: could not push main to origin" >&2
  exit 1
fi
echo "main pushed"

# --- 4. push tag (retry on flaky network) ----------------------------------
tag_ok=0
for i in $(seq 1 8); do
  echo "--- push tag $TAG (attempt $i) ---"
  out=$(git push origin "$TAG" 2>&1)
  if echo "$out" | grep -qE 'new tag'; then tag_ok=1; break; fi
  sleep 20
done
if [ "$tag_ok" != "1" ]; then
  echo "ERROR: could not push tag $TAG" >&2
  exit 1
fi
echo "tag $TAG pushed"

# --- 5. verify --------------------------------------------------------------
for i in $(seq 1 5); do
  if git ls-remote --tags origin 2>/dev/null | grep -q "refs/tags/$TAG"; then
    echo "OK: remote has $TAG"
    exit 0
  fi
  sleep 15
done
echo "WARNING: could not verify $TAG on remote (network); re-check with: git ls-remote --tags origin" >&2
exit 1
