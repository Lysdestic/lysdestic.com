#!/bin/bash/sh
set -e
REPO="$(cd "$(dirname "$0")" && pwd)"
DEST="$(cd "$REPO/../.." && pwd)/public_html"

cd "$REPO"
test -d "$DEST"
rsync -a --delete ./_astro/ "$DEST/_astro/"
rsync -a --exclude=.git --exclude=.cpanel.yml --exclude=.nojekyll --exclude=host-deploy.sh ./ "$DEST/"
echo "Deployed: $(git log -1 --format=%s) -> $DEST"