#!/usr/bin/env bash
######################################################################
# .what = replay a withheld `rhx clone say` screen through the rhachet
#         classifier installed in this repo
#
# .why  = the clone-say debug log holds the exact screen a say was
#         refused on. a replay tells whether the installed rhachet would
#         still refuse it, with no live clone and no wait for a stop
#
# usage:
#   rhx clone.say.replay --log .agent/.cache/repo=rhachet/skill=clone-say/debug.<date>.log
#   rhx clone.say.replay --log <path> --entry 1
#
# guarantee:
#   - read-only; prints to stdout, writes no file
#   - --entry is 1-based; the default is the last entry of the log
#   - exit 2 on bad input or a log with no screen pair
######################################################################
set -euo pipefail

# the help is this header, the one convention every skill here shares
for ARG in "$@"; do
  if [[ "$ARG" == "--help" || "$ARG" == "-h" ]]; then
    awk 'NR > 1 { print } NR > 2 && /^#####/ { exit }' "${BASH_SOURCE[0]}"
    exit 0
  fi
done

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec node "$SKILL_DIR/clone.say.replay.js" "$@"
