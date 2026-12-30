#!/usr/bin/env bash
######################################################################
# .what = write into the .snap files what a ci job received, as its
#         log printed it
#
# .why  = a test that needs a key runs only in ci, and ci never writes
#         a snapshot; a copy by hand is where a typo hides
#
# usage:
#   gh api --method GET repos/<owner>/<repo>/actions/jobs/<id>/logs | rhx teesafe .temp/ci.log
#   rhx snapshots.from-ci-log --log .temp/ci.log                 # plan
#   rhx snapshots.from-ci-log --log .temp/ci.log --mode apply    # write
#   rhx snapshots.from-ci-log --log .temp/ci.log --file roleBootClamps
#
# guarantee:
#   - plan by default
#   - a changed snapshot is patched only where the log's old lines match the disk
#   - a value it cannot place is named (exit 2), and then no file is written
#   - it decides naught: read each .snap diff before you commit it
######################################################################
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec node "$SKILL_DIR/snapshots.from-ci-log.js" "$@"
