---
from: self
repo: ehmpathy/rhachet-roles-bhrain
task: null
hazardous: no
pointless: no
bothersome: no
---
# what is owed

the record (`realized.json`) and the lane stdout carry `thought` and `look`. the meter's run stdout (`getOneReviewRunMeter`) does not render them yet.

where: `src/domain.operations/review/meter/`, the run render beside the token tree.

why not here: the done bar ("the run's record says how many tokens went to thought, or that the host does not tell") is met by the record and the lane stdout. the meter render is a second reader of a field that is already true, and it ripples a set of meter snapshots this change does not otherwise touch.

the shape of the repair: read `thought` and `look` off the realized file, render the same two lines `genReviewOutputStdout` renders, resnap the meter snapshots.
