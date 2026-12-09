#!/usr/bin/env bash
######################################################################
# .what = hold the stop on an excuse that has no solution
#
# .why = a problem the clone names owes the act that cures it; the stop is
#        held until the reply answers the line with an act the turn ran
#
# usage:
#   rhx achieve.resilience.via.solution --when hook.onStop
#   rhx achieve.resilience.via.solution --transcript <path>   # by hand
#
# exit codes:
#   0 = no excuse, an answered excuse, or the cap of holds met
#   2 = the stop is held, or a malfunction (fails closed)
######################################################################
set -euo pipefail

exec node -e "import('rhachet-roles-bhrain/cli/achieve.resilience').then(m => m.achieveResilience())" -- --via solution "$@"
