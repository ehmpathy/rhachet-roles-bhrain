#!/usr/bin/env bash
######################################################################
# .what = run a list of literal find-and-replace pairs over one glob,
#         in the order given, each through sedreplace (plan, then apply)
#
# .why  = a rename of N names is N sedreplace pairs, each owed a plan
#         before its apply; a shell loop is not paved, so the batch is
#
# usage:
#   printf 'oldA\tnewA\noldB\tnewB\n' | rhx sedreplace.batch --pairs @stdin --glob 'src/**/*.ts'
#   printf 'oldA\tnewA\n' | rhx sedreplace.batch --pairs @stdin --glob 'src/**/*.ts' --mode apply
#
# input:
#   --pairs @stdin  the pairs ride on stdin, one per line: <old><tab><new>;
#                   a blank line is skipped (required; stdin is read only then)
#   --glob          the files to rewrite (required), as sedreplace reads it;
#                   refused where it reaches a route's verbatim .seeds/
#   --mode          plan (default) prints each pair's plan; apply prints the
#                   plan each pair applies, then rewrites
#
# guarantee:
#   - every row is checked before any pair is sent; a bad row halts the batch
#     with exit 2 and no file rewritten, and a row with a second tab is refused
#   - pairs run in order, so put a longer name before a name it holds
#   - each pair is a literal match, never a regex
#   - each pair's full plan is printed, in plan and in apply, so no rewrite is blind
#   - plan by default; exit 2 on bad input or a malformed pair
######################################################################
set -euo pipefail

