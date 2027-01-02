---
from: self (6.preship)
repo: ehmpathy/rhachet-roles-bhrain
task: null
hazardous:
pointless:
bothersome:
---
# what is owed

🟡 this text will be public, and what is sent cannot be taken back. it names no private fact.

what happened: a commit of about 140 files was refused by the pre-commit timestamp check, which names one file per try. the file named was a test or a snapshot that already had an old log-dir name in it; the check flags the whole touched file, not only the lines the change added. four commits failed one after another, one file each, and each retry ran the whole hook again before the next file showed.

the layer that should have caught it: the pre-commit hook itself (`.husky/check.timestamps.sh`). it already walks every staged file, so it can list every file and line it refuses in one run, and say whether the stamp is one the change added or one that was already there.

a small idea, to be skepticized: print all offenders at once, grouped by file, and mark the lines the change added apart from the lines that were there before.
