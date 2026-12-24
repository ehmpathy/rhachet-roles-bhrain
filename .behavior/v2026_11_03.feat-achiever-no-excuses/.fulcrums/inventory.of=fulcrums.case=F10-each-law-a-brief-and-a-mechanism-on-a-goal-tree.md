# F10 — each law gets a brief and a mechanism, on a goal.tree store

- fork:
  - (a) ship the blueprint as ruled: four laws as briefs, two clamps, the flat `.goals/` store under its extant name
  - (b) widen 5.1 to a two-tier plan per law, on the extant store renamed and reshaped as a goal.tree
- taken: (b), best-guess, with the parts below. each part is a clean rework alone
- the rank: three parts are the core and land first: init.achievement (part 5), goal.tree (part 3), and a short give-up regex list (part 1, the excuse scan) in one template file beside role=achiever, which the onStop check and the reflection both read. every other part ranks below them, and lands after or not at all
- the parts of (b):
  1. **two tiers per law.** each law ships a brief (the fluid tier) and a mechanism that bites when the brief is ignored (the rigid tier). neither replaces the other
     - track every ask → the onTalk inventory, plus the onStop clamp 1
     - cure a blocker, never tolerate it → two onStop checks, `achieve.resilience.via.solution` and `achieve.resilience.via.charter` (F12), ported from the pioneer `collaborator.unsolved.check`. the excuse entries of `achiever/templates/excuses.of.abdication.yml`, the same file `rhx reflect.on.patterns --patterns` measures with, are their evidence base, and the hold caps at two (F9)
     - own the outcome, and prove it with a read → a done check per goal (F3)
     - a duty handed down has a second reader → `init.achievement`, ported in its own stone (part 5)
  2. **the inventory is gitignored.** `asks.inventory.jsonl` holds raw human prompts verbatim. add `.goals/**/asks.inventory.jsonl` to `.gitignore`, and untrack the five route copies committed today. whether those prompts stay in git history is the commander's call
  3. **goal.tree is the term.** goal.memory is retired as a word. the store keeps its home (F2 holds: extend, do not port the director's 8.6k-line skill), and each goal record gains a tree shape:
     - `under` — one parent (decomposition)
     - `blends` — goals this one merges with
     - `blockedBy` — goals this one waits on (the roots of interdependence)
     - a term cluster `term=achiever.goal.tree._.choice._.md` records the etymology and the rejected `memory`
  4. **the extant goal store is repaired before it is extended.** it worked poorly before. a cause audit is owed first (`rule.require.solve-at-cause`)
  5. **`init.achievement` lands as its own stone after 5.1, as its minimal port.** the skill's core verbs, plus its second reader: the launch gate and the onTalk nudge. the incident, width, eta, and heartbeat ties stay in nheuron. the map: `appendix/init.achievement.infra-map.md`
  6. **the ten pioneer achiever briefs not yet absorbed come in with 5.1**, each with its `.min`, within the boot cap (F6)
  7. **the evidence base is `rhx reflect.on.patterns --patterns <the achiever template, excuses.of.abdication.yml>`** (role=reflector). it reads transcripts by repo and tree, so the laws rest on measured give-ups, compared across route kinds (F11)
- why (b): the human asked for a mechanism per law, an ignored inventory, a tree store, and the pioneer tool. (a) ships three laws as text that naught checks
- rework: clean — each part is a file set of its own, with no caller hardened against it. part 3's rename is the widest at one store and its skills, all inside this repo
- risk: none — local files, hooks, and briefs. the history rewrite in part 2 is excluded until ruled
- confidence: 75%. why low:
  - part 3 reads F2's "extend" as compatible with a rename and three fields. the commander may read the tree shape as the port F2 refused
  - part 2's history question is not ours to settle
- where: `.gitignore` · `src/contract/cli/goal.ts` (`getScopeDir`, the store) · `src/domain.roles/achiever/` · the 5.1 plan in `3.3.1.blueprint.product.yield.md`
- verdict: settled (b) by the driver, 2026-12-06, under the delegation of S42
  - part 2: no history rewrite. the five committed inventories hold 17 lines: greetings, work asks,
    and background-task notices; a scan for secret and email shapes found none. the repo is public,
    so a rewrite unpublishes naught and breaks every clone. the untrack (S44) is not a cure for a
    leak, since none was found: it keeps the kind of file out of git, because the store holds
    prompts verbatim and the next one may carry what these did not
  - part 3: ruled by S53
  - part 4: not a decision but owed work, done in 5.1 before the store is extended
