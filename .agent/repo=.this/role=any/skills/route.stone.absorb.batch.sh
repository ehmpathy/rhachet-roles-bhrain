#!/usr/bin/env bash
######################################################################
# .what = absorb many review concerns of one stone, one row per concern,
#         each through `rhx route.stone.set --as conceded|disputed`
#
# .why  = a round owes one disposition per concern; a shell loop is not
#         paved, so the batch is. each row's full route.stone.set output
#         is printed beneath its row, so no absorption is blind
#
# usage:
#   printf 'repo-rules\tconceded\tblocker.1\tbetter\n' | rhx route.stone.absorb.batch --stone 5.3.verification --rows @stdin
#   printf 'repo-rules\tdisputed\tnitpick.2\t<fulcrum path>\n' | rhx route.stone.absorb.batch --stone 5.3.verification --rows @stdin
#   rhx route.stone.absorb.batch --stone 5.3.verification --rows ./rows.a.tsv --rows ./rows.b.tsv
#
# input:
#   --stone          the stone (required)
#   --rows <source>  where the rows ride, one per line (required, repeatable):
#                    @stdin, or a file path. each source is read on its own,
#                    so a file whose last row ends with no newline keeps it apart:
#                    <reviewer><tab><conceded|disputed><tab><about><tab><last>
#                    last = the severity (better|urgent) for conceded,
#                    the fulcrum path (--why) for disputed; a blank line is skipped
#
# guarantee:
#   - every row is checked before any is sent; exit 2 on a malformed row,
#     with the empty or bad field named
#   - rows run in order; the first row route.stone.set refuses halts the batch
######################################################################
set -euo pipefail

STONE=""
SOURCES=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    # a bare value flag as the last arg reads as empty, so the checks below name it
    --stone) STONE="${2:-}"; shift $(( $# >= 2 ? 2 : 1 )) ;;
    --rows) SOURCES+=("${2:-}"); shift $(( $# >= 2 ? 2 : 1 )) ;;
    --skill|--repo|--role) shift 2 ;;
    --help|-h) awk 'NR > 1 { print } NR > 2 && /^#####/ { exit }' "${BASH_SOURCE[0]}"; exit 0 ;;
    *)
      echo "✋ ConstraintError: route.stone.absorb.batch: unknown arg '$1'" >&2
      echo "   └─ fix: rhx route.stone.absorb.batch --help" >&2
      exit 2
      ;;
  esac
done
if [[ -z "$STONE" ]]; then
  echo "✋ ConstraintError: route.stone.absorb.batch: --stone needs a value" >&2
  echo "   └─ fix: rhx route.stone.absorb.batch --stone <stone> --rows @stdin" >&2
  exit 2
fi
[[ ${#SOURCES[@]} -gt 0 ]] || SOURCES=("")
for SOURCE in "${SOURCES[@]}"; do
  if [[ -z "$SOURCE" ]]; then
    echo "✋ ConstraintError: route.stone.absorb.batch: --rows needs a value, @stdin or a file path" >&2
    echo "   └─ fix: printf '<reviewer>\\tconceded\\t<about>\\tbetter\\n' | rhx route.stone.absorb.batch --stone $STONE --rows @stdin" >&2
    exit 2
  fi
  if [[ "$SOURCE" != "@stdin" && ! -f "$SOURCE" ]]; then
    echo "✋ ConstraintError: route.stone.absorb.batch: --rows file '$SOURCE' not found" >&2
    echo "   └─ fix: pass a path to a file of rows, or @stdin" >&2
    exit 2
  fi
done

# fail one row, with its tabs named so an empty field shows
failRow() {
  echo "✋ ConstraintError: route.stone.absorb.batch: row '${1//$'\t'/<tab>}' $2" >&2
  echo "   └─ fix: write each row as <reviewer><tab><conceded|disputed><tab><about><tab><last>" >&2
  exit 2
}

# each row is read whole (IFS empty), then split at each tab by parameter expansion: a tab IFS
# would merge adjacent separators, so an empty field would vanish and shift the rest
# (hazard.a-whitespace-ifs-collapses-empty-fields)
WHOS=(); ASES=(); ABOUTS=(); LASTS=()
# each source is read on its own, so a source whose last row lacks a newline cannot merge into the next
readRows() {
ROW=""
while IFS= read -r ROW || [[ -n "${ROW:-}" ]]; do
  [[ -z "${ROW:-}" ]] && continue
  REST="$ROW"
  WHO="${REST%%$'\t'*}"; [[ "$REST" == *$'\t'* ]] && REST="${REST#*$'\t'}" || REST=""
  AS="${REST%%$'\t'*}"; [[ "$REST" == *$'\t'* ]] && REST="${REST#*$'\t'}" || REST=""
  ABOUT="${REST%%$'\t'*}"; [[ "$REST" == *$'\t'* ]] && REST="${REST#*$'\t'}" || REST=""
  LAST="$REST"
  [[ "$LAST" == *$'\t'* ]] && failRow "$ROW" "holds more than four fields"
  [[ -n "$WHO" ]] || failRow "$ROW" "has an empty <reviewer>"
  [[ "$AS" == "conceded" || "$AS" == "disputed" ]] || failRow "$ROW" "has <as> '$AS'; use conceded or disputed"
  [[ -n "$ABOUT" ]] || failRow "$ROW" "has an empty <about>"
  [[ "$ABOUT" =~ ^(blocker|nitpick)\.[0-9]+$ ]] || failRow "$ROW" "has <about> '$ABOUT'; use blocker.N or nitpick.N"
  [[ -n "$LAST" ]] || failRow "$ROW" "has an empty <last>"
  if [[ "$AS" == "conceded" && "$LAST" != "better" && "$LAST" != "urgent" ]]; then
    failRow "$ROW" "concedes with severity '$LAST'; use better or urgent"
  fi
  WHOS+=("$WHO"); ASES+=("$AS"); ABOUTS+=("$ABOUT"); LASTS+=("$LAST")
  ROW=""
done
}
for SOURCE in "${SOURCES[@]}"; do
  if [[ "$SOURCE" == "@stdin" ]]; then readRows; else readRows < "$SOURCE"; fi
done

echo "🦉 one concern at a time"
echo ""
echo "🗿 route.stone.absorb.batch --stone $STONE$(printf ' --rows %s' "${SOURCES[@]}")"
for INDEX in "${!WHOS[@]}"; do
  echo "   ├─ ${WHOS[$INDEX]} ${ABOUTS[$INDEX]} → ${ASES[$INDEX]}"
  # the witness: every line route.stone.set prints, set beneath its row
  if [[ "${ASES[$INDEX]}" == "conceded" ]]; then
    rhx route.stone.set --stone "$STONE" --as conceded --with "${WHOS[$INDEX]}" --about "${ABOUTS[$INDEX]}" --severity "${LASTS[$INDEX]}" \
      | awk '{ print "   │  " $0 }'
  else
    rhx route.stone.set --stone "$STONE" --as disputed --with "${WHOS[$INDEX]}" --about "${ABOUTS[$INDEX]}" --why "${LASTS[$INDEX]}" \
      | awk '{ print "   │  " $0 }'
  fi
done
echo "   └─ ${#WHOS[@]} concerns absorbed"
