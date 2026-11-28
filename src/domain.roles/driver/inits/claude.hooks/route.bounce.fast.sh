#!/usr/bin/env bash
######################################################################
# .what = a fast front for `route.bounce --mode hook`: answers "allow" with builtins for every
#         call no protection can block, and hands every other call to the stock skill beside it
#
# .why  = route.bounce blocks a Write or Edit of an artifact that a guard's `protect:` list names,
#         until that stone passes. the stock hook boots node on each Write and Edit to read a
#         cache that is empty on a route with no `protect:` in any guard
#
# .how  = stock reads the cache <route>/.route/.bouncer.cache.json of every route bound to the
#         branch by flag, plus ./.route/.bouncer.cache.json (the cwd's), and blocks only a Write
#         or Edit whose path matches a protection glob of a stone not yet passed. so:
#         1. a payload that is not the {...} shape, or has a real \u escape that could hide a
#            name or a path => delegate. a tool that is not Write or Edit => exit 0
#         2. the caches of the clone's bound route (route.bind.read.sh: pin first), of every
#            branch flag (stock reads those whatever the pin says), and of the cwd: none has a
#            "glob" key => no protection stands => exit 0, silent
#         3. any protection, an odd branch, or a doubt in the read => delegate: every block and
#            its words are stock's
#
# .guarantee = a front only ever says "allowed" for a call stock allows. it never blocks by its own words.
#              with no stock skill beside it, the front fails closed: exit 2 and a malfunction header
######################################################################
HOOK_DIR="${BASH_SOURCE[0]%/*}"
[[ "$HOOK_DIR" == "${BASH_SOURCE[0]}" ]] && HOOK_DIR="."
source "$HOOK_DIR/claude.hooks.operations.sh"
source "$HOOK_DIR/route.bind.read.sh"

hook_begin route.bounce driver pretool "$@"
hook_read_stdin
hook_payload

[[ "$PAYLOAD" == '{'*'}' ]] || hook_delegate
hook_has_unicode_escape "$PAYLOAD" && hook_delegate

# stock reads the caches by a repo scan, and faults outside a repo: that call is stock's
route_bind_root
[[ -n "$BIND_ROOT" ]] || hook_delegate

# not a Write or an Edit => stock allows at once
if [[ "$PAYLOAD" == *'"tool_name":"'* ]]; then
  TOOL="${PAYLOAD#*'"tool_name":"'}"
  TOOL="${TOOL%%\"*}"
  [[ "$TOOL" == "Write" || "$TOOL" == "Edit" ]] || exit 0
fi

# an absolute file_path: stock canonicalizes it (realpath of the parent) and advises on stderr when
# the parent dir is absent; only a path whose parent exists is certain to run silent
if [[ "$PAYLOAD" == *'"file_path":"'* ]]; then
  FILE_PATH="${PAYLOAD#*'"file_path":"'}"
  FILE_PATH="${FILE_PATH%%\"*}"
  [[ "$FILE_PATH" != *'\'* ]] || hook_delegate
  if [[ "$FILE_PATH" == /* ]]; then
    FILE_DIR="${FILE_PATH%/*}"
    [[ -n "$FILE_DIR" ]] || FILE_DIR="/"
    [[ -d "$FILE_DIR" ]] || hook_delegate
  fi
fi

# the routes whose caches stock could read: the clone's own bind, every branch flag, the cwd
route_bind_read || hook_delegate
CACHES=("./.route/.bouncer.cache.json")
[[ -z "$BIND_ROUTE_DIR" ]] || CACHES+=("$BIND_ROUTE_DIR/.route/.bouncer.cache.json")
if [[ "$BIND_FLAG_SCANNED" != 1 ]]; then
  route_bind_branch_flat || hook_delegate
  route_bind_flags "$BIND_FLAT"
fi
for FLAG in "${BIND_FLAG_PATHS[@]}"; do
  CACHES+=("${FLAG%/*}/.bouncer.cache.json")
done

for CACHE in "${CACHES[@]}"; do
  [[ -e "$CACHE" ]] || continue
  [[ -f "$CACHE" && -r "$CACHE" ]] || hook_delegate
  BODY=""
  IFS= read -r -d '' BODY <"$CACHE" || true
  [[ "$BODY" != *'"glob"'* ]] || hook_delegate
done
exit 0
