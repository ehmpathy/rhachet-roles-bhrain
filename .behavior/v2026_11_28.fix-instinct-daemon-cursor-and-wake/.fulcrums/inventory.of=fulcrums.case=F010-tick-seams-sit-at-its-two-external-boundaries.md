# F010 · the tick's seams sit at its two external boundaries: the ask and the say

- **the fork:** the tick takes `ask` and `say` through `context`. (a) keep them: each is the op that ends at an external boundary, a brain call and an `rhx clone say` subprocess · (b) import both directly and inject only the brain repl (`context.getBrain`) and the raw spawn, per `rule.forbid.inject-same-repo-domain-ops`
- **taken:** (a). the rule's own split puts `context.brain` and process adapters on the inject side; the ask and the say are where the tick meets them. a seam at `getBrain` makes each tick test build a brain repl that types rhachet's brain atom, and the say has no lower seam than `sayToClone`'s own spawn. `bootFault` reads PATH and the fs, the same kind of env reader the rule lists
- **rework:** dirty — the tick's 25 integration cases and the run's cases fake at the ask; a move to the repl rewrites every fake
- **confidence:** 75% — the rule names the seam by kind (external), and both seams end at one; a reader who holds the seam must sit at the lowest external call would call (b) the honest one
- **where:** `stepInstinctDaemonTick.ts` `context.ask`; `runInstinctDaemon.ts` `context.say`, `context.bootFault`
- **verdict:** awaited
