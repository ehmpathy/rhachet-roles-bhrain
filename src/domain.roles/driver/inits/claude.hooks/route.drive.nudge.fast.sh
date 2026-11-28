#!/usr/bin/env bash
######################################################################
# .what = a fast front for `route.drive --when hook.onBoot|hook.onStop`: pure bash, no node, for
#         the routes that need no brain, no review round, and no daemon work. every other route
#         goes to the stock skill beside it, with the same args
#
# .why  = the stock hook boots node on each session start and each turn end, to print a nudge
#         that is plain text on the common route. the nudge is the point of the hook, so it is
#         kept, byte for byte, and the node boot is dropped
#
# .how  = 1. args must be exactly `--when hook.onBoot` or `--when hook.onStop`; else delegate
#         2. a review subprocess (RHACHET_REVIEW_SUBPROCESS=1) stays silent, exit 0 (as stock)
#         3. read the bound route as stock does (route.bind.read.sh, the one bash read: the seat
#            pin first, else the one branch flag). ROUTE_BIND_KEY is read, as stock reads it: a
#            keyed driver reads its own pin or none. no route bound => exit 0, silent (an unbound
#            branch says naught at hook time)
#         4. read passage.jsonl and the stone files; the next stone is the first (code-unit order)
#            stone with no `passed` as the last non-sticky entry (approved, overruled, poured are
#            sticky in stock and never clear a stone)
#         5. no next stone => route complete => exit 0, silent
#            a next stone => boot: print the nudge, exit 0; stop: bump the stop-block count, print
#            the nudge on stdout and on stderr, exit 2
#         6. the front serves only a PROVEN route: every passage entry parses plain; every stone's
#            last entry is passed, arrived, approved, promised, absorbed, a `blocked` of review.self
#            (a push: stock renders the plain nudge), or a driver wall (`blocked`, no blocker); the
#            next stone's last entry is none, arrived, promised, absorbed or blocked review.self; no
#            guard protects a path; the next stone has no peer review given and no peer meter (so
#            stock reads no round); no inflight watermark; the reminder daemon (an enrolled seat) is
#            converged (proof below). any other route delegates: malfunction, exhausted, approval,
#            a volatile blocker, a review round, a multi-bind, a torn line, a count past the cutoff,
#            a taken lock, an odd tally file, an unreadable pin
#         7. a driver wall (the first stone, in passage order, whose last entry is `blocked` with no
#            blocker) => the stock halt: the header, "halted, stone marked blocked", the reason line
#            (the articulation path when blocker/<stone>.md is on disk). stdout only, exit 0, as stock
#
# .brain = a brain-declared route (stock isRouteBrainDeclared, applyStoneBrainOnEntry): a stone guard
#          may name `brain: <slug>`. the front reads only the inline literal form (`brain: <slug>`
#          at indent 0, the stock literal charset, no quote, no remark); the exploded form, a `model:`,
#          a `choice:`/`effort:` key, an indented brain line, two brain lines, or a brain on a guard no
#          stone owns delegates. the brain outcome, as stock on the stop:
#            - a stone that declares a brain, whose switch landed (tally brain.stone = the stone) =>
#              the record's slug and effort (stock asOwnSwitch); not landed => a dispatch is owed =>
#              delegate. on boot stock dispatches always => delegate
#            - a brainless stone on a route that declares a brain => the record's slug and effort, if
#              the record has one; else none
#          the slug and effort render on the `where do we go?` lines (stock formatRouteDriveWhere), and
#          the stop-block count write carries the brain record through (stock setDriveBlockerState)
#
# .reminder = stock syncs the reminder daemon of an enrolled seat (RHACHET_CLONE_SERIAL) on each call.
#             the sync is a no-op when converged: an active drive (open stone, last entry live) with a
#             live daemon and no crash-breaker file, or an inactive drive with no live daemon. the front
#             serves only that no-op case; else it delegates, and stock spawns or reaps
#
# .bouncer cache = stock rewrites <route>/.route/.bouncer.cache.json each call. with no `protect:` in
#                  any guard it is `{ "protections": [] }`, so the front writes that when the file differs
#
# .known deviations = (a) a hook run on an unbound branch is silent here and in stock; a hand run
#                     of stock says "dunno, route not bound"; (b) the cache refresh of OTHER routes bound
#                     to the same branch is skipped (a pinned seat); (c) a route tree reached by symlink
#                     is not followed, here or in stock
#
# .guarantee = a front never blocks in its own words: it prints stock's nudge or it delegates. with no
#              stock skill beside it, and a call to delegate, the front exits 1 with a malfunction header
######################################################################
HOOK_DIR="${BASH_SOURCE[0]%/*}"
[[ "$HOOK_DIR" == "${BASH_SOURCE[0]}" ]] && HOOK_DIR="."
source "$HOOK_DIR/claude.hooks.operations.sh"
source "$HOOK_DIR/route.bind.read.sh"

