#!/usr/bin/env bash
######################################################################
# .what = shell entrypoint for the learn.via.reflect skill
#
# .why = a seven-deep, seven-wide reflection on a correction that drives
#        itself: each accepted set prints the next question, and each depth
#        must build on the last answer, never sideways. no turn gate, so a
#        seat with no hook can finish one; the Stop hook hands the next
#        question where it fires
#
# usage:
#   rhx learn.via.reflect open --slug <class> --about '<the correction>' [--file <md>]
#   rhx learn.via.reflect set --slug <s> --depth N --why '<answer>' --skepticized '<case against>'
#   rhx learn.via.reflect set --slug <s> --wide K --fix '<fix>' --kind solid|fluid --owner '<seat>'
#   rhx learn.via.reflect get [--slug <s>]
#   rhx learn.via.reflect close --slug <s> [--file <md>]
#   rhx learn.via.reflect del --slug <s>
#   rhx learn.via.reflect --when hook.onStop     # the Stop hook
#   rhx learn.via.reflect --help
#
# guarantee:
#   - a stop with no live reflection exits 0 here, before node starts:
#     each live reflection (open, under the stall cap) keeps a <slug>.open
#     marker in the learner cache, and this shim globs for one
#   - a record is append-only; a refused set writes naught
#
# exit codes:
#   0 = success, a no-op, or --help
#   1 = a malfunction, under a `💥 MalfunctionError:` header with its stack
#   2 = a refusal the caller must fix; or, from the Stop hook, a held stop
#       (its reason on stderr, the one block channel a peer hook cannot drop)
######################################################################
set -euo pipefail

# the Stop hook pays naught when no reflection is open: no node, no state write.
# outside a git repo (git exits 128) the cwd is the root, as the cli resolves it too.
# any other git fault skips the cheap exit, so node runs and fails loud rather than a silent pass
for arg in "$@"; do
  if [[ "$arg" == "--when" ]]; then
    status=0
    root="$(git rev-parse --show-toplevel 2>/dev/null)" || status=$?
    if [[ "$status" == "128" ]]; then root="$PWD"; status=0; fi
    if [[ "$status" == "0" ]]; then
      markers=("$root/.agent/.cache/repo=bhrain/role=learner/skill=learn.via.reflect/"*.open)
      [[ -e "${markers[0]}" ]] || exit 0
    fi
    break
  fi
done

# a refusal is rendered and exits 2 inside the cli; aught that reaches this catch is a
# malfunction, so it prints under the qualified header with its stack beneath for the debug,
# and sets the exit code rather than exit at once, so a piped stderr drains whole
exec node -e "import('rhachet-roles-bhrain/cli/learn.via.reflect').then(m => m.learnViaReflect()).catch((e) => { console.error('💥 MalfunctionError: ' + (e?.message ?? String(e))); if (e?.stack) console.error(String(e.stack).split('\n').map((line) => '   ' + line).join('\n')); process.exitCode = 1; })" -- "$@"
