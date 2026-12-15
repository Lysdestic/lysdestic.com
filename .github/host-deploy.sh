#!/bin/bash
set -e
REPO="$(cd "$(dirname "$0")" && pwd)"
DEST="$(cd "$REPO/../.." && pwd)/public_html"

cd "$REPO"
test -d "$DEST"

# --checksum compares contents, not timestamps; --itemize-changes lists each change.
# The assets are mirrored first, so the second pass doesn't count them again.
assets="$(rsync -a --checksum --itemize-changes --delete ./_astro/ "$DEST/_astro/")"
pages="$(rsync -a --checksum --itemize-changes --exclude=.git --exclude=.cpanel.yml --exclude=.nojekyll --exclude=host-deploy.sh ./ "$DEST/")"
changes="$assets"$'\n'"$pages"

# ">f" = file copied, "*deleting" = file removed. Directory and timestamp-only lines don't count.
updated="$(grep -c '^>f' <<< "$changes" || true)"
removed="$(grep -c '^\*deleting .*[^/]$' <<< "$changes" || true)"
build="$(git log -1 --format=%s)"

if [ "$updated" -eq 0 ] && [ "$removed" -eq 0 ]; then
    echo "Already up to date: $build"
else
    echo "Deployed: $build -> $DEST ($updated updated, $removed removed)"
fi
