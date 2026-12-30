---
rework: clean
revoke: two-way
---
# F06 — in a dispute, one `no` settles the first three

- **the fork**: a dispute answers each of reachable, rational, relevant · or one `no` among them is enough, and a line never written is asked for only where none says `no`
- **taken, and why**: one is enough. a concern that is not relevant is not ours however reachable it is, so the other two would change no verdict. #957 asks "one of the first three `no`", and its own dispute examples write that one line alone
- **rework, and why**: clean. one filter in `getOneDisputeRefusal`
- **revoke, and why**: two-way. to ask for all three later is a new refusal, printed with its fix; no doc on disk is re-read
- **confidence, and why it is low**: 88%. the wish's text can be read as "each of the six is answered". settles it: the shepherd's read of `prove-each-disposition` beside this
- **where**: `src/domain.operations/route/guard/review/peer/proof/getOneDisputeRefusal.ts`, `hasFail`
- **verdict**: null. the shepherd read the code whole at e53e971 and asked no change
