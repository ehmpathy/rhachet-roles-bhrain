#!/usr/bin/env bash
######################################################################
# .what = turn one `rhx git.repo.get lines` read (piped in, declared by
#         --from @stdin) back into the file it shows, written to --into
#
# .why  = a cross-repo source may only be read through the paved verb,
#         which frames each line; a copy must strip that frame by
#         mechanism, never by a retype
#
# usage:
#   rhx git.repo.get lines --in <org/repo> --tree <tree> --paths '<file>' \
#     | rhx git.repo.get.copy --from @stdin --into <dest>
#
# guarantee:
#   - reads stdin only when --from @stdin declares it; refused without it
#   - refuses a read of 0 or 2+ files, or one whose line numbers skip
#   - writes the lines with one final newline; exit 2 on bad input
######################################################################
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec node "$SKILL_DIR/git.repo.get.copy.js" "$@"
