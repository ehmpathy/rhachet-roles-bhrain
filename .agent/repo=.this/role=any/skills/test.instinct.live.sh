#!/usr/bin/env bash
######################################################################
# .what = run all the live-brain instinct suites, or a --scope of them, at
#         once: the opt-in gate lifted, and applied with no plan step
#
# .why  = four suites ask a real brain and skip unless
#         BHRAIN_TEST_LIVE_BRAIN_INSTINCT=1 (stepInstinct, stepInstinct.eval,
#         instinctFlagRateReplay, anthropicHaikuViaAmbientOauth). every
#         verification that touches the instinct ask owes them a live run;
#         an inline env prefix is not a paved command, so this names it once.
#         the split from eval.instinct.live: eval = one suite, planned by
#         default (--mode apply runs it); test = all live suites, or a scope,
#         applied at once
#
# usage:
#   rhx test.instinct.live                       # all four suites
#   rhx test.instinct.live --scope stepInstinct  # one suite (a path:// regex)
#
# guarantee:
#   - runs `rhx git.repo.test --what integration --mode apply` with the gate set
#   - passes git.repo.test's exit code through: 0 passed, 1 malfunction, 2 constraint
######################################################################
set -euo pipefail

# one token per suite the header names, so a rename of any one shows here, never in a silent drop
SCOPE='(stepInstinct|stepInstinct\.eval|instinctFlagRateReplay|anthropicHaikuViaAmbientOauth)'
while [[ $# -gt 0 ]]; do
  case "$1" in
    --scope)
      [[ $# -ge 2 && -n "$2" ]] || {
        echo "✋ ConstraintError: test.instinct.live: --scope needs a value" >&2
        echo "   └─ fix: rhx test.instinct.live --scope stepInstinct" >&2
        exit 2
      }
      SCOPE="$2"; shift 2 ;;
    --repo|--role|--skill) shift 2 ;; # rhx passes its own address through
    --help|-h) awk 'NR > 1 { print } NR > 2 && /^#####/ { exit }' "${BASH_SOURCE[0]}"; exit 0 ;;
    *)
      echo "✋ ConstraintError: test.instinct.live: unknown arg '$1'" >&2
      echo "   └─ fix: rhx test.instinct.live --help" >&2
      exit 2
      ;;
  esac
done

echo "🦉 patience, the brain is asked"
echo ""
echo "🫧 test.instinct.live --scope '$SCOPE'"
echo "   └─ runs: path://$SCOPE, live"
echo ""

export BHRAIN_TEST_LIVE_BRAIN_INSTINCT=1
exec rhx git.repo.test --what integration --mode apply --scope "path://${SCOPE}"
