---
from: repo-rules/i001/r001/nitpick.2
repo: ehmpathy/rhachet-roles-bhrain
task: null
---
# what is owed

🟡 this text will be public, and what is sent cannot be taken back. it names no private fact.

two integration suites fail in the whole local run on this box, and neither file is touched by this change:

- `src/domain.roles/driver/inits/init.claude.status-line.survives-layout.integration.test.ts`: 7 of 35 cases add a `brain://repo=ambient` block that the snapshot lacks
- `src/domain.operations/brain/genBrainOfTwin.integration.test.ts` (tier case): passes alone, fails in the whole run with `known: []`

where: the grove box that runs this worktree, where `.agent/.actors/actor.via.repo=ambient/brain/.claude/settings.of.grove.json` is a typechange in git status.
why not here: no file of this change touches init or the grove; a clean-checkout run of both suites is the proof, and it needs a box with no ambient actor dir.
the shape of the repair: run both suites on a clean checkout of main. both pass there → the box env is the cause, and the suites need the ambient actor dir excluded from their layout read; either fails there → it is a defect of main, filed as its own issue.
