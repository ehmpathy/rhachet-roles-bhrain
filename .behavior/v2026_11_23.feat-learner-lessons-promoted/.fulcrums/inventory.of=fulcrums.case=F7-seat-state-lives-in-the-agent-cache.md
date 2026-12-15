# F7 · seat state lives in the agent cache

## .the fork
nheuron's skills write seat state to `<git root>/.agent/.reflect/` and `<git root>/.agent/.walk/`. neither path is ignored: not in nheuron's `.gitignore` (no match on `.reflect` or `.walk`), not in this repo's (lines 6-8 cover `.agent/.cache/` and `.agent/.notes` only). in a consumer repo those files surface as untracked, and one careless `git add .` publishes a seat's reflection text.

- (a) keep nheuron's paths, add ignore lines per consumer
- (b) move state under the paved cache: `.agent/.cache/repo=bhrain/role=learner/skill=learn.via.reflect/` and `…/skill=learn.via.walk/`, the convention rmsafe uses (`.agent/.cache/repo=ehmpathy/role=mechanic/skill=rmsafe/`)

## .taken
(b). the cache dir is already ignored where rhachet roles run, so no consumer edits a `.gitignore`. a second gain: nheuron's old hooks track `.agent/.reflect/`, so in the switch they no longer share a turn counter with the bhrain hooks, and the double-count hazard in the upgrade row disappears.

## .rework
clean before release: one state-root constant per skill's communicator, and the suites' fixture paths.

one dependency moves with it: the walk reads the reflect skill's state to let an open reflection outrank a walk (upstream walk suite case7 writes `.agent/.reflect/slug.json` with `closedAt: null`). so the two state roots cannot move apart. in the port the walk calls one reflect operation (e.g. `getAllReflectionsOpen`) and never reads reflect's path itself, so the precedence survives any later move.

## .confidence
85%. the walk journal (`journal.md`) is a durable artifact, not a cache; it moves too, since a walk's durable output is what it captures (a goal, a brief, a dream), never the journal.

## .where
`src/domain.operations/learn/{reflect,walk}/` state roots

## .verdict
unruled
