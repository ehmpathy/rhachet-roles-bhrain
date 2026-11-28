#!/usr/bin/env bash
######################################################################
# .what = shell entrypoint for route.stack skill
#
# .why = a driver steps aside onto a subgoal route, drives it with
#        every guard and review, then pops back to the stone it left.
#        the push saves the bound route; the pop rebinds it.
#
# usage:
#   ./route.stack.sh push --route .behavior/my-subgoal --why 'schema subgoal'
#   ./route.stack.sh pop [--from .behavior/my-subgoal]
#   ./route.stack.sh get [--output json]
#
# guarantee:
#   - moves the caller's own bind: a seated clone's pin, else the branch
#   - push saves the frame before it rebinds; pop rebinds before it drops
#   - a push that would loop, an empty pop, and a gone route are refused
######################################################################
set -euo pipefail

exec node -e "import('rhachet-roles-bhrain/cli/route.stack').then(m => m.routeStack())" -- "$@"
