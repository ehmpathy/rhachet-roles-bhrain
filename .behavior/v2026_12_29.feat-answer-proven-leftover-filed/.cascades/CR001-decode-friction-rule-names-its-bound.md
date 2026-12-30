---
from: mech-decode-friction/i001/blocker.3
repo: ehmpathy/rhachet-roles-ehmpathy
task: ehmpathy/rhachet-roles-ehmpathy#1949
---
# the two decode-friction rules name what they do not reach

from the route `feat-answer-proven-leftover-filed`, of `ehmpathy/rhachet-roles-bhrain`.

- **where**: `rule.forbid.decode-friction-in-orchestrators` (architect), and `rule.forbid.inline-decode-friction` (mechanic)
- **what is owed**: a "false positive" line in the enforcement of each
- **the cause**: each forbids decode logic in an orchestrator, and sends it to a named transformer. neither says that the body of that transformer is where it belongs. the architect's note, "the rule applies to any logic that requires mental simulation", reads as if it reached there too
- **the case**: in one round a reviewer raised 11 blockers on the regex, or the few lines of logic, inside operations such as `asLineValue` and `asFulcrumConfidence`, each a named transformer already. on several it wrote itself that the grain was acceptable, and raised a blocker all the same
- **the cost**: a repair would wrap one named transformer in another, with the same regex one file further away
- **why it is not done here**: the rules are owned there, and this repo reads them as a dependency
- **the shape of the repair**: under `.enforcement`, in both:
  - false positive: a regex, a pipeline, or a compound boolean in the body of a named transformer (`as*`, `is*`): that is where the rule sends it
  - false positive: a named call within a simple conditional, a sort by a named comparator, or an object literal: there is naught to decode
