#!/usr/bin/env bash
######################################################################
# .what = entrypoint for the learner hook price probe
#
# .why  = rule.require.price-every-guard: a pr that adds or changes a
#         learner hook carries its measured price. this names the
#         instrument, so the measurement is one call, not a rederive
#
# usage:
#   rhx price.learner-hooks              # 20 runs per row
#   rhx price.learner-hooks --runs 50    # 50 runs per row
#
# guarantee:
#   - prints a markdown table: hook · state · wall ms / run · cpu ms / run
#   - runs each real shim against this repo's built dist (run a build first)
#   - names the cpu pressure the wall figures were taken under
#   - leaves no trace: its temp repo is removed
#
# .scope = a repo-local instrument, never published
######################################################################
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec node "$SKILL_DIR/price.learner-hooks.js" "$@"
