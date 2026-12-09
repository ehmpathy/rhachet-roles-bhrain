#!/usr/bin/env bash
######################################################################
# .what = persist a goal on the goal tree; same store and verb as
#         goal.memory.set, plus the links --under, --blends, --blocked-by
#
# usage:
#   rhx goal.tree.set --slug child --under parent --blocked-by prior-goal
#
# help: rhx goal.tree.set --help
######################################################################
set -euo pipefail

# --help prints a treestruct usage and exits 0
for arg in "$@"; do
  if [[ "$arg" == "--help" || "$arg" == "-h" ]]; then
    cat <<'EOF'
🦉 to forget an ask is to break a promise. remember.

💎 goal.tree.set
   ├─ what: persist a goal on the goal tree; same store and verb as goal.memory.set
   │
   ├─ usage
   │  └─ rhx goal.tree.set --slug <slug> [link flags] [goal flags]
   │
   ├─ options
   │  ├─ --slug: the goal to set (required)
   │  ├─ --under: the parent goal slug
   │  ├─ --blends: slugs of goals this goal blends with
   │  ├─ --blocked-by: slugs of goals that block this goal
   │  └─ every flag of goal.memory.set: --why.ask, --what.outcome, --how.task, --status.choice, and the rest
   │
   └─ examples
      ├─ rhx goal.tree.set --slug child --under parent
      └─ rhx goal.tree.set --slug child --blocked-by prior-goal
EOF
    exit 0
  fi
done

exec node -e "import('rhachet-roles-bhrain/cli/goal').then(m => m.goalMemorySet())" -- "$@"
