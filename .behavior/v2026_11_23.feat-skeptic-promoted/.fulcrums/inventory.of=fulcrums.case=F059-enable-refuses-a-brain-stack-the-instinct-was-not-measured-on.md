# fulcrum F059 · enable-refuses-a-brain-stack-the-instinct-was-not-measured-on

- **fork**: peer review i004 r11 blocker.1 finds the instinct brain rests on `patches/rhachet-brains-anthropic@0.4.3.patch`, which no consumer receives. either release the patch upstream now and bump the floor, ship the patch to consumers, or refuse at enable time on a stack that lacks it and defer the upstream release
- **taken**: refuse at enable time, and defer the upstream release as a reseed dream. `rhachet-brains-anthropic` now loads lazily (`getOneBrainsAnthropicModuleOrNull`), so an absent package never crashes a surface at import; `getOneInstinctBrainStackFault` names an absent package, an unregistered repl, or a haiku tier below 5.5; `instinct.of set --as enabled` throws it as a `ConstraintError` with the fix
- **why**:
  - read: `package.json` lists `rhachet-brains-anthropic` under `devDependencies` and the patch under `pnpm.patchedDependencies`, which pnpm applies to this repo's install only
  - read: `getOneInstinctBrainStackFault.test.ts` walks all four stacks (absent, no repl, haiku tier at 200K context, current) and `[case5]` reads this repo's own install as current
  - follows: the patch's four changes are the brain package's contract, so a release of them is that repo's act; this repo can only refuse to run where they are absent
  - rivals: ship the patch to consumers via a postinstall (rejected: it forks a dependency in every consumer's tree, the debt the dream retires); warn and enable anyway (rejected: the consumer then pays asks at an unmeasured rate and cost, the harm the reviewer named)
- **rework**: clean — once the brains release ships, the bump deletes the patch, and the probe passes unchanged
- **confidence**: 85%. the reason for low: the 1M context is a proxy mark for the patched stack; a future release could bind haiku 5.5 yet drop `tools: []` or the cache marker, and pass the probe
- **where**: `src/infra/brain/getOneBrainsAnthropicModuleOrNull.ts`, `getOneInstinctBrainStackFault.ts`, `getOneBrainReplOfAnthropic.ts`, `src/contract/cli/instinct.of.ts`; dream `dreams/v2026_11_27.reseed.land-the-haiku-5-5-patch-in-rhachet-brains-anthropic.md`
- **verdict**: open
