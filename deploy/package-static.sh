#!/bin/sh
set -eu

OUTPUT=${1:-dist/specora-release.tgz}
STAGING=${2:-.deploy-package}

mkdir -p "$(dirname "${OUTPUT}")" "${STAGING}"
COPYFILE_DISABLE=1 tar -C out -czf "${STAGING}/site.tgz" .
cp deploy/server-deploy.sh "${STAGING}/server-deploy.sh"
chmod +x "${STAGING}/server-deploy.sh"
tar -C "${STAGING}" -czf "${OUTPUT}" site.tgz server-deploy.sh
printf 'Created %s\n' "${OUTPUT}"
