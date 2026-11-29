#!/usr/bin/env bash
######################################################################
# .what = split eval cases held as data in code into one reviewable
#         file pair per case:
#           case=<id>.input.given.<ext>        what the case feeds in
#           case=<id>.input.context.json       every other key it held
#           case=<id>.output.expected.json     what the case must yield
#
# .why  = a reviewer reads a markdown reply or a json label set in a pr
#         diff at a glance; the same case packed in a json array with
#         escaped newlines, or in ts helper calls, is unreadable
#
# usage:
#   rhx fixture.pairs.split \
#     --given <cases.json> --id id --field reply --ext md \
#     --expected <labels.ts|json> --export INSTINCT_REPLY_LABELS \
#     --into <dir>                      # plan (default)
#   ... --mode apply                    # write the pairs
#
# input:
#   --given    a json array of cases (required)
#   --id       the key of each case's id (required)
#   --field    the key whose value is the given half (required)
#   --ext      the given file's extension: md | json | jsonl (default md)
#   --expected a .json or .ts module that maps id → expected (required)
#   --export   the export name in a .ts module (required for .ts)
#   --into     the dir to write the pairs into (required)
#
# guarantee:
#   - plan by default; apply writes, and overwrites a pair of the same id
#   - a case with no expected entry, or an expected entry with no case,
#     fails loud by id: no half is ever written alone
#   - a .ts module is loaded through the repo's own typescript, so it
#     must import naught but types
#   - exit 2 on bad input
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
exec node "$SKILL_DIR/fixture.pairs.split.js" "$@"
