#!/usr/bin/env bash
######################################################################
# .what = shell entrypoint for route.drive skill
#
# .why = provides GPS-like guidance for clones, shows current stone
#        content and the command to mark it as passed
#
# usage:
#   ./route.drive.sh                           # echo current stone
#   ./route.drive.sh --when hook.onBoot        # show stone, exit 0 (session start)
#   ./route.drive.sh --when hook.onStop        # show stone, exit 2 if unpassed
#   ./route.drive.sh --route .behavior/my-feature
#
# options:
#   --route   path to route directory (uses bound route if absent)
#   --when    hook context: hook.onBoot or hook.onStop
######################################################################
set -euo pipefail

# .note = loads the isolated `cli/route.drive` subpath, not the `cli/route` barrel: ~114 modules,
#         not ~1,350 (rule.require.isolated-cli-subpath-exports)
exec node -e "import('rhachet-roles-bhrain/cli/route.drive').then(m => m.routeDrive())" -- "$@"
