# fulcrum F043 · achiever-keeps-its-asks-hook

- **fork**: keep the branch's drop of achiever's `onTalk` hook (`goal.triage.infer --when hook.onTalk`), or restore it to match `main`
- **taken**: restore. the `.gitignore` lines for `asks.inventory.jsonl` and `asks.coverage.jsonl` stay
- **why**:
  - no seed, fulcrum, or handoff of this route orders the drop (route grep for `achiever|asks|onTalk`: none); the change rode in the squashed commit `2fd061ee` with one pr-body line
  - the hook is achiever's only feed of asks: with it gone, `goal.triage.infer --when hook.onStop` has no ask to find uncovered, so the achiever's coverage goes silent in every consumer seat. that is a behavior change to a role this wish does not touch
  - the harm the drop may have cured, a tracked inventory with human words and times in it, the `.gitignore` lines already cure
- **rework**: clean — the hook is one 8-line block; the drop is one revert of it
- **confidence**: 70%. low because the drop may answer an order made outside this route that I cannot read
- **where**: `src/domain.roles/achiever/getAchieverRole.ts`; the pr body line "achiever drops the asks-inventory hook"
- **verdict**: open — the human may overturn it at review
