#!/usr/bin/env bash
######################################################################
# .what = the skeptic's own instinct.of wrapper
#
# .why  = the skeptic ships its instincts in briefs/instincts/instincts.yml
#         and this one delegation; the subconscious base owns the run,
#         the toggle, the loop guard, and the 🫧 delivery
#
# usage:
#   rhx instinct.of --role skeptic get
#   rhx instinct.of --role skeptic set --as enabled
#   rhx instinct.of --role skeptic --to question-assumptions set --as disabled
#   rhx instinct.of --role skeptic del
#   rhx instinct.of --role skeptic --transcript <path>
#   rhx instinct.of --help
#
# guarantee:
#   - disabled by default: no ask runs until a repo enables one
#   - a disabled instinct exits before any brain call
#   - under --when hook.onStop, a fault exits 1 with its note on stderr, so the
#     stop passes (fail open) and the fault stays visible; only a hold exits 2
#   - exit 0 = report, exit 1 = malfunction, exit 2 = constraint or hold
#   - reach: the role declares the Stop hook, so every seat that holds the
#     role runs it; with no state file it exits 0 before node starts. a soft
#     nudge is said only into an enrolled clone (RHACHET_CLONE_SERIAL)
######################################################################
set -euo pipefail

# the role declares this hook, so every seat that holds the role runs it at each stop; until a
# repo enables an instinct there is no state file, and the hook exits here, before node starts
# (fulcrum F063). the run itself reads which instincts the state enables. both flag forms are
# matched, so neither one starts node for a repo that never enabled an instinct
if [[ ( " $* " == *" --when hook.onStop "* || " $* " == *" --when=hook.onStop "* ) && ! -e .meter/instinct.of.json ]]; then
  exit 0
fi

# rhachet already dispatched THIS wrapper via `rhx instinct.of --role skeptic`, so
# "$@" holds `--role skeptic` and the rest; hand it to the base cli through node,
# one dispatch, one banner (rule.require.review-by-wrapper-pattern)
exec node -e "import('rhachet-roles-bhrain/cli/instinct.of').then(m => m.instinctOf())" -- "$@"
