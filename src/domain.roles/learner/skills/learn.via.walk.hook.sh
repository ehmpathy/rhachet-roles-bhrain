#!/usr/bin/env bash
######################################################################
# .what = shell entrypoint for the learn.via.walk.hook skill
#
# .why = the walk hooks ship off, so no short session pays for a walk
#        it never asked for. a tree whose seat runs long turns them on
#
# usage:
#   rhx learn.via.walk.hook get        # are the walk hooks on in this tree?
#   rhx learn.via.walk.hook set on     # turn them on
#   rhx learn.via.walk.hook set off    # turn them off
#   rhx learn.via.walk.hook del        # an alias of set off
#   rhx learn.via.walk.hook --help
#
# guarantee:
#   - idempotent: set on over on, or set off over off, writes naught
#   - scope is this tree: the marker sits in the gitignored learner cache
#
# exit codes:
#   0 = success, a no-op, or --help
#   1 = a malfunction, under a `💥 MalfunctionError:` header with its stack
#   2 = a refusal the caller must fix
######################################################################
set -euo pipefail

# a refusal is rendered and exits 2 inside the cli; aught that reaches this catch is a
# malfunction, so it prints under the qualified header with its stack beneath for the debug
exec node -e "import('rhachet-roles-bhrain/cli/learn.via.walk.hook').then(m => m.learnViaWalkHook()).catch((e) => { console.error('💥 MalfunctionError: ' + (e?.message ?? String(e))); if (e?.stack) console.error(String(e.stack).split('\n').map((line) => '   ' + line).join('\n')); process.exitCode = 1; })" -- "$@"
