#!/usr/bin/env bash
######################################################################
# .what = rename one identifier, whole word, across the files that cite one module
#
# .why  = sedreplace is literal: `Goal` also hits `setGoal`, `GoalStatus`
#
# usage:
#   rhx rename.identifier --old Goal --new AchieverGoal --module 'domain.objects/Achiever/Goal'
#   rhx rename.identifier --old Goal --new AchieverGoal --module '...' --mode apply
#
# guarantee:
#   - plan mode by default; no file changes without --mode apply
#   - whole word, case sensitive; only ts files that cite the module
######################################################################
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec node "$SKILL_DIR/rename.identifier.js" "$@"
