#!/usr/bin/env bash
######################################################################
# .what = shell entrypoint for the learn.via.walk skill
#
# .why = a long run narrows to the next row. the walk restores the frame
#        in five stops: daydream, feel, learn, zoom out, zoom in. while
#        the hooks are on, a Stop hook opens a walk when one is due (3h,
#        then an idle wake) and serves each next stop in a turn of its own;
#        with them off, a seat takes the stops by hand, no turn gate
#
# usage:
#   rhx learn.via.walk due
#   rhx learn.via.walk open
#   rhx learn.via.walk set --stop <daydream|feel|learn|zoomout|zoomin> --say '<text>'
#   rhx learn.via.walk get
#   rhx learn.via.walk close [--captured '<what you captured>'] [--file <md>]
#   rhx learn.via.walk --when hook.onStop | hook.onTalk   # the hooks
#   rhx learn.via.walk --help
#
# guarantee:
#   - the hooks are off by default; `rhx learn.via.walk.hook set on`
#     writes a .on marker in the learner cache, and while it is absent
#     each hook exits 0 here, before node starts
#   - a record is append-only; a refused set writes naught
#
# exit codes:
#   0 = success, a no-op, or --help
#   1 = a malfunction, under a `💥 MalfunctionError:` header with its stack
#   2 = a refusal the caller must fix; or, from the Stop hook, a held stop
#       (its reason on stderr, the one block channel a peer hook cannot drop)
######################################################################
set -euo pipefail

# a hook pays naught while the walk is off in this tree: no node, no state write.
# outside a git repo (git exits 128) the cwd is the root, as the cli resolves it too.
# any other git fault skips the cheap exit, so node runs and fails loud rather than a silent pass
for arg in "$@"; do
  if [[ "$arg" == "--when" ]]; then
    status=0
    root="$(git rev-parse --show-toplevel 2>/dev/null)" || status=$?
    if [[ "$status" == "128" ]]; then root="$PWD"; status=0; fi
    if [[ "$status" == "0" ]]; then
      [[ -e "$root/.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk/.on" ]] || exit 0
    fi
    break
  fi
done

# a refusal is rendered and exits 2 inside the cli; aught that reaches this catch is a
# malfunction, so it prints under the qualified header with its stack beneath for the debug,
# and sets the exit code rather than exit at once, so a piped stderr drains whole
exec node -e "import('rhachet-roles-bhrain/cli/learn.via.walk').then(m => m.learnViaWalk()).catch((e) => { console.error('💥 MalfunctionError: ' + (e?.message ?? String(e))); if (e?.stack) console.error(String(e.stack).split('\n').map((line) => '   ' + line).join('\n')); process.exitCode = 1; })" -- "$@"
