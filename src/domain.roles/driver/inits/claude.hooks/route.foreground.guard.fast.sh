#!/usr/bin/env bash
######################################################################
# .what = a fast front for route.foreground.guard.sh: answers "allow" with builtins, hands
#         every doubt to the stock skill beside it
#
# .why  = the stock guard forks cat, echo, and jq on every Bash call, to learn that the call
#         is not a backgrounded route.stone.set. it blocks only when the command names
#         route.stone.set (all three invocation forms spell it) and run_in_background is true
#
# .how  = 1. no jq on the path => delegate (stock refuses then, loudly)
#         2. empty payload => exit 0 (as stock). a payload that is not the {...} shape, or has
#            a real \u escape that could spell the name => delegate
#         3. no route.stone.set in the payload => exit 0, silent
#         4. else delegate: the block, its words, and every malfunction are stock's
#
# .known deviation = a payload with the braced {...} shape that is not valid json reads as allowed here;
#         stock exits 1 on it (a hook fault that blocks no call). the harness never sends one. a payload
#         that lacks the braced shape is delegated, so stock answers it as it does alone
#
# .guarantee = a front only ever says "allowed" for a call stock allows. it never blocks by its own words.
#              with no stock skill beside it, the front fails closed: exit 2 and a malfunction header
######################################################################
HOOK_DIR="${BASH_SOURCE[0]%/*}"
[[ "$HOOK_DIR" == "${BASH_SOURCE[0]}" ]] && HOOK_DIR="."
source "$HOOK_DIR/claude.hooks.operations.sh"

hook_begin route.foreground.guard driver pretool "$@"
hook_read_stdin
hook_payload

command -v jq &>/dev/null || hook_delegate
[[ -n "$PAYLOAD" ]] || exit 0
[[ "$PAYLOAD" == '{'*'}' ]] || hook_delegate
hook_has_unicode_escape "$PAYLOAD" && hook_delegate

[[ "$PAYLOAD" == *route.stone.set* ]] || exit 0
hook_delegate
