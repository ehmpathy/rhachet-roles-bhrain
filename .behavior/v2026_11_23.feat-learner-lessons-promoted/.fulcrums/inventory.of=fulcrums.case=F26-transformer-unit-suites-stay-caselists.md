# F26 — transformer unit suites stay caselists

## .the fork
two 5.3 lanes (r004.nitpick.3, r007.nitpick.1) ask the learner unit suites to move from a
`TEST_CASES.map(… test(…))` table into given/when/then.
- keep the caselist
- wrap each case in given/when/then

## .taken, why
keep the caselist. each file tests a pure transformer, and `rule.prefer.data-driven`
(ehmpathy/mechanic) names this exact form as the preferred shape for transformer unit tests.
`rule.require.given-when-then` requires bdd for integration and recommends it for unit tests.
the suites that walk a sequence (`getAllReflectAnswerRefusals`, `getLearnerRole`) already use bdd.

## .rework
clean: a mechanical wrap per file, no behavior change.

## .confidence — 88%
why not higher: two reviewers raised it, so a reader may weigh the bdd rule above the data-driven one.

## .where
`src/domain.operations/learn/**/*.test.ts`

## .verdict
open.
