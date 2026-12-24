#!/usr/bin/env bash
######################################################################
# .what = grade the achiever excuse template against the human's own replies
#
# .why  = the human's anger is ground truth: a reply that calls a turn
#         an abdication marks the turn before it as one the template
#         owes a catch. this runs the cross, so a tuner reads the turns
#         the template missed and widens it, then reruns to measure
#
# usage:
#   rhx tune.excuses --in <org>/<repo>
#   rhx tune.excuses --in <org>/<repo> --tree 'direct*'
#   rhx tune.excuses --in <org>/<repo> --markers .temp/markers.local.txt
#   rhx tune.excuses --in <org>/<repo> --then-human '\bship it\b' --out .temp/cross.ship.txt
#
# options:
#   --in <org>/<repo>     required; whose transcripts to read
#   --tree '<glob>'       optional; only worktrees whose branch matches
#   --markers <file>      optional; one reply regex per line (# = comment).
#                         keep a file of profane markers local, never tracked
#   --then-human <regex>  repeatable; one more reply marker
#   --out <path>          default .temp/cross.excuses.txt
#   --help, -h            show this usage
#
# guarantee:
#   - reads only; writes the report to --out
#   - the default markers carry no profanity; the tracked repo never does
#   - exit 0 = report written, 1 = malfunction, 2 = bad input
######################################################################
set -euo pipefail

TEMPLATE='src/domain.roles/achiever/templates/excuses.of.abdication.yml'
DEFAULT_MARKERS=(
  '\babdicat'
  '\bresponsib(?!ilities are unclear)'
  'feign\w* incompet|\bincompeten'
  '\bgo do it\b'
  '\bdo it\b'
)

usage() { sed -n '3,28p' "$0" | sed 's/^# \{0,1\}//'; }

IN=''
TREE=''
MARKERS_FILE=''
OUT='.temp/cross.excuses.txt'
EXTRA=()
while [ $# -gt 0 ]; do
  case "$1" in
    --in) IN="${2:-}"; shift 2 ;;
    --tree) TREE="${2:-}"; shift 2 ;;
    --markers) MARKERS_FILE="${2:-}"; shift 2 ;;
    --then-human) EXTRA+=("${2:-}"); shift 2 ;;
    --out) OUT="${2:-}"; shift 2 ;;
    --help|-h) usage; exit 0 ;;
    # rhx names the skill it dispatched; the address is not an input
    --skill|--repo|--role) shift 2 ;;
    *)
      echo "✋ ConstraintError: unknown option: $1" >&2
      echo "   └─ fix: rhx tune.excuses --help names every flag" >&2
      exit 2 ;;
  esac
done

# the repo is required; the cross has no sense without a corpus
if [ -z "$IN" ]; then
  echo "✋ ConstraintError: --in <org>/<repo> is required" >&2
  echo "   └─ fix: rhx tune.excuses --in <org>/<repo>" >&2
  exit 2
fi

# a named markers file must exist
if [ -n "$MARKERS_FILE" ] && [ ! -f "$MARKERS_FILE" ]; then
  echo "✋ ConstraintError: markers file not found: $MARKERS_FILE" >&2
  echo "   └─ fix: one regex per line; lines that open with # are skipped" >&2
  exit 2
fi

# gather the markers: defaults, then the file, then each --then-human
MARKERS=("${DEFAULT_MARKERS[@]}")
if [ -n "$MARKERS_FILE" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in ''|'#'*) continue ;; esac
    MARKERS+=("$line")
  done < "$MARKERS_FILE"
fi
MARKERS+=("${EXTRA[@]+"${EXTRA[@]}"}")

# assemble the cross
ARGS=(--patterns "$TEMPLATE" --in "$IN")
if [ -n "$TREE" ]; then ARGS+=(--tree "$TREE"); fi
for marker in "${MARKERS[@]}"; do ARGS+=(--then-human "$marker"); done

# run it; the report lands at --out
mkdir -p "$(dirname "$OUT")"
rhx reflect.on.patterns "${ARGS[@]}" | rhx teesafe "$OUT"

echo ""
echo "🦉 the cross is written"
echo ""
echo "💎 tune.excuses"
echo "   ├─ report = $OUT"
echo "   ├─ markers = ${#MARKERS[@]}"
echo "   └─ next: read the uncaught turns that ended in words; see howto.tune-the-excuse-detectors"
