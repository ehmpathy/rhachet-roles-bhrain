# F3 · init.learn.hooks retires

## .the fork
#833 lists `init.learn.hooks` among the skills to ship, with its suite. its own header gives its reason: a repo-local role declares no hooks rhachet can sync, so each `.this` role wires its own (nheuron `role=learner/skills/init.learn.hooks.sh` lines 5-6).

- (a) ship it as is
- (b) drop it; declare the reflect hook in `getLearnerRole.ts` (`hooks.onBrain.onStop`), and let the walk toggle (F2) write the walk pair

## .taken
(b). its premise does not hold for a published role: rhachet 1.54.1 types `onStop` and `onTalk` on `RoleHooksOnBrain` (`node_modules/rhachet/dist/domain.objects/RoleHooksOnBrain.d.ts` lines 8-11), and enroll syncs them. a second wire path would race enroll for the same settings file.

## .rework
clean: the jsonc and the skill can return with no change to the two skills they call.

## .confidence
88%.

## .where
`getLearnerRole.ts`

## .verdict
unruled
