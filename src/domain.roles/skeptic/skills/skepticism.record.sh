#!/usr/bin/env bash
######################################################################
# .what = write one record of a skepticized claim, or read each with
#         whether it still holds
#
# .why  = a claim skepticized once is cited as (record: <slug>), never
#         re-derived, until its source moves; this is the one writer of
#         .skepticism/, so a case and its index row land together
#
# usage:
#   rhx skepticism.record set --slug stage-is-prep --claim '<claim>' \
#     --read '<the read>' --source-path serverless.yml
#   rhx skepticism.record set --slug tests-pass --claim '<claim>' \
#     --read '<the read>' --source-command '<cmd>' --source-exit 0
#   rhx skepticism.record get [--slug <slug>]
#   rhx skepticism.record --help
#
# guarantee:
#   - records live in .skepticism/ of the bound route, or of the repo
#   - a file source is hashed at the write; an absent source is refused
#   - a command source is never re-run, so its staleness goes unchecked
#   - exit 0 = written or read, exit 1 = malfunction, exit 2 = constraint
######################################################################
set -euo pipefail

# one dispatch, one banner: hand "$@" to the cli through node
# (rule.require.review-by-wrapper-pattern)
exec node -e "import('rhachet-roles-bhrain/cli/skepticism.record').then(m => m.skepticismRecord())" -- "$@"
