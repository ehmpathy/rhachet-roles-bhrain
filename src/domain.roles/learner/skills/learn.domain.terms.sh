#!/usr/bin/env bash
######################################################################
# .what = shell entrypoint for the learn.domain.terms skill
#
# .why = tends the repo's domain.terms glossary. two faces, one skill:
#        - --when hook.onStop : staleness check for the onStop sweephook;
#          exit 2 to hold the stop when the distillation is stale, else exit 0.
#          read-only — it never writes.
#        - (no --when) : the clone's reflect-and-distill guide; findserts the
#          glossary scaffold, then prints how to distill.
#
# usage:
#   ./learn.domain.terms.sh --when hook.onStop   # onStop staleness nudge
#   ./learn.domain.terms.sh                       # clone reflect-and-distill guide
#
# exit codes:
#   0 = fresh (hook) or guide printed (clone)
#   2 = stale (hook) — hold the stop open (never a write)
#
# reach: the learner declares this hook, so every seat that holds the role
#        runs it at each stop; until a clone opts in via
#        `rhx learn.terms.hook set on` there is no state file, and the hook
#        exits 0 before node starts
######################################################################
set -euo pipefail

# the opt-in: no state file → the hook passes the stop, silent (fulcrum F063). the path must
# match TERMS_HOOK_STATE_PATH_SHOWN in getOneTermsHookState.ts. both forms the parser takes for
# the hook face are matched, so neither one holds a stop the repo never opted in to
if [[ ( " $* " == *" --when hook.onStop "* || " $* " == *" --when=hook.onStop "* ) && ! -e .meter/learn.terms.hook.json ]]; then
  exit 0
fi

# the .then chains (awaits) learnDomainTerms — its awaited fs io keeps the event
# loop alive to completion. the .catch surfaces any rejection loud + sets a
# non-zero exit, rather than lean on node's default unhandled-rejection dump
# (which prints a machine-specific stack). print the clean message only, so the
# error is legible + deterministic (fail-loud, never fail-hide)
exec node -e "import('rhachet-roles-bhrain/cli/learn').then(m => m.learnDomainTerms()).catch((e) => { console.error(e?.message ?? e); process.exit(1); })" -- "$@"
