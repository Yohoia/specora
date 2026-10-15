#!/bin/sh
set -eu

SITE_ARCHIVE=${SITE_ARCHIVE:?SITE_ARCHIVE must point to the out/ archive}
RELEASE_NAME=${RELEASE_NAME:-$(date -u +%Y%m%d%H%M%S)-$$}
APP_ROOT=${APP_ROOT:-/var/www/specora}
KEEP_RELEASES=${KEEP_RELEASES:-10}

case "${RELEASE_NAME}" in
  ''|*[!A-Za-z0-9._-]*) echo "Invalid release name: ${RELEASE_NAME}" >&2; exit 2 ;;
esac

test -s "${SITE_ARCHIVE}"
tar -tzf "${SITE_ARCHIVE}" | grep -qx './index.html'

RELEASES="${APP_ROOT}/releases"
INCOMING="${RELEASES}/.incoming-${RELEASE_NAME}"
NEXT_CURRENT="${APP_ROOT}/.current-${RELEASE_NAME}"
RELEASE_DIR="${RELEASES}/${RELEASE_NAME}"

mkdir -p "${RELEASES}"
mkdir "${INCOMING}"
cleanup() {
  rm -rf "${INCOMING}" "${NEXT_CURRENT}"
}
trap cleanup EXIT HUP INT TERM

tar -xzf "${SITE_ARCHIVE}" -C "${INCOMING}"
test -s "${INCOMING}/index.html"
test -s "${INCOMING}/robots.txt"
test -s "${INCOMING}/sitemap.xml"

# Static output must not smuggle links outside its immutable release.
if find "${INCOMING}" -type l -print -quit | grep -q .; then
  echo "Refusing deployment: symbolic links found in static output" >&2
  exit 3
fi

printf '%s\n' "${GIT_COMMIT:-unknown}" > "${INCOMING}/.git-commit"
printf '%s\n' "${RELEASE_NAME}" > "${INCOMING}/.release-name"
mv "${INCOMING}" "${RELEASE_DIR}"

ln -s "${RELEASE_DIR}" "${NEXT_CURRENT}"
mv -Tf "${NEXT_CURRENT}" "${APP_ROOT}/current"

# Keep successful releases only. Never remove the directory current points to.
find "${RELEASES}" -mindepth 1 -maxdepth 1 -type d -name '[0-9]*' | sort | head -n "-${KEEP_RELEASES}" | while IFS= read -r old; do
  test "$(readlink -f "${APP_ROOT}/current")" != "${old}" && rm -rf "${old}"
done

printf 'Deployed %s to %s\n' "${RELEASE_NAME}" "$(readlink -f "${APP_ROOT}/current")"
