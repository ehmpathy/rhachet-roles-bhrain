#!/usr/bin/env bash
######################################################################
# .what = run a list of literal find-and-replace pairs over one glob,
#         in the order given, each through sedreplace (plan, then apply)
#
# .why  = a rename of N names is N sedreplace pairs, each owed a plan
#         before its apply; a shell loop is not paved, so the batch is
#
# usage:
#   printf 'oldA\tnewA\noldB\tnewB\n' | rhx sedreplace.batch --glob 'src/**/*.ts'
#   printf 'oldA\tnewA\n' | rhx sedreplace.batch --glob 'src/**/*.ts' --mode apply
#
# input:
#   stdin   one pair per line: <old><TAB><new>; a blank line is skipped
#   --glob  the files to rewrite (required), as sedreplace reads it
#   --mode  plan (default) prints each pair's plan; apply rewrites
#
# guarantee:
#   - pairs run in order, so put a longer name before a name it holds
#   - each pair is a literal match, never a regex
#   - plan by default; exit 2 on bad input or a malformed pair
######################################################################
set -euo pipefail

GLOB=""
MODE="plan"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --glob) GLOB="${2:-}"; shift 2 ;;
    --mode) MODE="${2:-}"; shift 2 ;;
    --skill|--repo|--role) shift 2 ;;
    --help|-h) sed -n '2,22p' "${BASH_SOURCE[0]}"; exit 0 ;;
    *) echo "✋ ConstraintError: sedreplace.batch: unknown arg $1" >&2; exit 2 ;;
  esac
done
if [[ -z "$GLOB" ]]; then
  echo "✋ ConstraintError: sedreplace.batch: --glob is required" >&2
  exit 2
fi
if [[ "$MODE" != "plan" && "$MODE" != "apply" ]]; then
  echo "✋ ConstraintError: sedreplace.batch: --mode takes plan or apply" >&2
  exit 2
fi

RHX="./node_modules/.bin/rhx"
echo "🦉 one pair at a time"
echo ""
echo "🐚 sedreplace.batch --glob '$GLOB' --mode $MODE"
COUNT=0
# each row is read whole (IFS empty), then split at its FIRST tab by parameter expansion: a tab
# IFS would merge adjacent separators and trim edge tabs, so an empty field would shift the rest
# (hazard.a-whitespace-ifs-collapses-empty-fields)
while IFS= read -r ROW || [[ -n "${ROW:-}" ]]; do
  [[ -z "${ROW:-}" ]] && continue
  if [[ "$ROW" != *$'\t'* ]]; then
    echo "✋ ConstraintError: sedreplace.batch: row '$ROW' has no <TAB>; each row is <old><TAB><new>" >&2
    exit 2
  fi
  OLD="${ROW%%$'\t'*}"
  NEW="${ROW#*$'\t'}"
  if [[ -z "$OLD" ]]; then
    echo "✋ ConstraintError: sedreplace.batch: row '$ROW' has an empty <old>" >&2
    exit 2
  fi
  if [[ -z "$NEW" ]]; then
    echo "✋ ConstraintError: sedreplace.batch: pair '$OLD' has an empty <new>" >&2
    exit 2
  fi
  COUNT=$((COUNT + 1))

  # the pair rides on stdin, so { } ( ) [ ] in a pattern never meet a shell heuristic
  PLAN="$(printf '%s\0%s' "$OLD" "$NEW" | "$RHX" sedreplace --old @stdin --new @stdin --glob "$GLOB")"

  # a pair that matches no file is reported, never applied: sedreplace keeps no plan for it
  if grep -qF 'no files contain pattern' <<< "$PLAN"; then
    echo "   ├─ $OLD → $NEW (0 files)"
    continue
  fi
  if [[ "$MODE" == "apply" ]]; then
    printf '%s\0%s' "$OLD" "$NEW" | "$RHX" sedreplace --old @stdin --new @stdin --glob "$GLOB" --mode apply > /dev/null
  fi
  echo "   ├─ $OLD → $NEW"
done
echo "   └─ $COUNT pairs, $MODE"
