#!/usr/bin/env bash
######################################################################
# .what = report where a pattern occurs across transcripts, per turn
#
# .why  = a law rests on evidence: how often a clone says or meets a
#         pattern, in which trees, and whether it moved on after. the
#         patterns live in a yaml template a role ships, never here
#
# usage:
#   rhx reflect.on.patterns --patterns <file.yml>                    # this session
#   rhx reflect.on.patterns --patterns <file.yml> --in <org>/<repo>  # one repo, all trees
#   rhx reflect.on.patterns --patterns <file.yml> --in <org>/<repo> --tree 'direct*'
#   rhx reflect.on.patterns --pattern 'git stash' --from @all        # one inline pattern
#   rhx reflect.on.patterns --help                                   # every flag
#
# guarantee:
#   - read-only; writes no file
#   - printed text is redacted: home paths, the git name, emails, secrets
#   - exit 0 = report, exit 2 = constraint, exit 1 = malfunction
######################################################################

set -euo pipefail

exec node -e "import('rhachet-roles-bhrain/cli/reflect.on.patterns').then(m => m.reflectOnPatterns())" -- "$@"
