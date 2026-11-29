#!/usr/bin/env bash
######################################################################
# .what = a fast front for the learner memory.guard hook (`memory.guard.sh --mode hook`): one bash
#         process, zero forks, on every call that cannot touch claude native memory; the stock
#         skill beside it (a node start) on every call that might
#
# .why  = the stock hook boots node on each Write, Edit, and Bash call to reach an allow nearly every
#         time. stock reads a native-memory path from three fields alone: tool_input.file_path (a path
#         that has `.claude/`, then `/memory` or `/MEMORY.md`), tool_input.command (each word under
#         `.claude/`), and cwd (a relative redirect is graded by it). a quote only hides chars, never
#         joins them, so a call whose three fields have no `.claude` names no memory path
#
# .how  = 1. read stdin with a builtin
#         2. a payload that does not open with `{`, or has a real \u escape (it could spell a dot), or
#            whose three fields cannot be read plain => delegate
#         3. file_path with `.claude` and then memory or MEMORY.md, or command or cwd with `.claude`
#            => delegate. none of them => exit 0, silent
#         4. delegate = exec the stock skill with the same args and stdin, so every block, nudge, and
#            malfunction is stock's own, byte for byte
#         5. no stock skill beside the front fails closed: exit 2 and a malfunction header (this gate
#            guards a write)
#
# .note = only tool_input and cwd are read. a live payload's transcript_path sits under ~/.claude, so a
#         test of the whole payload would delegate every call
# .note = self-contained on purpose: the learner may be installed without the driver, so this front
#         cannot source the driver's operations file
######################################################################
HOOK_DIR="${BASH_SOURCE[0]%/*}"
[[ "$HOOK_DIR" == "${BASH_SOURCE[0]}" ]] && HOOK_DIR="."
HOOK_STOCK="$HOOK_DIR/../../skills/memory.guard.sh"
HOOK_ARGS=("$@")
HOOK_LC_ALL_OLD="${LC_ALL-__unset__}"
LC_ALL=C

# the malfunction of a front that found no stock skill: the call stays blocked
if [[ ! -f "$HOOK_STOCK" ]]; then
  {
    printf '%s\n' "💥 MalfunctionError: memory.guard front found no stock skill"
    printf '%s\n' "   ├─ expected = .agent/repo=bhrain/role=learner/skills/memory.guard.sh"
    printf '%s\n' "   ├─ the call stays blocked"
    printf '%s\n' "   └─ fix"
    printf '%s\n' "      ├─ in rhachet-roles-bhrain: npm run build"
    printf '%s\n' "      └─ in a consumer repo: rhx upgrade"
  } >&2
  exit 2
fi

STDIN_INPUT=""
IFS= read -r -d '' STDIN_INPUT || true

# the stock skill, with the same args and the same stdin
delegate() {
  [[ "$HOOK_LC_ALL_OLD" == "__unset__" ]] && unset LC_ALL
  [[ "$HOOK_LC_ALL_OLD" == "__unset__" ]] || LC_ALL="$HOOK_LC_ALL_OLD"
  exec bash "$HOOK_STOCK" "${HOOK_ARGS[@]}" <<<"$STDIN_INPUT"
}

# a payload past 8KB goes to stock before any match: bash's `${var#*pat}` and `*pat*` test each
# prefix, so a scan costs the square of the length (a 160KB payload took ~11s per call in ci; stock, 0.3s)
HOOK_MAX_BYTES=8192
(( ${#STDIN_INPUT} <= HOOK_MAX_BYTES )) || delegate

# the payload must open with `{` (a json object), and carry no real \u escape: an even run (maybe none)
# of backslashes, then one backslash and u
UNICODE_RE='(^|[^\\])(\\\\)*\\u'
[[ "$STDIN_INPUT" == '{'* ]] || delegate
[[ ! "$STDIN_INPUT" =~ $UNICODE_RE ]] || delegate

# the plain string value of a json key, into FIELD ("" = the key is absent)
# a key that repeats, a value that is no string, or a value with a backslash is no plain read => delegate
FIELD=""
field_of() {
  local key="\"$1\"" rest
  FIELD=""
  rest="${STDIN_INPUT#*"$key"}"
  [[ "$rest" != "$STDIN_INPUT" ]] || return 0
  [[ "$rest" != *"$key"* ]] || delegate
  rest="${rest#"${rest%%[![:space:]]*}"}"
  [[ "$rest" == :* ]] || delegate
  rest="${rest#:}"
  rest="${rest#"${rest%%[![:space:]]*}"}"
  [[ "$rest" == \"* ]] || delegate
  rest="${rest#\"}"
  FIELD="${rest%%\"*}"
  [[ "$FIELD" != *'\'* ]] || delegate
  return 0
}

field_of file_path
[[ "$FIELD" != *.claude*memory* && "$FIELD" != *.claude*MEMORY.md* ]] || delegate
field_of command
[[ "$FIELD" != *.claude* ]] || delegate
field_of cwd
[[ "$FIELD" != *.claude* ]] || delegate
exit 0
