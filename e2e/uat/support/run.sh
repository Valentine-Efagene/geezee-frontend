#!/usr/bin/env bash
# `npm run uat`: checks that the journeys fit in this computer's memory, then runs them. If they do not, it offers the
# spot runner. TEST_LOCAL=1 runs them here without asking.
set -euo pipefail
api="${UAT_API_DIR:-../api}"

# The journeys these arguments pick, by the names the spot runner uses.
names=()
for arg in "$@"; do
  [[ "$arg" == -* ]] && continue
  for spec in e2e/uat/*/*.spec.ts; do
    if [[ "$spec" == *"${arg%%:[0-9]*}"* ]]; then names+=("uat/$(basename "$(dirname "$spec")")"); fi
  done
done
[[ ${#names[@]} -gt 0 ]] || names=(uats)

if [[ "${UAT_REUSE_STACK:-}" != 1 ]]; then
  # The web build and the cluster, then a browser and a site for each worker. See infra/k8s/README.md in the API repo.
  bash "$api/infra/test-runner/where-to-run.sh" $((2500 + 700 * ${UAT_WORKERS:-3})) "The browser journeys" "${names[@]}" || {
    code=$?
    [[ $code == 4 ]] && exit 0   # sent to the spot runner
    exit $code
  }
fi
exec npx playwright test "$@"
