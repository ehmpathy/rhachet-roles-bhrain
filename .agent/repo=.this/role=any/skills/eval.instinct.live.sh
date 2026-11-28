#!/usr/bin/env bash
######################################################################
# .what = run one opt-in live instinct eval: the suite asks a real
#         brain, so it is gated on BHRAIN_TEST_LIVE_BRAIN_INSTINCT=1
#         and skipped in every default run
#
# .why  = an env prefix on a command is not paved, and a live eval
#         recurs: each instinct earns a hard nudge only by a measured
#         rate, so this is the one door to that measurement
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
    --suite) SUITE="${2:-}"; shift 2 ;;
    --mode) MODE="${2:-}"; shift 2 ;;
    --skill|--repo|--role) shift 2 ;;
    --help|-h)
      sed -n '3,22p' "${BASH_SOURCE[0]}"
      exit 0
      ;;
    *)
      echo "✋ ConstraintError: eval.instinct.live: unknown arg $1" >&2
      echo "   └─ fix: rhx eval.instinct.live --suite <$SUITES_KNOWN> [--mode apply]" >&2
      exit 2
      ;;
  esac
done

# the suite: a closed set, so a typo never runs the whole integration tree live
if [[ " $SUITES_KNOWN " != *" $SUITE "* || -z "$SUITE" ]]; then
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
