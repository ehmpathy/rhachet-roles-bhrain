#!/usr/bin/env bash
######################################################################
# .what = one instinct ask: judge what the seat said this turn
#         against a set of rules, with a cheap cached brain
#
# .why  = the primitive every role's instinct composes; it knows no
#         role and no question of its own. the rules carry the question
#
# usage:
#   rhx instinct --rules '<glob>' --transcript <path> --mode plan
#   rhx instinct --rules '<glob>' --refs '<glob>' --transcript <path>
#   rhx instinct --rules '<glob>' --filter exchange --transcript @stdin   # onStop payload piped
#   rhx instinct --help
#
# guarantee:
#   - reads the seat's text only; never the tools the turn ran
#   - a line with read:, (record: ...), or guess: is never flagged;
#     a turn of only such lines asks no brain
#   - --mode plan calls no brain
#   - each ask writes .log/bhrain/instinct/<stamp>.pid<pid>.<uuid>/
#   - exit 0 = report, exit 1 = malfunction, exit 2 = constraint
######################################################################

set -euo pipefail

exec node -e "import('rhachet-roles-bhrain/cli/instinct').then(m => m.instinct())" -- "$@"
