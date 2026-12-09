#!/usr/bin/env bash
######################################################################
# .what = persist a goal — flags one-by-one (recommended)
#
# .why = every ask deserves a promise; every promise deserves a goal
#
# usage (recommended — flags one-by-one):
#   rhx goal.memory.set \
#     --slug fix-login-bug \
#     --why.ask "fix the login bug" \
#     --why.purpose "users cannot access the app" \
#     --why.benefit "users can log in again" \
#     --what.outcome "login works without errors" \
#     --how.task "debug auth flow, fix the issue" \
#     --how.gate "login test passes" \
#     --status.choice inflight \
#     --status.reason "start now" \
#     --source peer:human
#
# status update (partial): --slug fix-login-bug --status.choice fulfilled --status.reason "..."
#
# required fields:
#   --why.ask        the original ask from human
#   --why.purpose    why this matters
#   --why.benefit    what success enables
#   --what.outcome   expected result
#   --how.task       work to be done
#   --how.gate       success criteria
#
# optional fields:
#   --slug           goal identifier (auto-generated if absent)
#   --status.choice  incomplete | blocked | enqueued | inflight | fulfilled | declined | deferred
#   --status.reason  why (declined and deferred owe one); --status.when = when a deferred goal resumes
#   --under --blends --blocked-by  goal tree links (slugs; blends and blocked-by take a comma list)
#   --how.gate.self-attested-why  why the done check is no command
#   --covers         ask hashes, comma-separated (--closed.why: no goal)
#   --source         peer:human | peer:system
#   --scope          route | repo (automatic — rarely needed)
#
# note: scope is automatic (route when bound, else repo); an explicit scope that differs fails fast.
#
# help: rhx goal.memory.set --help
######################################################################
set -euo pipefail

exec node -e "import('rhachet-roles-bhrain/cli/goal').then(m => m.goalMemorySet())" -- "$@"
