#!/usr/bin/env bash
# Builds the production stack on this machine and checks the main pages through HTTPS.
# Used by CI. It starts throw-away containers and removes them with their data.
set -euo pipefail
cd "$(dirname "$0")/.."

env_file=$(mktemp)
cat > "$env_file" <<ENV
DOMAIN=localhost
APP_ORIGIN=https://localhost
POSTGRES_PASSWORD=smoketestonly
AUTH_SECRET=$(openssl rand -hex 32)
SMS_PROVIDER=console
S3_ENDPOINT=https://storage.invalid
S3_BUCKET=smoke
S3_ACCESS_KEY=smoke
S3_SECRET_KEY=smoke
PAYMENT_PROVIDER=zarinpal
ZARINPAL_MERCHANT_ID=00000000-0000-0000-0000-000000000000
ENV
export ENV_FILE="$env_file"
compose() { docker compose -p english-smoke -f compose.prod.yaml --env-file "$env_file" "$@"; }
cleanup() {
  compose logs --no-color --tail 40 || true
  compose down -v --remove-orphans || true
  rm -f "$env_file"
}
trap cleanup EXIT

compose up -d --build --wait --wait-timeout 180 db app proxy

status() { curl -ks -o /dev/null -w '%{http_code}' "https://localhost$1"; }
for _ in $(seq 30); do [ "$(status /api/health)" = 200 ] && break; sleep 2; done

for path in / /courses /classes /placement /blog /resources /about /contact /login /settings /verify /robots.txt /sitemap.xml /manifest.webmanifest /api/health; do
  code=$(status "$path")
  echo "$code $path"
  [ "$code" = 200 ]
done
[ "$(status /admin)" = 307 ]
[ "$(status /dev/gateway)" = 404 ]

headers=$(curl -ksI https://localhost/)
grep -qi "content-security-policy:.*storage.invalid" <<<"$headers"
grep -qi "strict-transport-security" <<<"$headers"

# Certificate PDFs read these fonts from disk.
compose exec -T app test -f src/features/learning/fonts/Vazirmatn-Regular.ttf
# The maintenance image can reach the database.
# (it exits with an error here because nobody has signed up)
output=$(compose run --rm -T migrate npm run -s make-admin -- 09121234567 || true)
grep -q "No user with" <<<"$output"
echo "smoke test passed"
