#!/usr/bin/env bash
######################################################################
# .what = list every concern of one stone's review round, by lane and
#         lane-wide ordinal, so each can be absorbed by --about
#
# .why  = a partitioned lane's merged report numbers concerns per
#         partition (blocker.1 repeats), while --about takes the
#         lane-wide ordinal. this list is that map, read from the reports
#
# usage:
#   rhx review.concerns.list --route <route> --stone 5.3.verification --iter i001
#
# guarantee:
#   - read-only; one row per concern: lane | ordinal | partition | title
#   - exit 2 on bad input, or when no report matches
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
exec node "$SKILL_DIR/review.concerns.list.js" "$@"
