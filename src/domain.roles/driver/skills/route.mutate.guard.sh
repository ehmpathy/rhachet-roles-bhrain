#!/usr/bin/env bash
######################################################################
# .what = pretooluse hook to protect route stones, guards, and metadata
#
# .why = prevents drivers from:
#        - peeking ahead at future stones (defeats bounded focus)
#        - reading guard files (enables gaming review criteria)
#        - mutating passage.jsonl directly (bypasses proper flow)
#
# usage:
#   configured as PreToolUse hook via getDriverRole.ts
#   reads tool input from stdin JSON
#
# exit codes:
#   0 = allowed (not protected, or has privilege)
#   2 = blocked (protected path, no privilege)
#
# protected patterns:
#   - *.stone (instructions)
#   - *.guard (review criteria)
#   - .route/** (metadata, passage)
#
# privilege:
#   human can grant via: rhx route.mutate grant allow
#   creates flag at: $route/.route/.privilege.mutate.flag
######################################################################
set -euo pipefail

# source output functions
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/route.mutate.guard.output.sh"

# source the one bash bind read (shared with the fronts): the pin first, then the branch flag
source "$SCRIPT_DIR/../inits/claude.hooks/route.bind.read.sh"

######################################################################
# parse stdin
######################################################################

# read JSON from stdin
STDIN_INPUT=$(cat)

# failfast: if no input, allow (edge case)
if [[ -z "$STDIN_INPUT" ]]; then
  exit 0
fi

# extract tool name
TOOL_NAME=$(echo "$STDIN_INPUT" | jq -r '.tool_name // empty' 2>/dev/null || echo "")

# skip if not relevant tool
if [[ "$TOOL_NAME" != "Read" && "$TOOL_NAME" != "Write" && "$TOOL_NAME" != "Edit" && "$TOOL_NAME" != "Bash" ]]; then
  exit 0
fi

# extract file path (for Read/Write/Edit)
FILE_PATH=$(echo "$STDIN_INPUT" | jq -r '.tool_input.file_path // empty' 2>/dev/null || echo "")

# extract command (for Bash)
COMMAND=$(echo "$STDIN_INPUT" | jq -r '.tool_input.command // empty' 2>/dev/null || echo "")

######################################################################
# find bound route for current branch
######################################################################

# get current branch
BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")
if [[ -z "$BRANCH" ]]; then
  exit 0
fi

# sanitize branch name (same as sanitizeBranchName.ts), as the one bash bind read does it
route_bind_flat_of "$BRANCH" || true

# read the bound route: this clone's pin first (keyed, then seat), then the branch flag
# .why = the typescript bind reads pin first, so a pinned clone's passed stones stay guarded. the
#        fronts source the same read, so front and stock cannot judge two different routes
BIND_CODE=0
route_bind_read || BIND_CODE=$?

# a pin that cannot be read, or a key that is no driver key, fails closed: stock never guesses
if [[ $BIND_CODE -ne 0 && "$BIND_FAULT" == "branch" ]]; then
  exit 0
fi
if [[ $BIND_CODE -ne 0 ]]; then
  {
    echo ""
    echo "💥 MalfunctionError: route.mutate.guard could not read the route this clone is bound to"
    if [[ "$BIND_FAULT" == "key" ]]; then
      echo "   ├─ cause = ROUTE_BIND_KEY=${ROUTE_BIND_KEY:-} is not a driver key"
      echo "   ├─ the call stays blocked"
      echo "   └─ fix: set ROUTE_BIND_KEY to 1 to 64 of [A-Za-z0-9_-], or unset it"
    fi
    if [[ "$BIND_FAULT" == "pin" ]]; then
      echo "   ├─ cause = the pin file of seat ${BIND_SEAT:-} cannot be read, or names a route it should not"
      echo "   ├─ the call stays blocked"
      echo "   └─ fix: repair or remove the pin under ${BIND_ROOT:-.}/.route/.seats/"
    fi
    echo ""
  } >&2
  exit 2
fi

# if no bound route for this branch, allow all
if [[ -z "$BIND_ROUTE" ]]; then
  exit 0
fi

# the bound route: ROUTE_DIR as the drivers name it, ROUTE_FS_DIR as a path that works from the cwd
ROUTE_DIR="$BIND_ROUTE"
ROUTE_FS_DIR="$BIND_ROUTE_DIR"

######################################################################
# check privilege
######################################################################

PRIVILEGE_FLAG="$ROUTE_FS_DIR/.route/.privilege.mutate.flag"
if [[ -f "$PRIVILEGE_FLAG" ]]; then
  # privilege granted, allow all operations on this route
  exit 0
