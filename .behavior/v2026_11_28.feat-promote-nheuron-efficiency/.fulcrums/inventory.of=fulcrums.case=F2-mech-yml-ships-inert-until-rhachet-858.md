# F2 — `mech.yml` ships now, inert until rhachet#858 releases

## .the fork
#869 adds `driver/mech.yml` and `learner/mech.yml`. their parser (`bin/mech.yml.parse.sh`) lives in
rhachet#858, which is open. the installed `rhachet@1.54.3` has no such file
(`node_modules/rhachet/bin/` = hooks.dispatch.sh, rhx, run*).

- (a) ship the files now; the nheuron `mech.yml.integration.test.ts` suites cannot run until the
  parser ships, so they wait, or check shape with no parser
- (b) drop #869 from this pr; ship it after rhachet#858 releases

## .taken
(a). the wish asks #869 in this pr and asks the pr body to name the dependency. a budget line alone
changes no verdict. the suite checks each file against the schema #858 declares (sections, nested
`cost.pute.cpu` / `cost.time.wall`, `run:` paths that resolve in this package); the parser parity
case runs where the parser exists and fails loud with a `ConstraintError` that names rhachet#858
where it does not. never a silent skip.

## .rework
clean: two yaml files and two suites.

## .confidence
70%. a parity case that cannot pass on ci until a peer release lands conflicts with "green in ci".
to settle at 5.1 once the crew reads whether rhachet#858 has a release.

## .where
5.1 execution, #869.
