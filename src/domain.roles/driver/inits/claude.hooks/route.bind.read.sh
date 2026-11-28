#!/usr/bin/env bash
######################################################################
# .what = the one bash read of the route a clone is bound to, to be sourced (never run)
#
# .why  = the typescript bind reads a clone's pin first, then the branch flag. the stock mutate
#         guard and the bash fronts must read in that same order, or a pinned clone's passed
#         stones go unguarded (the guard would judge the branch route, not the clone's own).
#         one read, sourced by the stock mutate guard and the fronts, keeps them in step
#
# .how  = source this file, call route_bind_read, then read the BIND_* vars:
#           BIND_ROUTE      the bound route dir, as the drivers name it ("" = no bind; "." = the cwd)
#           BIND_ROUTE_DIR  the same dir as a path that works from the cwd
#           BIND_VIA        pin | flag | none
#           BIND_MULTI      1 when more than one branch flag was found (BIND_ROUTE is the first)
#           BIND_FAULT      what made the read a doubt: pin | key | branch
#           BIND_SEAT, BIND_KEY, BIND_ROOT, BIND_FLAT, BIND_FLAG_PATHS (as found)
#         returns 0 = read done (BIND_ROUTE may be empty), 1 = doubt, 2 = invalid key
#
# .order = 1. seat: ROUTE_OWNER_SEAT if set (even empty, then no seat), else ROUTEWORK_SEAT if
#             non-empty, else the first '-' segment of RHACHET_CLONE_SERIAL. valid only as
#             ^[A-Za-z0-9_-][A-Za-z0-9._-]*$
#          2. key: ROUTE_BIND_KEY, valid only as ^[A-Za-z0-9_-]{1,64}$ ("" = no key). an
#             invalid key reads no pin and never falls through
#          3. pin: <root>/.route/.seats/<seat>.route, or <seat>.<key>.route with a key. live
#             iff its first line is non-empty, that route dir exists, <route>/.closed is
#             absent, and <route>/.route/owner.serial is absent, empty, or the seat. a live pin wins
#          4. no live pin: with a key, no bind at all; with no key, the branch flag
#             .bind.<branch flat>.flag in a route's .route/ dir, from the cwd down, past the
#             vendor and temp dirs, with no symlink followed. a pin that cannot be read is a doubt
#
# .note = the root is the nearest ancestor of the cwd that has .git
######################################################################

BIND_ROUTE=""
BIND_ROUTE_DIR=""
BIND_VIA="none"
BIND_MULTI=0
BIND_FAULT=""
BIND_SEAT=""
BIND_KEY=""
BIND_ROOT=""
BIND_FLAT=""
BIND_PIN_ROUTE=""
BIND_FLAG_PATHS=()
BIND_FLAG_SCANNED=0

######################################################################
# .what = sets BIND_SEAT from the env ("" = no seat)
######################################################################
route_bind_seat() {
  local LC_ALL=C
  local seat=""
  BIND_SEAT=""
  [[ -n "${ROUTE_OWNER_SEAT+x}" ]] && seat="$ROUTE_OWNER_SEAT"
  [[ -z "${ROUTE_OWNER_SEAT+x}" && -n "${ROUTEWORK_SEAT:-}" ]] && seat="$ROUTEWORK_SEAT"
  [[ -z "${ROUTE_OWNER_SEAT+x}" && -z "${ROUTEWORK_SEAT:-}" ]] && seat="${RHACHET_CLONE_SERIAL:-}"
  [[ -z "${ROUTE_OWNER_SEAT+x}" && -z "${ROUTEWORK_SEAT:-}" ]] && seat="${seat%%-*}"
  [[ -n "$seat" && "$seat" != .* && "$seat" != *[!A-Za-z0-9._-]* ]] && BIND_SEAT="$seat"
  return 0
}

