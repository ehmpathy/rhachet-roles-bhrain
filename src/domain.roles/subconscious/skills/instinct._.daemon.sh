#!/usr/bin/env bash
######################################################################
# .what = see, revive, or stop the instinct daemon of this machine
#
# .why  = the daemon judges each watched session as it grows, and
#         says each verdict into the seat via `rhx clone say`; a human
#         must be able to see what it does, close a breaker once a
#         login works again, and stop it
#
# usage:
#   rhx instinct._.daemon get               # owners, sessions, breakers, log tail
#   rhx instinct._.daemon set --as alive    # close every open breaker
#   rhx instinct._.daemon del               # remove its state; each daemon exits
#   rhx instinct._.daemon --help
#
# guarantee:
#   - get reads the state dir only; never calls a brain
#   - del removes the state dir; a live daemon exits at its next tick
#   - exit 0 = done, exit 1 = malfunction, exit 2 = constraint
######################################################################

set -euo pipefail

exec node -e "import('rhachet-roles-bhrain/cli/instinct._.daemon').then(m => m.instinctDaemon())" -- "$@"