hook_begin route.drive driver lifecycle "$@"
delegate() { hook_delegate; }

# the whole text of a file, into SLURP, up to its first NUL (as `read -d ''`)
# .why = `read -d ''` reads one byte per syscall (any delimiter but newline is unbuffered in bash), so a
#        guard of 1.5 KB cost 1,500 reads; mapfile reads a regular file buffered, whatever its delimiter
SLURP=""
slurp() {
  local -a parts=()
  mapfile -d '' parts <"$1" || return 1
  SLURP="${parts[0]-}"
}

# --- 1. args
[[ $# -eq 2 && "$1" == "--when" && ("$2" == "hook.onBoot" || "$2" == "hook.onStop") ]] || delegate
WHEN="$2"

# --- 2. a review subprocess
[[ "${RHACHET_REVIEW_SUBPROCESS-}" == "1" ]] && exit 0

# --- 3. the bound route
route_bind_read || delegate
[[ "$BIND_MULTI" == 0 ]] || delegate
[[ -n "$BIND_ROUTE" ]] || exit 0 # no route bound: silent at hook time
[[ "$BIND_ROOT" == "$PWD" ]] || delegate

# a plain relative path: no abs, no .., no //, no ./ lead, no trail slash
is_plain_rel() {
  local p="$1"
  [[ -n "$p" && "$p" != *[!A-Za-z0-9._/@=+~-]* ]] || return 1
  [[ "$p" == /* || "$p" == *..* || "$p" == *//* || "$p" == ./* || "$p" == */ || "$p" == */. ]] && return 1
  return 0
}

ROUTE="$BIND_ROUTE"
if [[ "$ROUTE" != "." ]]; then is_plain_rel "$ROUTE" || delegate; fi
[[ -d "$ROUTE" ]] || delegate
R="$ROUTE"
RR="$R/.route"

# --- 4. passage and stones
declare -A LAST_RAW=() # stone => its last entry: "<status>", or "<status> <blocker>"
TAIL_STATUS=""
if [[ -f "$RR/passage.jsonl" ]]; then
  PASSAGE_LINES=()
  mapfile -t PASSAGE_LINES <"$RR/passage.jsonl" || delegate
  # the one shape stock writes: `{"stone":"<s>","status":"<x>"` first, then any other keys, then `}`
  # .note = one word split per line (IFS = the double quote, globs off): F[3] is the stone, F[7] the status,
  #         and no scan of the line but its last char. a hook step on this box costs ~10 us and a scan of a
  #         line more, and a live passage has a hundred lines, so each line pays four steps
  # .note = the blocker is read on a `blocked` entry alone: stock reads it on no other status
  # .known deviation = a hand-edited line with a second "stone" or "status" key (JSON.parse keeps the
  #         last, this split the first); stock's JSON.stringify never writes one
  set -f
  IFS='"'
  for LINE in "${PASSAGE_LINES[@]}"; do
    [[ -n "$LINE" ]] || continue
    F=($LINE)
    [[ "${F[0]}${F[1]}${F[2]}|${F[4]}${F[5]}${F[6]}" == '{stone:|,status:' && ("${F[8]}" == ',' || "${F[8]}" == '}') && "${LINE: -1}" == '}' && -n "${F[3]}" && "${F[3]}" != *'\'* && -n "${F[7]}" && "${F[7]}" != *[!a-z]* ]] || delegate
    if [[ "${F[7]}" == blocked && "$LINE" == *'"blocker":'* ]]; then
      # the blocker kind (a null or an odd blocker delegates)
      C="${LINE#*'"blocker":"'}"
      P_BLOCKER="${C%%\"*}"
      [[ "$C" != "$LINE" && "$C" != *'"blocker":'* && "$P_BLOCKER" == [a-z]* && "$P_BLOCKER" != *[!a-z.]* ]] || delegate
      LAST_RAW["${F[3]}"]="blocked $P_BLOCKER"
    else
      LAST_RAW["${F[3]}"]="${F[7]}"
    fi
  done
  TAIL_STATUS="${F[7]-}"
  IFS=$' \t\n'
  set +f
fi
# every stone's last entry must be one stock renders with no live read: a push, or a driver wall
# .note = a sticky last entry (approved, overruled, poured) delegates, so a stone's last entry is also its
#         last non-sticky one: `passed` there means the stone is passed, as stock getAllStoneDriveArtifacts
# .note = a wall is a stone whose last entry is `blocked` with no blocker. two walls delegate: stock halts on
#         the first in passage order, which the front does not track
WALL=""
for S in "${!LAST_RAW[@]}"; do
  case "${LAST_RAW[$S]}" in
    passed | arrived | promised | absorbed | "blocked review.self") ;;
    blocked) [[ -z "$WALL" ]] || delegate; WALL="$S" ;;
    *) delegate ;;
  esac
done

# the stones: *.stone, *.src.stone, *.src (names, as getAllStones)
shopt -s nullglob
declare -A SEEN=()
NEXT=""
NEXT_PATH=""
for F in "$R"/*.stone "$R"/*.src; do
  [[ -f "$F" ]] || continue
  NAME="${F##*/}"
  case "$NAME" in
    *.src.stone) NAME="${NAME%.src.stone}" ;;
    *.stone) NAME="${NAME%.stone}" ;;
    *) NAME="${NAME%.src}" ;;
  esac
  [[ -z "${SEEN[$NAME]+x}" ]] || delegate # two files, one name
  SEEN["$NAME"]=1
  [[ "$NAME" != *'"'* && "$NAME" != *'\'* ]] || delegate
  [[ "${LAST_RAW[$NAME]-}" == "passed" ]] && continue
  if [[ -z "$NEXT" || "$NAME" < "$NEXT" ]]; then
    NEXT="$NAME"
    NEXT_PATH="$F"
  fi
done

# --- 6. the guards: no protect; a brain only in the inline literal form
# .note = stock parseStoneGuard reads `brain: <value>` at indent 0 (matched lowercase, `\s*` before the colon),
#         cuts a ` #` remark, strips one pair of quotes, and keeps the value only if it is made of
#         [A-Za-z0-9._/:#[\]-]. the front proves the one plain form and delegates on all else
# .note = no regex and no walk of lines (glibc regexec over a whole guard, and a bash step per line, each
#         cost more than the rest of the hook). the scan is a few whole-text globs per guard:
#         1. a guard whose text has none of the five key words declares no brain and protects none
#         2. else the first `\nbrain:` line (indent 0, lowercase, no blank before the colon) is cut out and
#            its value judged against the literal charset
#         3. the rest, lowercased, must have no line that opens with brain or model (the two keys stock
#            reads at indent 0, `\s*` before the colon), and no `<word>:` or `<word> :` of the five
#            anywhere (protect is read at any indent; choice and effort sit inside an exploded brain).
#            any such text delegates: protect, model, the exploded form, a second brain, a cased brain
declare -A GUARD_BRAIN=() # guard file => its brain choice ("" = declares none)
for G in "$R"/*.guard; do
  slurp "$G" || delegate
  GUARD_BRAIN["$G"]=""
  GN=$'\n'"$SLURP"
  GL="${GN,,}"
  # which of the five words the guard has at all: a word it lacks owes no scan below
  # .note = each glob is a scan of the whole guard (~1.5 KB, ~40 us on this box), so the scans are few
  K_BRAIN=0
  K_OTHER=0
  [[ "$GL" == *brain* ]] && K_BRAIN=1
  [[ "$GL" == *model* || "$GL" == *protect* || "$GL" == *choice* || "$GL" == *effort* ]] && K_OTHER=1
  [[ $K_BRAIN$K_OTHER == 00 ]] && continue
  if [[ $K_BRAIN == 1 && "$GN" == *$'\n'brain:* ]]; then
    G_BEFORE="${GN%%$'\n'brain:*}"
    G_AFTER="${GN:${#G_BEFORE}+7}"
    VAL="${G_AFTER%%$'\n'*}"
    G_REST="$G_BEFORE${G_AFTER:${#VAL}}"
    VAL="${VAL#"${VAL%%[![:space:]]*}"}"
    VAL="${VAL%"${VAL##*[![:space:]]}"}"
    # the stock literal charset [A-Za-z0-9._/:#[\]-], less `#` (a remark cut is not proven here)
    [[ -n "$VAL" && "$VAL" != *[!]A-Za-z0-9._/:[-]* ]] || delegate # empty (the exploded form), quoted, a remark
    GUARD_BRAIN["$G"]="$VAL"
    GL="${G_REST,,}"
  fi
  if [[ $K_BRAIN == 1 ]]; then
    [[ "$GL" == *$'\n'brain* || "$GL" == *brain:* || "$GL" == *'brain :'* ]] && delegate
  fi
  if [[ $K_OTHER == 1 ]]; then
    [[ "$GL" == *$'\n'model* || "$GL" == *model:* || "$GL" == *'model :'* || "$GL" == *protect:* || "$GL" == *'protect :'* || "$GL" == *choice:* || "$GL" == *'choice :'* || "$GL" == *effort:* || "$GL" == *'effort :'* ]] && delegate
  fi
done

# the guard of a stone, as stock findGuardPath: <name>.guard, else <name>.src.guard, else <name>.stone.guard
declare -A STONE_GUARD=()
declare -A GUARD_OWNED=()
ROUTE_DECLARES_BRAIN=0
for NAME in "${!SEEN[@]}"; do
  for GV in "$R/$NAME.guard" "$R/$NAME.src.guard" "$R/$NAME.stone.guard"; do
    if [[ -e "$GV" ]]; then
      STONE_GUARD["$NAME"]="$GV"
      GUARD_OWNED["$GV"]=1
      [[ -n "${GUARD_BRAIN[$GV]-}" ]] && ROUTE_DECLARES_BRAIN=1
      break
    fi
  done
done
# a brain on a guard no stone owns: stock never reads it, yet the proof of that is not worth its cost
for G in "${!GUARD_BRAIN[@]}"; do
  [[ -z "${GUARD_BRAIN[$G]}" || -n "${GUARD_OWNED[$G]-}" ]] || delegate
done

# the drive tally, as stock asDriveBlockerState, in the one form stock writes (JSON.stringify, 2 spaces)
# .note = read when the stop counts, or when a brain-declared route owes an inheritance read
TALLY="$RR/.drive.blockers.latest.json"
T_COUNT=0
T_BRAIN_RAW="null" # the brain record as written, carried through verbatim on the count write
T_BRAIN_STONE=""
T_SLUG="" # "" = null (an empty string delegates)
T_EFFORT=""
T_HAS_BRAIN=0
TALLY_SEEN="" # the tally text the first read saw ("<absent>" = no file)
TALLY_RE=$'^\\{\n  "count": (0|[1-9][0-9]*),\n  "stone": (null|"[^"\\\\]*"),\n  "brain": (null|\\{\n    "slug": (null|"[^"\\\\]+"),\n    "effort": (null|"[^"\\\\]+"),\n    "stone": "([^"\\\\]*)"\n  \\})\n\\}$'
read_tally() { # returns 1 on a tally the front cannot prove (the caller delegates)
  T_COUNT=0
  T_BRAIN_RAW="null"
  T_HAS_BRAIN=0
  T_SLUG=""
  T_EFFORT=""
  T_BRAIN_STONE=""
  TALLY_SEEN="<absent>"
  [[ -e "$TALLY" ]] || return 0
  slurp "$TALLY" || return 1
  TALLY_SEEN="$SLURP"
  [[ "$SLURP" =~ $TALLY_RE ]] || return 1
  T_COUNT="${BASH_REMATCH[1]}"
  T_BRAIN_RAW="${BASH_REMATCH[3]}"
  if [[ "$T_BRAIN_RAW" != "null" ]]; then
    [[ "${BASH_REMATCH[4]}" != "null" || "${BASH_REMATCH[5]}" != "null" ]] || return 1 # stock refuses
    T_HAS_BRAIN=1
    T_SLUG="${BASH_REMATCH[4]}"
    [[ "$T_SLUG" == "null" ]] && T_SLUG=""
    T_SLUG="${T_SLUG#\"}"
    T_SLUG="${T_SLUG%\"}"
    T_EFFORT="${BASH_REMATCH[5]}"
    [[ "$T_EFFORT" == "null" ]] && T_EFFORT=""
    T_EFFORT="${T_EFFORT#\"}"
    T_EFFORT="${T_EFFORT%\"}"
    T_BRAIN_STONE="${BASH_REMATCH[6]}"
  fi
  return 0
}
if [[ "$WHEN" == "hook.onStop" || $ROUTE_DECLARES_BRAIN -eq 1 ]]; then read_tally || delegate; fi

# the brain outcome of a stone, as stock applyStoneBrainOnEntry (sets BR_SLUG and BR_EFFORT; "" = none)
brain_of() {
  local name="$1" guard choice=""
  guard="${STONE_GUARD[$name]-}"
  [[ -n "$guard" ]] && choice="${GUARD_BRAIN[$guard]-}"
  BR_SLUG=""
  BR_EFFORT=""
  if [[ -n "$choice" ]]; then
    # boot dispatches always; a stop dispatches on entry (the switch not landed here)
    [[ "$WHEN" == "hook.onStop" ]] || delegate
    [[ $T_HAS_BRAIN -eq 1 && "$T_BRAIN_STONE" == "$name" ]] || delegate
  fi
  [[ -n "$choice" || ($ROUTE_DECLARES_BRAIN -eq 1 && $T_HAS_BRAIN -eq 1) ]] || return 0
  BR_SLUG="$T_SLUG"
  BR_EFFORT="$T_EFFORT"
  return 0
}

# the `where do we go?` lines, as stock formatRouteDriveWhere (appends to OUT)
where_lines() {
  local route="$1" stone="$2" brain_line=""
  [[ -n "$BR_SLUG" ]] && brain_line="brain = $BR_SLUG"
  [[ -n "$BR_EFFORT" ]] && brain_line="brain"
  OUT+="   ├─ where do we go?"$'\n'
  OUT+="   │  ├─ route = $route"$'\n'
  [[ -z "$brain_line" ]] && { OUT+="   │  └─ stone = $stone"$'\n'; return 0; }
  OUT+="   │  ├─ stone = $stone"$'\n'
  OUT+="   │  └─ $brain_line"$'\n'
  [[ -n "$BR_EFFORT" && -n "$BR_SLUG" ]] && OUT+="   │     ├─ choice = $BR_SLUG"$'\n'
  [[ -n "$BR_EFFORT" ]] && OUT+="   │     └─ effort = $BR_EFFORT"$'\n'
  return 0
}

# the open stone: no review round stock would read, no inflight watermark
# .note = stock reads a round (getOneStoneGuardRoundLatest) only from a peer lane's given: a review file
#         at .reviews/peer/<stone>._.review.* or a meter in reviewPeerMeters.jsonl. with neither, every
#         lane's path is null and the round is null, whatever the guard declares
if [[ -n "$NEXT" && -z "$WALL" ]]; then
  case "${LAST_RAW[$NEXT]-}" in
    "" | arrived | promised | absorbed | "blocked review.self") ;;
    *) delegate ;;
  esac
  [[ ! -e "$RR/inflight.json" ]] || delegate
  [[ ! -e "$RR/$NEXT" ]] || delegate
  PEER_GIVEN=("$R/.reviews/peer/$NEXT._.review."*)
  [[ ${#PEER_GIVEN[@]} -eq 0 ]] || delegate
  if [[ -e "$RR/reviewPeerMeters.jsonl" ]]; then
    slurp "$RR/reviewPeerMeters.jsonl" || delegate
    [[ "$SLURP" != *"\"$NEXT\""* ]] || delegate
  fi
fi

# the brain outcome of the stone the surface names (the walled stone, else the open one), before any write
BR_SLUG=""
BR_EFFORT=""
[[ -z "$WALL" ]] || brain_of "$WALL"
[[ -n "$WALL" || -z "$NEXT" ]] || brain_of "$NEXT"

# the reminder daemon of an enrolled seat is converged
SERIAL="${RHACHET_CLONE_SERIAL:-}"
SERIAL_TRIM="${SERIAL#"${SERIAL%%[![:space:]]*}"}"
SERIAL_TRIM="${SERIAL_TRIM%"${SERIAL_TRIM##*[![:space:]]}"}"
if [[ -n "$SERIAL_TRIM" ]]; then
  [[ "$SERIAL" =~ ^[A-Za-z0-9._-]+$ ]] || delegate
  HANDLE="$RR/daemon.of=reminder-driveon.session=~40~3a$SERIAL"
  LIVE=0
  if [[ -f "$HANDLE.pid" ]]; then
    PID=""
    IFS= read -r PID <"$HANDLE.pid" || true
    [[ "$PID" =~ ^[0-9]+$ ]] || delegate
    if [[ -d "/proc/$PID" ]]; then
      CMD=""
      IFS= read -r -d '' CMD <"/proc/$PID/cmdline" || true
      [[ "$CMD" == *reminder* ]] || delegate
      LIVE=1
    fi
  fi
  ACTIVE=0
  if [[ -n "$NEXT" ]]; then
    case "$TAIL_STATUS" in passed | approved | arrived | promised | absorbed | disputed | conceded | poured | inflight | overruled) ACTIVE=1 ;; esac
  fi
  if [[ $ACTIVE -eq 1 ]]; then
    [[ $LIVE -eq 1 && ! -e "$HANDLE.crashes" ]] || delegate
  fi
  if [[ $ACTIVE -eq 0 ]]; then
    [[ $LIVE -eq 0 ]] || delegate
  fi
fi

# the bouncer cache: the empty one stock writes when no guard protects
CACHE_WANT=$'{\n  "protections": []\n}'
CACHE_HAVE=""
[[ -f "$RR/.bouncer.cache.json" ]] && { slurp "$RR/.bouncer.cache.json" && CACHE_HAVE="$SLURP"; }
if [[ "$CACHE_HAVE" != "$CACHE_WANT" ]]; then
  [[ -d "$RR" ]] || delegate
  printf '%s' "$CACHE_WANT" >"$RR/.bouncer.cache.json" || delegate
fi

# the route as the drive shows it (stock asRouteDisplayPath: relative to the cwd, '.' when it is the cwd)
ROUTE_SHOWN="$R"

# --- 7. a driver wall: the stock halt (formatRouteDriveBlocked), stdout only, exit 0
# .note = stock surfaces it in the hook gate, before the next-stone pick and before any count write
if [[ -n "$WALL" ]]; then
  ART="$R/blocker/$WALL.md"
  [[ "$R" == "." ]] && ART="blocker/$WALL.md"
  REASON="      └─ reason: no articulation written (no $ART)"
  if [[ -e "$ART" ]]; then
    [[ -f "$ART" && -r "$ART" ]] || delegate # a dir or an unreadable file: stock's read would fault
    REASON="      └─ reason: $ART"
  fi
  OUT="🦉 where were we?"$'\n\n'"🗿 route.drive"$'\n'
  where_lines "$ROUTE_SHOWN" "$WALL"
  OUT+="   │"$'\n'"   └─ halted, stone marked blocked"$'\n'"$REASON"
  printf '%s\n' "$OUT"
  exit 0
fi

# --- 5. complete: silent
[[ -n "$NEXT" ]] || exit 0

# --- the stop-block count (stop only), as stock setDriveBlockerState: count + 1, this stone, the brain carried
# .how = as stock mutateDriveBlockerState: take the lock (`<tally>.lock`, O_EXCL, the owner's pid in it),
#        read the tally under it, write the next tally, and land it by one atomic rename. the next tally is
#        written INTO the lock file, and the one `mv lock tally` both lands it and releases the lock: one
#        process start, where a tmp file plus a lock release cost two
# .note = the pid stays in the lock for all of the claim but the last write-to-rename step. a process killed
#         in that step leaves a lock with no pid, which stock refuses to reap and names for a manual rm
#         (withDriveStateLock), the same remedy a taken lock owes today
# .note = the claim is stock's own: the same file, the same O_EXCL create (noclobber), so front and stock
#         share one lock. a front that finds the claim taken delegates, and stock waits on it
COUNT=0
if [[ "$WHEN" == "hook.onStop" ]]; then
  LOCK="$TALLY.lock"
  set -o noclobber
  if ! { printf '%s\n' "$$" >"$LOCK"; } 2>/dev/null; then
    set +o noclobber
    delegate
  fi
  set +o noclobber
  release_and_delegate() {
    rm -f "$LOCK"
    delegate
  }
  # the read under the lock; the same text as the read above owes no second parse
  TALLY_NOW="<absent>"
  if [[ -e "$TALLY" ]]; then
    slurp "$TALLY" || release_and_delegate
    TALLY_NOW="$SLURP"
  fi
  [[ "$TALLY_NOW" == "$TALLY_SEEN" ]] || read_tally || release_and_delegate
  COUNT=$((T_COUNT + 1))
  [[ $COUNT -le 21 ]] || release_and_delegate
  printf '{\n  "count": %s,\n  "stone": "%s",\n  "brain": %s\n}' "$COUNT" "$NEXT" "$T_BRAIN_RAW" >"$LOCK" || release_and_delegate
  mv -f "$LOCK" "$TALLY" || release_and_delegate
fi

# --- the nudge, as formatRouteDrive
slurp "$NEXT_PATH" || true
CONTENT="$SLURP"
STONE_HEAD="rhx route.stone.set --stone $NEXT"
ARRIVED="$STONE_HEAD --as arrived"
PASSED="$STONE_HEAD --as passed"
BLOCKED="$STONE_HEAD --as blocked"
SUGGEST=0
[[ $COUNT -gt 5 ]] && SUGGEST=1
OUT="🦉 where were we?"$'\n'
if [[ $SUGGEST -eq 1 ]]; then
  OUT+="
🍵 tea first. then, choose your path.
   │
   ├─ you must choose one
   │  ├─ ready for review?
   │  │  └─ $ARRIVED
   │  │
   │  ├─ ready to continue?
   │  │  └─ $PASSED
   │  │
   │  └─ blocked and need help?
   │     └─ $BLOCKED
   │
   └─ 🟡 to refuse is not an option.
      work on the stone, or mark your status.

"
fi
[[ $SUGGEST -eq 1 ]] || OUT+=$'\n'
OUT+="🗿 route.drive"$'\n'
where_lines "$ROUTE_SHOWN" "$NEXT"
OUT+="   │
   ├─ are you here?
   │  ├─ when ready for review, run:
   │  │  └─ $ARRIVED
   │  └─ when ready to continue, run:
   │     └─ $PASSED
   │
"
if [[ $COUNT -ge 7 ]]; then
  OUT+="   ├─ 🪘 walk the way
   │  ├─
   │  │
   │  │  do your work, then step back
   │  │  the only path to serenity
   │  │
   │  │  — tao te ching
   │  │
   │  └─
   │
"
fi
OUT+="   ├─ here's the stone
   │  ├─
   │  │
   │  │  ${CONTENT//$'\n'/$'\n'   │  │  }
   │  └─
   │
"
if [[ $SUGGEST -eq 1 ]]; then
  OUT+="   ├─ are you here?
   │  ├─ when ready for review, run:
   │  │  └─ $ARRIVED
   │  └─ when ready to continue, run:
   │     └─ $PASSED
   │
   └─ are you blocked? if so, run
      └─ $BLOCKED"
fi
[[ $SUGGEST -eq 1 ]] || OUT+="   └─ are you here?
      ├─ when ready for review, run:
      │  └─ $ARRIVED
      └─ when ready to continue, run:
         └─ $PASSED"

printf '%s\n' "$OUT"
[[ "$WHEN" == "hook.onStop" ]] && {
  printf '%s\n' "$OUT" >&2
  exit 2
}
exit 0
