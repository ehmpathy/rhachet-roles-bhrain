#!/usr/bin/env bash
######################################################################
# .what = scan what a commit would carry for a time of day
#
# .why  = no commit on github may carry a time of day, in a file or in
#         its message. the check runs before each commit, on the staged
#         lines and the message, so a stamp never reaches a push
#
# usage:
#   rhx scan.stamps                              # the staged diff
#   rhx scan.stamps --message .temp/commit.md    # the staged diff + a message file
#   rhx scan.stamps --worktree                   # every tracked change + untracked file, before a stage
#
# shapes, each a time of day:
#   - a colon clock       hour digits, a colon, minute digits
#   - a masked clock      two letters of H, X, or # around a colon
#   - a dash time id      eight date digits, a T, six clock digits; or a T, digits, a dash
#
# guarantee:
#   - reads only added lines of the staged diff, never main's history
#   - exit 0 = clean · exit 2 = a stamp found, each line named
######################################################################
set -euo pipefail

PATTERN='[0-9]{1,2}:[0-9]{2}|[0-9]{8}T[0-9]{6}|T[0-9]{2}-[0-9]{2}|[HhXx#?]{2}:[MmXx#?]{2}'

# parse the one optional flag
MESSAGE=""
SCOPE="staged"
while [ $# -gt 0 ]; do
  case "$1" in
    --message) MESSAGE="${2:-}"; shift 2 ;;
    --worktree) SCOPE="worktree"; shift ;;
    --skill|--repo|--role) shift 2 ;; # rhx passes its own route flags through
    --help|-h) sed -n '3,/^######/p' "${BASH_SOURCE[0]}"; exit 0 ;;
    *) echo "✋ ConstraintError: scan.stamps: unknown arg '$1'" >&2
       echo "   └─ fix: rhx scan.stamps [--message <file>]" >&2
       exit 2 ;;
  esac
done

# grep that treats only exit 1 (no match) as clean; any other exit is a fault, loud
# (a fault read as "no match" would report clean and let a stamp through)
grep_hits() {
  local rc=0
  grep "$@" || rc=$?
  if [ "$rc" -gt 1 ]; then
    echo "💥 MalfunctionError: scan.stamps: grep failed (exit $rc), so the scan cannot vouch for clean" >&2
    exit 1
  fi
}

# the lines a commit would add, with the file each sits in
# staged (default): the index · worktree: every tracked change plus every untracked file
DIFF_ADDED_AWK='/^\+\+\+ b\//{file=substr($0,7); next} /^\+/{print file ": " substr($0,2)}'
if [ "$SCOPE" = "staged" ]; then
  LINES_ADDED="$(git diff --cached -U0 --no-color | awk "$DIFF_ADDED_AWK")"
else
  LINES_TRACKED="$(git diff -U0 --no-color | awk "$DIFF_ADDED_AWK")"
  mapfile -d '' -t UNTRACKED < <(git ls-files --others --exclude-standard -z)
  LINES_UNTRACKED=""
  if [ "${#UNTRACKED[@]}" -gt 0 ]; then
    LINES_UNTRACKED="$(grep_hits -HnE "$PATTERN" -- "${UNTRACKED[@]}")"
  fi
  LINES_ADDED="$(printf '%s\n%s' "$LINES_TRACKED" "$LINES_UNTRACKED")"
fi
HITS_DIFF="$(printf '%s' "$LINES_ADDED" | grep_hits -E "$PATTERN")"

# the message, if named
HITS_MESSAGE=""
if [ -n "$MESSAGE" ]; then
  if [ ! -f "$MESSAGE" ]; then
    echo "✋ ConstraintError: scan.stamps: no message file at $MESSAGE" >&2
    exit 2
  fi
  HITS_MESSAGE="$(grep_hits -nE "$PATTERN" "$MESSAGE")"
fi

# clean: the status tree on stdout, exit 0
if [ -z "$HITS_DIFF" ] && [ -z "$HITS_MESSAGE" ]; then
  echo "🦉 the pond reflects"
  echo ""
  echo "📜 scan.stamps${MESSAGE:+ --message $MESSAGE}"
  echo "   ├─ ${SCOPE} lines = clean"
  if [ -n "$MESSAGE" ]; then echo "   └─ message = clean"; else echo "   └─ message = not named"; fi
  exit 0
fi

# a stamp found: all output on stderr, exit 2
COUNT_DIFF="$(printf '%s' "$HITS_DIFF" | grep_hits -c .)"
COUNT_MESSAGE="$(printf '%s' "$HITS_MESSAGE" | grep_hits -c .)"
{
  echo "📜 scan.stamps${MESSAGE:+ --message $MESSAGE}"
  echo "   ├─ ${SCOPE} lines = ${COUNT_DIFF:-0} stamp(s)"
  echo "   └─ message = ${COUNT_MESSAGE:-0} stamp(s)"
  echo ""
  echo "✋ ConstraintError: scan.stamps: a time of day would reach a commit"
  [ -n "$HITS_DIFF" ] && printf '%s\n' "$HITS_DIFF" | sed 's/^/   ├─ /'
  [ -n "$HITS_MESSAGE" ] && printf '%s\n' "$HITS_MESSAGE" | sed "s|^|   ├─ $MESSAGE:|"
  echo "   └─ fix: cut the time of day; build test instants at run time from a date-only base"
} >&2
exit 2
