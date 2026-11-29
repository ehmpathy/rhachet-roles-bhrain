#!/usr/bin/env bash
######################################################################
# .what = run one opt-in live instinct eval suite, planned by default: the
#         suite asks a real brain, so it is gated on
#         BHRAIN_TEST_LIVE_BRAIN_INSTINCT=1 and skipped in every default run
#
# .why  = an env prefix is not paved. eval = one suite, planned first, run
#         on --mode apply; test = all live suites, or a --scope, applied at
#         once (rhx test.instinct.live). a hard nudge is earned by a measured rate
#
# usage:
#   rhx eval.instinct.live --suite stepInstinct.eval                 # plan
#   rhx eval.instinct.live --suite stepInstinct.eval --mode apply    # ask the brain
#   rhx eval.instinct.live --suite instinctFlagRateReplay --mode apply
#
# guarantee:
#   - plan by default: names the suite and spends naught
#   - apply runs git.repo.test --what integration on that one suite,
#     with the log kept, so the figures it prints can be read again
#   - --suite is a closed set; a typo is refused with the set shown
#   - exit 0 = passed, exit 1 = malfunction, exit 2 = constraint
######################################################################
set -euo pipefail

SUITES_KNOWN="stepInstinct.eval instinctFlagRateReplay stepInstinct anthropicHaikuViaAmbientOauth"

SUITE=""
MODE="plan"
while [[ $# -gt 0 ]]; do
  case "$1" in
    # a bare value flag as the last arg reads as empty, so the checks below name it
    --suite) SUITE="${2:-}"; shift $(( $# >= 2 ? 2 : 1 )) ;;
    --mode) MODE="${2:-}"; shift $(( $# >= 2 ? 2 : 1 )) ;;
    --skill|--repo|--role) shift 2 ;;
    --help|-h) awk 'NR > 1 { print } NR > 2 && /^#####/ { exit }' "${BASH_SOURCE[0]}"; exit 0 ;;
    *)
      echo "✋ ConstraintError: eval.instinct.live: unknown arg '$1'" >&2
      echo "   └─ fix: rhx eval.instinct.live --help" >&2
      exit 2
      ;;
  esac
done

# the suite: a closed set, so a typo never runs the whole integration tree live
if [[ -z "$SUITE" ]]; then
  echo "✋ ConstraintError: eval.instinct.live: --suite needs a value" >&2
  echo "   └─ fix: pass --suite one of: $SUITES_KNOWN" >&2
  exit 2
fi
if [[ " $SUITES_KNOWN " != *" $SUITE "* ]]; then
  echo "✋ ConstraintError: eval.instinct.live: --suite '$SUITE' is not a live instinct suite" >&2
  echo "   └─ fix: pass --suite one of: $SUITES_KNOWN" >&2
  exit 2
fi
if [[ "$MODE" != "plan" && "$MODE" != "apply" ]]; then
  echo "✋ ConstraintError: eval.instinct.live: --mode '$MODE' is not plan or apply" >&2
  echo "   └─ fix: pass --mode apply to ask the brain, or omit it to plan" >&2
  exit 2
fi

echo "🦉 patience, the brain is asked"
echo ""
echo "🫧 eval.instinct.live --suite $SUITE --mode $MODE"
if [[ "$MODE" == "plan" ]]; then
  echo "   ├─ would run: rhx git.repo.test --what integration --scope 'path://$SUITE' --mode apply --log always"
  echo "   └─ spends: a live brain call per case per run; rerun with --mode apply"
  exit 0
fi
echo "   └─ runs: path://$SUITE, live"
echo ""

export BHRAIN_TEST_LIVE_BRAIN_INSTINCT=1
exec rhx git.repo.test --what integration --scope "path://$SUITE" --mode apply --log always
