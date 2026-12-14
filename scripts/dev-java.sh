#!/usr/bin/env bash
# Local Next.js against the Spring API (default port 30002). Share DATABASE_URL with database/.env.local.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-http://localhost:30002}"
export NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-http://localhost:3000}"
echo "  NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL"
echo "  (Start API: cd ../api && mvn spring-boot:run -Dspring-boot.run.profiles=local)"
exec npm run dev