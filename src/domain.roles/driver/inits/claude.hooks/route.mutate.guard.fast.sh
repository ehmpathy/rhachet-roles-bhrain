#!/usr/bin/env bash
######################################################################
# .what = a fast front for route.mutate.guard.sh: answers "allow" with builtins, hands every
#         doubt to the stock skill beside it
#
# .why  = the stock guard forks cat, jq, git, sed, find, and grep on each Read, Write, Edit,
#         and Bash call, to learn that the call names no protected path. it blocks only when
#         a route is bound and the call names a path that ends .stone or .guard, or has
#         <route>/.route/. each of those has one literal marker (.stone, .guard, .route)
#         in tool_input
#
# .how  = 1. empty payload => exit 0 (as stock). a payload that is not the {...} shape, or has
#            a real \u escape that could spell a marker => delegate
#         2. no marker after tool_input => no path to protect, bound or not => exit 0
#         3. a marker => read the bound route (route.bind.read.sh, the read stock uses): no
#            bind => exit 0 (stock allows an unbound branch); a bind, a multi-bind, or any
#            doubt in the read => delegate. the block, its words, and the event log are stock's
#
# .guarantee = a front only ever says "allowed" for a call stock allows. it never blocks by its own words.
#              with no stock skill beside it, the front fails closed: exit 2 and a malfunction header
######################################################################
HOOK_DIR="${BASH_SOURCE[0]%/*}"
[[ "$HOOK_DIR" == "${BASH_SOURCE[0]}" ]] && HOOK_DIR="."
source "$HOOK_DIR/claude.hooks.operations.sh"
source "$HOOK_DIR/route.bind.read.sh"

hook_begin route.mutate.guard driver pretool "$@"
hook_read_stdin
hook_payload

[[ -n "$PAYLOAD" ]] || exit 0
[[ "$PAYLOAD" == '{'*'}' ]] || hook_delegate
hook_has_unicode_escape "$PAYLOAD" && hook_delegate

# the text from tool_input on: the command or the file_path stock reads sits in it
TOOL_INPUT="${PAYLOAD#*tool_input}"
[[ "$TOOL_INPUT" != "$PAYLOAD" ]] || exit 0
[[ "$TOOL_INPUT" == *.stone* || "$TOOL_INPUT" == *.guard* || "$TOOL_INPUT" == *.route* ]] || exit 0

# a marker: is a route bound? the read is stock's own, pin first
route_bind_read || hook_delegate
[[ "$BIND_MULTI" == 0 ]] || hook_delegate
[[ -n "$BIND_ROUTE" ]] || exit 0
hook_delegate
