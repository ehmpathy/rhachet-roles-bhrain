---
from: self
repo: ehmpathy/rhachet-roles-bhrain
task: ehmpathy/rhachet-roles-bhrain#961
hazardous: no
pointless: no
bothersome: no
---
# ci runs the thinker suites that the jest config cuts

🟡 this text will be public: it may be sent to a public repo, and what is sent cannot be taken back.

from the route `feat-answer-proven-leftover-filed`, of `ehmpathy/rhachet-roles-bhrain`.

- **where**: `.github/workflows/.test.yml:248`, the dynamic shards of integration
- **the cause**: the shard passes `--testPathIgnorePatterns="$exclude"`. a flag replaces the list of the config, it does not add to it. so the three patterns of `jest.integration.config.ts:49` are lost there, and one of them cuts `src/domain.roles/thinker/skills/**/step*`
- **the case**: the config says those suites are "out of the run". in ci all seven run on each push, and ask a live brain that is billed. at `a4a05e56`, `stepTriage` "outputs BadRequestError" was answered in place of refused, failed all three of its tries, and turned a pull red that touches no file of the thinker. at `561377fe` it failed once, and passed on its second try
- **why it is not done here**: this route touches neither the workflow nor the thinker, and the repair changes what ci runs for each pull of the repo
  - hazardous: no. it ships no defect to a user: a red there is loud, and says which test it was
  - pointless: no. one line would do it by a copy of the list in the workflow, and two copies drift. the repair at its root changes how each shard reads what to leave out, and is proven by a whole ci round whose counts are compared with the last
  - bothersome: no. this route made none of it, so no work of its own is done twice
- **the shape of the repair**: let the shard add to the list of the config. either pass the three patterns beside `$exclude`, or have `jest.integration.config.ts` read the exclusions from an env var, so the list has one home. then prove that no `PASS src/domain.roles/thinker` is left in a shard's log
- **beside it**: `.dream/v2026_10_23.fix.thinker-guards-ask-the-brain-to-refuse.md` is the repair of the flake itself. its fourth point takes the suites to be out of the run
