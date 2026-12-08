#!/usr/bin/env bash
######################################################################
# .what = read the goal tree; same store and verb as goal.memory.get
#
# usage:
#   rhx goal.tree.get --status inflight
#   rhx goal.tree.get --slug child
#
# help: rhx goal.tree.get --help
######################################################################
set -euo pipefail

# --help prints a treestruct usage and exits 0
for arg in "$@"; do
  if [[ "$arg" == "--help" || "$arg" == "-h" ]]; then
    cat <<'EOF'
🦉 to forget an ask is to break a promise. remember.

💎 goal.tree.get
   ├─ what: read the goal tree; same store and verb as goal.memory.get
   │
   ├─ usage
   │  └─ rhx goal.tree.get [--slug <slug>] [--status <choice>]
   │
   ├─ options
   │  ├─ --slug: read one goal with its links in full
   │  ├─ --status: read the goals of one status
   │  └─ --scope: repo or route; the default reads the bound scope
   │
   └─ examples
      ├─ rhx goal.tree.get --status inflight
      └─ rhx goal.tree.get --slug child
EOF
    exit 0
  fi
done

exec node -e "import('rhachet-roles-bhrain/cli/goal').then(m => m.goalMemoryGet())" -- "$@"
