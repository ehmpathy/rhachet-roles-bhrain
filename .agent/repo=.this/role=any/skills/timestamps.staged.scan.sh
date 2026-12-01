#!/usr/bin/env bash
######################################################################
# .what = list EVERY staged file the husky timestamps hook would refuse,
#         each with its first clock-time line
#
# .why  = .husky/check.timestamps.sh halts on its first hit, so a commit
#         of many files learns one refusal per try. this reads the hook's
#         own pattern and scan, so the two can never disagree
#
# usage:
#   rhx timestamps.staged.scan
#
# guarantee:
#   - read-only: never writes, never stages
#   - the pattern is sourced from .husky/check.timestamps.sh, never copied
#   - exit 0 when no staged file holds a clock time; exit 2 when one does
######################################################################
set -euo pipefail

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skill|--repo|--role) shift 2 ;;
    --help|-h) awk 'NR > 1 { print } NR > 2 && /^#####/ { exit }' "${BASH_SOURCE[0]}"; exit 0 ;;
    *)
      echo "✋ ConstraintError: timestamps.staged.scan: unknown arg '$1'" >&2
      echo "   └─ fix: rhx timestamps.staged.scan --help" >&2
      exit 2
      ;;
  esac
done

HOOK="$(git rev-parse --show-toplevel)/.husky/check.timestamps.sh"
if [[ ! -f "$HOOK" ]]; then
  echo "✋ ConstraintError: timestamps.staged.scan: no hook at .husky/check.timestamps.sh" >&2
  echo "   └─ fix: run from a repo whose husky holds check.timestamps.sh" >&2
  exit 2
fi

# the hook's own pattern lines, read rather than copied, so a change there lands here too
eval "$(grep -E '^(CLOCK_COLON|CLOCK_DASH|ZONE|TIMESTAMP_PATTERN|DURATION_PATTERN)=' "$HOOK")"

HITS=()
while IFS= read -r FILE; do
  [[ -n "$FILE" ]] || continue
  case "$FILE" in *.ts | *.sh) continue ;; esac
  MATCH=$(git show ":$FILE" | sed -E "s/$DURATION_PATTERN//g" | grep -nIE "$TIMESTAMP_PATTERN" | head -n 1 || true)
  [[ -n "$MATCH" ]] && HITS+=("$FILE:${MATCH%%:*}")
done < <(git -c core.quotepath=off diff --cached --name-only --diff-filter=ACM)

echo "🦉 every clock, at once"
echo ""
echo "🔍 timestamps.staged.scan"
if [[ ${#HITS[@]} -eq 0 ]]; then
  echo "   └─ no staged file holds a clock time"
  exit 0
fi
echo "   ├─ files: ${#HITS[@]}"
echo "   └─ refused"
for INDEX in "${!HITS[@]}"; do
  if [[ $INDEX -eq $(( ${#HITS[@]} - 1 )) ]]; then echo "      └─ ${HITS[$INDEX]}"; else echo "      ├─ ${HITS[$INDEX]}"; fi
done
exit 2