GLOB=""
MODE="plan"
PAIRS=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    # a bare value flag as the last arg reads as empty, so the checks below name it
    --pairs) PAIRS="${2:-}"; shift $(( $# >= 2 ? 2 : 1 )) ;;
    --glob) GLOB="${2:-}"; shift $(( $# >= 2 ? 2 : 1 )) ;;
    --mode) MODE="${2:-}"; shift $(( $# >= 2 ? 2 : 1 )) ;;
    --skill|--repo|--role) shift 2 ;;
    --help|-h) awk 'NR > 1 { print } NR > 2 && /^#####/ { exit }' "${BASH_SOURCE[0]}"; exit 0 ;;
    *)
      echo "✋ ConstraintError: sedreplace.batch: unknown arg '$1'" >&2
      echo "   └─ fix: rhx sedreplace.batch --help" >&2
      exit 2
      ;;
  esac
done
if [[ "$PAIRS" != "@stdin" ]]; then
  echo "✋ ConstraintError: sedreplace.batch: --pairs needs a value, @stdin" >&2
  echo "   └─ fix: printf 'old\\tnew\\n' | rhx sedreplace.batch --pairs @stdin --glob '<glob>'" >&2
  exit 2
fi
if [[ -z "$GLOB" ]]; then
  echo "✋ ConstraintError: sedreplace.batch: --glob needs a value" >&2
  echo "   └─ fix: rhx sedreplace.batch --pairs @stdin --glob 'src/**/*.ts'" >&2
  exit 2
fi
if [[ "$MODE" != "plan" && "$MODE" != "apply" ]]; then
  echo "✋ ConstraintError: sedreplace.batch: --mode '$MODE' is not plan or apply" >&2
  echo "   └─ fix: pass --mode apply to rewrite, or omit it to plan" >&2
  exit 2
fi

# a route's .seeds/ holds verbatim speech, so no sweep may reach it (rule.always.witness-every-bulk-edit)
# the glob is never expanded here: an expansion walks the whole tree (node_modules, links, all).
# instead, the .seeds/ files git knows (tracked, or untracked and not ignored; git follows no
# link and skips node_modules) are matched, as strings, against the glob
SEEDS_REACHED=""
if [[ "$GLOB" != *".seeds"* ]]; then
  GLOB_ZERO_DIR="${GLOB//\*\*\//}" # .note = a `**/` also matches zero dirs
  while IFS= read -r -d '' FILE; do
    # shellcheck disable=SC2053 # .note = the glob is matched as a pattern, on purpose
    if [[ "$FILE" == $GLOB || "$FILE" == $GLOB_ZERO_DIR ]]; then SEEDS_REACHED="$FILE"; break; fi
  done < <(git ls-files -z --cached --others --exclude-standard -- ':(glob).seeds/**' ':(glob)**/.seeds/**' 2>/dev/null || true)
fi
if [[ -n "$SEEDS_REACHED" || "$GLOB" == *".seeds"* ]]; then
  echo "✋ ConstraintError: sedreplace.batch: --glob '$GLOB' reaches a route's verbatim .seeds/ (${SEEDS_REACHED:-by name})" >&2
  echo "   └─ fix: narrow --glob so it names no .seeds/ dir; a seed's .said is never rewritten" >&2
  exit 2
fi

# read and check every row before any is sent, so a bad row never lands half a batch.
# each row is read whole (IFS empty), then split at its tab by parameter expansion: a tab
# IFS would merge adjacent separators and trim edge tabs, so an empty field would shift the rest
# (hazard.a-whitespace-ifs-collapses-empty-fields)
OLDS=()
NEWS=()
while IFS= read -r ROW || [[ -n "${ROW:-}" ]]; do
  [[ -z "${ROW:-}" ]] && continue
  # a tab is invisible in a refusal, so each row is echoed with its tabs named
  ROW_SHOWN="${ROW//$'\t'/<tab>}"
  if [[ "$ROW" != *$'\t'* ]]; then
    echo "✋ ConstraintError: sedreplace.batch: row '$ROW_SHOWN' has no <tab>" >&2
    echo "   └─ fix: write each row as <old><tab><new>" >&2
    exit 2
  fi
  OLD="${ROW%%$'\t'*}"
  NEW="${ROW#*$'\t'}"
  if [[ "$NEW" == *$'\t'* ]]; then
    echo "✋ ConstraintError: sedreplace.batch: row '$ROW_SHOWN' holds more than one <tab>" >&2
    echo "   └─ fix: write each row as <old><tab><new>, one tab per row" >&2
    exit 2
  fi
  if [[ -z "$OLD" ]]; then
    echo "✋ ConstraintError: sedreplace.batch: row '$ROW_SHOWN' has an empty <old>" >&2
    echo "   └─ fix: write each row as <old><tab><new>" >&2
    exit 2
  fi
  if [[ -z "$NEW" ]]; then
    echo "✋ ConstraintError: sedreplace.batch: row '$ROW_SHOWN' has an empty <new>" >&2
    echo "   └─ fix: write each row as <old><tab><new>" >&2
    exit 2
  fi
  OLDS+=("$OLD")
  NEWS+=("$NEW")
done

echo "🦉 one pair at a time"
echo ""
echo "🐚 sedreplace.batch --pairs @stdin --glob '$GLOB' --mode $MODE"
COUNT=0
for AT in "${!OLDS[@]}"; do
  OLD="${OLDS[$AT]}"
  NEW="${NEWS[$AT]}"
  COUNT=$((COUNT + 1))

  # the pair rides on stdin, so { } ( ) [ ] in a pattern never meet a shell heuristic
  PLAN="$(printf '%s\0%s' "$OLD" "$NEW" | rhx sedreplace --old @stdin --new @stdin --glob "$GLOB")"

  # a pair that matches no file is reported, never applied: sedreplace keeps no plan for it
  if grep -qF 'no files contain pattern' <<< "$PLAN"; then
    echo "   ├─ $OLD → $NEW (0 files)"
    continue
  fi
  echo "   ├─ $OLD → $NEW"

  # the witness: plan mode prints the plan; apply prints the plan it applies, as sedreplace renders it
  if [[ "$MODE" == "apply" ]]; then
    printf '%s\0%s' "$OLD" "$NEW" | rhx sedreplace --old @stdin --new @stdin --glob "$GLOB" --mode apply
  else
    echo "$PLAN"
  fi
done
echo "   └─ $COUNT pairs, $MODE"
