# F20 — the hook registration clamp waits on prepare:rhachet

## .the fork
- keep the clamp that the three declared learner hooks sit in the committed settings, red until
  `npm run prepare:rhachet` re-registers the role hooks
- or drop the clamp and record the registration as a known gap

## .taken, why
keep it. a declared hook absent from settings never fires, which is the exact failure the clamp
exists to catch (it shipped an inert sweephook once). the command is not paved for this seat, and
under the tree's rhachet 1.54.1 it writes the dispatcher layout F11 keeps out; so the commander
runs it, on main's 1.51.0 layout, or rules F11 and F20 together.

## .rework
clean. drop the one `then` block in `getLearnerRoleHookRegistration.integration.test.ts`.

## .confidence — 78%
why not higher: it leaves one red integration case until a human step, and ci on the pr will
show it red until the settings are regenerated and committed.

## .where
- `src/domain.roles/learner/getLearnerRoleHookRegistration.integration.test.ts`
- `.agent/.actors/actor.via.repo=ambient/brain/.claude/settings.of.repo.json`

## .verdict
open.