fi

######################################################################
# evaluate protection
######################################################################

TARGET_PATH=""
MATCH_REASON=""

if [[ "$TOOL_NAME" == "Bash" && -n "$COMMAND" ]]; then
  # check if command accesses protected path patterns
  # read commands: cat, head, tail, less, more, bat
  # write commands: echo >, printf >, tee, sed -i

  # check for read commands on protected patterns within route
  if echo "$COMMAND" | grep -qE "(cat|head|tail|less|more|bat)\s"; then
    # check for .stone files
    if echo "$COMMAND" | grep -qE "\.stone(\s|$|\"|\')"; then
      if echo "$COMMAND" | grep -q "$ROUTE_DIR"; then
        TARGET_PATH=$(echo "$COMMAND" | grep -oE "[^ \"']+\.stone" | head -n1)
        MATCH_REASON="*.stone"
      fi
    fi

    # check for .guard files
    if [[ -z "$MATCH_REASON" ]] && echo "$COMMAND" | grep -qE "\.guard(\s|$|\"|\')"; then
      if echo "$COMMAND" | grep -q "$ROUTE_DIR"; then
        TARGET_PATH=$(echo "$COMMAND" | grep -oE "[^ \"']+\.guard" | head -n1)
        MATCH_REASON="*.guard"
      fi
    fi

    # check for .route/ metadata subdir paths (not routes located at .route/)
    if [[ -z "$MATCH_REASON" ]] && echo "$COMMAND" | grep -qE "${ROUTE_DIR}/\.route/"; then
      TARGET_PATH=$(echo "$COMMAND" | grep -oE "[^ \"']*${ROUTE_DIR}/\.route/[^ \"']*" | head -n1)
      MATCH_REASON=".route/**"
    fi
  fi

  # check for write commands on metadata subdir (not routes located at .route/)
  if [[ -z "$MATCH_REASON" ]] && echo "$COMMAND" | grep -qE "(echo.*>|printf.*>|tee|sed\s+-i)"; then
    if echo "$COMMAND" | grep -qE "${ROUTE_DIR}/\.route/"; then
      TARGET_PATH=$(echo "$COMMAND" | grep -oE "[^ \"']*${ROUTE_DIR}/\.route/[^ \"']*" | head -n1)
      MATCH_REASON=".route/**"
    fi
  fi

else
  # file-based tools (Read/Write/Edit)
  if [[ -n "$FILE_PATH" ]]; then
    # check if file is within bound route
    if echo "$FILE_PATH" | grep -q "$ROUTE_DIR"; then
      # check protected patterns
      if echo "$FILE_PATH" | grep -qE "\.stone$"; then
        TARGET_PATH="$FILE_PATH"
        MATCH_REASON="*.stone"
      elif echo "$FILE_PATH" | grep -qE "\.guard$"; then
        TARGET_PATH="$FILE_PATH"
        MATCH_REASON="*.guard"
      elif echo "$FILE_PATH" | grep -qE "^${ROUTE_DIR}/\.route/"; then
        # match metadata subdir only (not routes located at .route/)
        TARGET_PATH="$FILE_PATH"
        MATCH_REASON=".route/**"
      fi
    fi
  fi
fi

######################################################################
# allow if not protected
######################################################################

if [[ -z "$MATCH_REASON" ]]; then
  exit 0
fi

######################################################################
# block: log event and print message
######################################################################

# log to guardrail events (no timestamp, deterministic for git)
EVENTS_FILE="$ROUTE_FS_DIR/.route/.guardrail.events.jsonl"

# ensure .route dir exists (it should, since we found the bind)
if [[ -d "$ROUTE_FS_DIR/.route" ]]; then
  if [[ "$TOOL_NAME" == "Bash" ]]; then
    echo "{\"tool\":\"Bash\",\"command\":\"$(echo "$COMMAND" | head -c 100 | sed 's/"/\\"/g')\",\"verdict\":\"blocked\",\"reason\":\"$MATCH_REASON\"}" >> "$EVENTS_FILE"
  else
    echo "{\"tool\":\"$TOOL_NAME\",\"path\":\"$TARGET_PATH\",\"verdict\":\"blocked\",\"reason\":\"$MATCH_REASON\"}" >> "$EVENTS_FILE"
  fi
fi

# print block message to stderr (claude shows this to the agent)
{
  echo ""
  print_block_message "$ROUTE_DIR" "$TARGET_PATH"
  echo ""
} >&2

exit 2