######################################################################
# .what = sets BIND_KEY from the env; returns 1 for a key that is not a driver key
######################################################################
route_bind_key() {
  local LC_ALL=C
  BIND_KEY="${ROUTE_BIND_KEY:-}"
  [[ -z "$BIND_KEY" ]] && return 0
  [[ ${#BIND_KEY} -le 64 && "$BIND_KEY" != *[!A-Za-z0-9_-]* ]]
}

######################################################################
# .what = sets BIND_ROOT to the nearest ancestor of the cwd that has .git ("" = none)
######################################################################
route_bind_root() {
  local dir="$PWD"
  BIND_ROOT=""
  while [[ -n "$dir" ]]; do
    [[ -e "$dir/.git" ]] && BIND_ROOT="$dir"
    [[ -n "$BIND_ROOT" ]] && return 0
    dir="${dir%/*}"
  done
  return 0
}

######################################################################
# .what = sets BIND_FLAT to the flag name of branch $1, as sanitizeBranchName cuts it
# .note = slash to dot, other unsafe chars to dash, each run of [-_.] to its first char, one cut at each end
######################################################################
route_bind_flat_of() {
  local LC_ALL=C
  local flat="${1//\//.}"
  flat="${flat//[^a-zA-Z0-9._-]/-}"
  while [[ "$flat" =~ ([-_.])[-_.]+ ]]; do
    flat="${flat/"${BASH_REMATCH[0]}"/"${BASH_REMATCH[1]}"}"
  done
  flat="${flat#[-_.]}"
  flat="${flat%[-_.]}"
  BIND_FLAT="$flat"
  [[ -n "$flat" ]]
}

######################################################################
# .what = sets BIND_FLAT from the branch that .git/HEAD names; returns 1 for a detached head or an odd one
######################################################################
route_bind_branch_flat() {
  local gitdir="$BIND_ROOT/.git"
  local gitline=""
  local headline=""
  BIND_FLAT=""
  [[ -n "$BIND_ROOT" ]] || return 1
  if [[ -f "$gitdir" ]]; then
    { IFS= read -r gitline <"$gitdir"; } 2>/dev/null || true
    [[ "$gitline" == "gitdir: "* ]] || return 1
    gitdir="${gitline#gitdir: }"
    [[ "$gitdir" == /* ]] || gitdir="$BIND_ROOT/$gitdir"
  fi
  { IFS= read -r headline <"$gitdir/HEAD"; } 2>/dev/null || return 1
  [[ "$headline" == "ref: refs/heads/"* ]] || return 1
  route_bind_flat_of "${headline#ref: refs/heads/}"
}

######################################################################
# .what = reads one pin file into BIND_PIN_ROUTE
# .returns = 0 live, 1 not live (absent, empty, route absent, closed, owned by another seat), 2 doubt (cannot be read)
######################################################################
route_bind_pin_read() {
  local pin="$1"
  local line=""
  local owner=""
  local dir=""
  BIND_PIN_ROUTE=""
  [[ -e "$pin" || -L "$pin" ]] || return 1
  [[ -f "$pin" && -r "$pin" ]] || return 2
  { IFS= read -r line <"$pin"; } 2>/dev/null || true
  line="${line#"${line%%[![:space:]]*}"}"
  line="${line%"${line##*[![:space:]]}"}"
  while [[ "$line" == */ ]]; do line="${line%/}"; done
  [[ -n "$line" ]] || return 1
  [[ "$line" == /* || "/$line/" == *"/../"* ]] && return 2
  dir="$BIND_ROOT/$line"
  [[ -d "$dir" ]] || return 1
  [[ -e "$dir/.closed" ]] && return 1
  if [[ -e "$dir/.route/owner.serial" ]]; then
    [[ -f "$dir/.route/owner.serial" && -r "$dir/.route/owner.serial" ]] || return 2
    { IFS= read -r -d '' owner <"$dir/.route/owner.serial"; } 2>/dev/null || true
    owner="${owner//[[:space:]]/}"
    [[ -z "$owner" || "$owner" == "$BIND_SEAT" ]] || return 1
  fi
  BIND_PIN_ROUTE="$line"
  return 0
}

######################################################################
# .what = finds every branch flag $1 (a flag name) from the cwd down into BIND_FLAG_PATHS, as `find .` prints them
# .note = the vendor and temp dirs are pruned and no symlink is followed
######################################################################
route_bind_flags() {
  BIND_FLAG_PATHS=()
  BIND_FLAG_SCANNED=1
  mapfile -t BIND_FLAG_PATHS < <(
    find . \( -name node_modules -o -name .git -o -name dist -o -name .dist -o -name temp -o -name .temp -o -name artifact -o -name .artifact -o -path '*/.agent/.actors' -o -path '*/.agent/.cache' \) -prune -o -type f -path "*/.route/.bind.$1.flag" -print 2>/dev/null
  )
  return 0
}

######################################################################
# .what = sets BIND_ROUTE to the route dir of flag path $1 (the dirname of the dirname), "." when the route is the cwd
######################################################################
route_bind_route_of_flag() {
  local flag="${1#./}"
  BIND_ROUTE="."
  [[ "$flag" == */.route/* ]] && BIND_ROUTE="${flag%/.route/*}"
  return 0
}

######################################################################
# .what = reads the bound route: the keyed or seat pin first, then the branch flag
######################################################################
route_bind_read() {
  local pin=""
  local code=0
  BIND_ROUTE=""
  BIND_ROUTE_DIR=""
  BIND_VIA="none"
  BIND_MULTI=0
  BIND_FAULT=""
  BIND_FLAG_PATHS=()
  BIND_FLAG_SCANNED=0
  route_bind_seat
  route_bind_key || { BIND_FAULT="key"; return 2; }
  route_bind_root

  if [[ -n "$BIND_SEAT" && -n "$BIND_ROOT" ]]; then
    pin="$BIND_ROOT/.route/.seats/$BIND_SEAT${BIND_KEY:+.$BIND_KEY}.route"
    route_bind_pin_read "$pin" && code=0 || code=$?
    [[ $code -eq 2 ]] && { BIND_FAULT="pin"; return 1; }
    [[ $code -eq 0 ]] && {
      BIND_VIA="pin"
      BIND_ROUTE="$BIND_PIN_ROUTE"
      BIND_ROUTE_DIR="$BIND_ROOT/$BIND_PIN_ROUTE"
      return 0
    }
  fi

  # a key with no live pin is no bind at all: never the seat pin, never the branch flag
  [[ -n "$BIND_KEY" ]] && return 0
  [[ -n "$BIND_ROOT" ]] || return 0

  [[ -n "$BIND_FLAT" ]] || route_bind_branch_flat || { BIND_FAULT="branch"; return 1; }
  route_bind_flags "$BIND_FLAT"
  [[ ${#BIND_FLAG_PATHS[@]} -gt 0 ]] || return 0
  [[ ${#BIND_FLAG_PATHS[@]} -gt 1 ]] && BIND_MULTI=1
  BIND_VIA="flag"
  route_bind_route_of_flag "${BIND_FLAG_PATHS[0]}"
  BIND_ROUTE_DIR="$BIND_ROUTE"
  return 0
}
