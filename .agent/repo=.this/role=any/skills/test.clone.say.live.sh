#!/usr/bin/env bash
######################################################################
# .what = run the real `rhx clone say` into a live clone, the opt-in gate lifted
#
# .why  = sayToClone's reached:true door can only be proven against a seat
#         that is live, which no test can stand up. its case skips unless
#         BHRAIN_TEST_LIVE_CLONE_ADDR names a live clone; an inline env
#         prefix is not a paved command, so this names it once
#
# usage:
#   rhx test.clone.say.live --addr @:<clone>               # the clone to say into
#   rhx test.clone.say.live --addr @:<clone> --after 90    # wait 90s first
#
# --after: a clone's say is withheld while its screen shows a turn at work, so a
#          seat that says into itself must wait until its own turn has ended.
#          run this in the background, end the turn, and the say lands on the
#          idle input box (a say into a busy screen reads `focus-unrecognized`)
#
# find a live clone's address:
#   rhx instinct._.daemon get                  # each seat shows `clone: @:...`
#
# guarantee:
#   - runs the sayToClone integration suite with the gate set
#   - the say lands one 🫧 line in that clone; the instincts read 🫧 as
#     machine-said, so the seat judges naught of it
#   - passes git.repo.test's exit code through: 0 passed, 1 malfunction, 2 constraint
######################################################################
set -euo pipefail

ADDR=''
AFTER='0'
while [[ $# -gt 0 ]]; do
  case "$1" in
    --addr)
      [[ $# -ge 2 && -n "$2" ]] || {
        echo "✋ ConstraintError: test.clone.say.live: --addr needs a value" >&2
        echo "   └─ fix: rhx test.clone.say.live --addr @:<clone>" >&2
        exit 2
      }
      ADDR="$2"; shift 2 ;;
    --after)
      [[ $# -ge 2 && "$2" =~ ^[0-9]+$ ]] || {
        echo "✋ ConstraintError: test.clone.say.live: --after needs a value, a count of seconds" >&2
        echo "   └─ fix: rhx test.clone.say.live --addr @:<clone> --after 90" >&2
        exit 2
      }
      AFTER="$2"; shift 2 ;;
    --repo|--role|--skill) shift 2 ;; # rhx passes its own address through
    --help|-h) awk 'NR > 1 { print } NR > 2 && /^#####/ { exit }' "${BASH_SOURCE[0]}"; exit 0 ;;
    *)
      echo "✋ ConstraintError: test.clone.say.live: unknown arg '$1'" >&2
      echo "   └─ fix: rhx test.clone.say.live --help" >&2
      exit 2
      ;;
  esac
done

[[ "$ADDR" == @:* ]] || {
  echo "✋ ConstraintError: test.clone.say.live: --addr '$ADDR' does not name a clone as @:<clone>" >&2
  echo "   └─ fix: find one with: rhx instinct._.daemon get" >&2
  exit 2
}

echo "🦉 patience, the clone is said into"
echo ""
echo "🫧 test.clone.say.live --addr $ADDR --after $AFTER"
[[ "$AFTER" == '0' ]] || { echo "   ├─ wait: ${AFTER}s, so the clone's own turn can end first"; sleep "$AFTER"; }
echo "   └─ runs: path://sayToClone, live"
echo ""

export BHRAIN_TEST_LIVE_CLONE_ADDR="$ADDR"
exec rhx git.repo.test --what integration --mode apply --scope 'path://sayToClone'
