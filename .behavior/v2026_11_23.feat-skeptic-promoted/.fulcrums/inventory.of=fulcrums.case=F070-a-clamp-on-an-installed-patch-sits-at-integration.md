# fulcrum F070 · a-clamp-on-an-installed-patch-sits-at-integration

- **fork**: `anthropicHaikuIsTheCachedInstinctBrain` reads the haiku atom of the installed `rhachet-brains-anthropic` and drives it through an injected client, with no network. a peer in 5.3 i002 (mech-test-scope-purity) asked that it leave the unit tier; a peer in 5.3 i005 (enroll-verif-test-intent, blocker.4) asked that it return. either keep it in `.integration.test.ts`, or move it back to `.test.ts`
- **taken**: keep it at integration
- **why**:
  - read: the test imports `getBrainAtomsByAnthropic` from `node_modules`, and its asserts (a 1M context, a cache marker on the system prompt) hold only because `patches/rhachet-brains-anthropic@0.4.3.patch` applied at install
  - follows: a suite whose verdict turns on the state of an installed package reads a boundary, not pure logic (`rule.forbid.unit.remote-boundaries`); a fresh install with the patch absent turns it red with no change to this repo's code
  - read: its peers on the same seam, `anthropicHaikuViaAmbientOauth.integration.test.ts` and `getOneInstinctBrainStackFault.integration.test.ts`, already sit at integration
  - rivals: back to unit (rejected: the unit tier would then fail on an install defect, which is what the integration tier is for)
- **rework**: clean. one `mvsafe` of one file, no snapshot
- **confidence**: 80%. why low: the injected client makes it fast and offline, so the line between "reads an installed package" and "imports a dependency" is a judgment, and two peers drew it two ways
- **where**: `src/infra/brain/anthropicHaikuIsTheCachedInstinctBrain.integration.test.ts`
- **verdict**: open
