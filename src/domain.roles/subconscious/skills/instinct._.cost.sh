#!/usr/bin/env bash
######################################################################
# .what = meter the instinct trail: what each ask spent, and what it
#         found, graded metered, refused, or unknown
#
# .why  = the instinct's own meter, shaped as `rhx review._.cost`: both
#         levers (spend and yield), each with its trend by day and its
#         locus, so a costly instinct that flags little shows as a row
#
# usage:
#   rhx instinct._.cost --of tree           # every ask in this tree
#   rhx instinct._.cost --of ask            # the latest ask
#   rhx instinct._.cost --of ask --at <dir> # one ask, by its log dir
#   rhx instinct._.cost --help
#
# guarantee:
#   - reads .log/bhrain/instinct/ only; never calls a brain
#   - never estimates: an ask with no usage is unknown, never $0
#   - names why a cache read naught: cold, lapsed, or missed
#   - exit 0 = report, exit 1 = malfunction, exit 2 = constraint
######################################################################

set -euo pipefail

exec node -e "import('rhachet-roles-bhrain/cli/instinct._.cost').then(m => m.instinctCost())" -- "$@"
