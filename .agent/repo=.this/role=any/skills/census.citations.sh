#!/usr/bin/env bash
######################################################################
# .what = list each brief name a role's briefs cite in backticks that
#         matches no brief or skill file under src/domain.roles/ or
#         .agent/
#
# .why  = a phantom citation is a claim with no read behind it
#         (skeptic rule.always.trust-but-verify); a reader who follows
#         it finds naught, and no test reads prose for it
#
# usage:
#   rhx census.citations --of skeptic
#   rhx census.citations --of learner
#
# note: the flag is --of, never --role; rhx claims --role for itself
#
# guarantee:
#   - read-only; prints the count, then one row per unresolved name
#   - a stem that a cluster root or a peer file opens on counts as found
#   - exit 0 when every name resolves, 2 when one does not or on bad input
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
exec node "$SKILL_DIR/census.citations.js" "$@"
