# F2 · reflect hook native, walk hooks opt-in

## .the fork
- (a) both declared native in `getLearnerRole.ts`, live for every learner seat
- (b) both opt-in via a toggle, as `learn.terms.hook` did (#777)
- (c) reflect native, walk opt-in

## .taken
(c). the reflect hook is inert until a brain opens a reflection, and a bash fast path exits before node when no reflection state is open (F7 path). so its base price is expected to be one small check per stop; case=6 measures it. the walk hooks act on their own: they write on every prompt and serve a walk to any seat idle 10+ minutes after 3h. that charges every session, which is the exact defect that withdrew the onStop term hook (#658). so the walk stays off until a repo runs `rhx learn.via.walk.hook set on`.

a simpler path was weighed: ship no walk hooks at all, and let long-run seats arm a cron that runs `learn.via.walk due`. it fails: `due` reads idle from the hooks' activity record, and with no hooks it reports idle unknown and never due (nheuron `learn.via.walk.sh` lines 45-48). so the walk needs its hooks, and a toggle is the cheapest opt-in.

the toggle's mechanism: a marker file, not a settings write. both walk hooks (`onStop`, `onTalk`) are declared in `getLearnerRole.ts`. `rhx learn.via.walk.hook set on` writes `skill=learn.via.walk/.on` in the learner cache, and `set off` removes it. the walk shim tests that marker in bash and exits 0 before node when it is absent. so the off price is one bash start plus one file test, per stop and per prompt; case=6 measures it. the settings-write form (`learn.terms.hook`'s ~20 operations, a lock, drift repair) buys naught the marker lacks: rhachet syncs a declared hook, so there is no drift to repair.

## .rework
clean: a hook moves between `getLearnerRole.ts` and the toggle's settings write. a move to the settings-write form reuses the `termsHook/` shape.

## .confidence
80%. the toggle name (`learn.via.walk.hook`) mirrors `learn.terms.hook`; a reviewer may prefer one toggle skill for all learner hooks.

## .where
`src/domain.roles/learner/getLearnerRole.ts` · a new `learn.via.walk.hook` skill

## .verdict
unruled
