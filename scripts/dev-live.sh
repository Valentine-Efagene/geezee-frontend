#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

LIVE_ENV="$ROOT/.env.development.live"
if [[ -f "$LIVE_ENV" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$LIVE_ENV"
  set +a
fi

export NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-https://e092i7xtzi.execute-api.us-east-1.amazonaws.com}"
export NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-http://localhost:3000}"

echo "Geezee web (live API)"
echo "  NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL"
echo "  NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL"

exec npx next dev "$@"