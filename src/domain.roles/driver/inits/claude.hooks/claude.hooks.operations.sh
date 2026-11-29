#!/usr/bin/env bash
######################################################################
# .what = the shared preamble of the driver's bash hook fronts, to be sourced (never run)
#
# .why  = each front answers "allow / naught to say" with bash builtins and hands every
#         doubt to the stock skill beside it. the steps they share live here once: read the
#         payload, locate the stock skill, delegate, spot a unicode escape, render the malfunction
#
# .how  = a front sets HOOK_DIR to its own dir, sources this file, then calls hook_begin:
#           HOOK_DIR="${BASH_SOURCE[0]%/*}"
#           source "$HOOK_DIR/claude.hooks.operations.sh"
#           hook_begin <skill> <role> <pretool|lifecycle> "$@"
#
# .note = the stock skill sits at "$HOOK_DIR/../../skills/<skill>.sh", in the src tree and in
#         the linked .agent/repo=bhrain/role=<role>/inits/... tree alike
# .note = a front never blocks in its own words. its one voice is the malfunction below, for a
#         stock skill that is absent
######################################################################

# the shell's own locale is C for the glob ranges; a delegate restores the caller's, so stock sees no change
HOOK_LC_ALL_OLD="${LC_ALL-__unset__}"
LC_ALL=C

# a real \u escape: an even run (maybe none) of backslashes, then one backslash and u
HOOK_UNICODE_RE='(^|[^\\])(\\\\)*\\u'

HOOK_SKILL=""
HOOK_ROLE=""
HOOK_KIND=""
HOOK_STOCK=""
HOOK_ARGS=()
HOOK_STDIN_READ=""
STDIN_INPUT=""
PAYLOAD=""

######################################################################
# .what = names the skill of this front, finds its stock skill, and fails closed if a pretool front has none
# .args = $1 skill, $2 role, $3 kind (pretool | lifecycle), then the args of the front
######################################################################
hook_begin() {
  HOOK_SKILL="$1"
  HOOK_ROLE="$2"
  HOOK_KIND="$3"
  shift 3
  HOOK_ARGS=("$@")
  HOOK_STOCK="$HOOK_DIR/../../skills/$HOOK_SKILL.sh"
  [[ "$HOOK_KIND" == "pretool" && ! -f "$HOOK_STOCK" ]] && hook_malfunction
  return 0
}

######################################################################
# .what = renders the malfunction of a front that found no stock skill, then exits
# .why  = a pretool front exits 2, so the call stays blocked and never fails open; a
#         lifecycle front exits 1, the malfunction code
######################################################################
hook_malfunction() {
  local code=1
  local line="this hook did not run"
  [[ "$HOOK_KIND" == "pretool" ]] && code=2
  [[ "$HOOK_KIND" == "pretool" ]] && line="the call stays blocked"
  {
    printf '%s\n' "💥 MalfunctionError: $HOOK_SKILL front found no stock skill"
    printf '%s\n' "   ├─ expected = .agent/repo=bhrain/role=$HOOK_ROLE/skills/$HOOK_SKILL.sh"
    printf '%s\n' "   ├─ $line"
    printf '%s\n' "   └─ fix"
    printf '%s\n' "      ├─ in rhachet-roles-bhrain: npm run build"
    printf '%s\n' "      └─ in a consumer repo: rhx upgrade"
  } >&2
  exit "$code"
}

######################################################################
# .what = reads stdin whole into STDIN_INPUT, with a builtin; a payload past 8KB goes to stock at once
# .why  = bash's `${var#*pat}` and `*pat*` test each prefix, so a scan costs the square of the
#         length: a 160KB payload took ~11s per call in ci, where stock takes 0.3s
######################################################################
HOOK_MAX_BYTES=8192
hook_read_stdin() {
  STDIN_INPUT=""
  IFS= read -r -d '' STDIN_INPUT || true
  HOOK_STDIN_READ=1
  (( ${#STDIN_INPUT} <= HOOK_MAX_BYTES )) || hook_delegate
  return 0
}

######################################################################
# .what = sets PAYLOAD to STDIN_INPUT less its final newlines, as the stock $(cat) drops them
######################################################################
hook_payload() {
  PAYLOAD="$STDIN_INPUT"
  while [[ "$PAYLOAD" == *$'\n' ]]; do PAYLOAD="${PAYLOAD%$'\n'}"; done
  return 0
}

######################################################################
# .what = true when $1 has a real \u escape, which could spell a marker the front looks for
######################################################################
hook_has_unicode_escape() {
  [[ "$1" =~ $HOOK_UNICODE_RE ]]
}

######################################################################
# .what = execs the stock skill with the same args and the same stdin, so every block and its words stay stock's
######################################################################
hook_delegate() {
  [[ -f "$HOOK_STOCK" ]] || hook_malfunction
  [[ "$HOOK_LC_ALL_OLD" == "__unset__" ]] && unset LC_ALL
  [[ "$HOOK_LC_ALL_OLD" == "__unset__" ]] || LC_ALL="$HOOK_LC_ALL_OLD"
  [[ -n "$HOOK_STDIN_READ" ]] && exec bash "$HOOK_STOCK" "${HOOK_ARGS[@]}" <<<"$STDIN_INPUT"
  exec bash "$HOOK_STOCK" "${HOOK_ARGS[@]}"
}
