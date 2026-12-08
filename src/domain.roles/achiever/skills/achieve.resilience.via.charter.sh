#!/usr/bin/env bash
######################################################################
# .what = hold the stop on a hand-up that proves no limit
#
# .why = a hand-up is honest only when it names who holds the limit and the
#        one act they owe, and the turn shows the limit
#
# usage:
#   rhx achieve.resilience.via.charter --when hook.onStop
#   rhx achieve.resilience.via.charter --transcript <path>   # by hand
#
# exit codes:
#   0 = no hand-up, an answered hand-up, or the cap of holds met
#   2 = the stop is held, or a malfunction (fails closed)
######################################################################
set -euo pipefail

exec node -e "import('rhachet-roles-bhrain/cli/achieve.resilience').then(m => m.achieveResilience())" -- --via charter "$@"
