# fulcrum F045 · instinct-state-lives-in-the-meter-dir

- **fork**: `instinct.of set --as enabled|disabled` records a state per instinct (vision `:413-417`); the vision names no path. either a file in `.meter/` (gitignored, local to the clone), a committed file beside the settings entry, or a field on the settings entry itself
- **taken**: `.meter/instinct.of.json`, keyed by role then slug, each `enabled` or `disabled`; an absent role or slug reads `disabled`
- **why**:
  - read: `.meter/.gitignore` holds `*`, and `git.commit.uses.jsonc` lives there, so a per-clone toggle already has a home here
  - the vision has a toggle flip per phase, by the human or the seat; a committed state would make each flip a diff in the pr
  - absent reads as disabled, so a fresh clone with a committed settings entry but no state asks no brain: the safe default the vision sets (`:417`)
  - rivals: a committed file (rejected: phase flips land in the pr); a field on the settings hook entry (rejected: rhachet's init rewrites settings, and a foreign key on an entry reads as drift in `getOneHookDeclaredState`)
- **rework**: clean — the read and the write sit in two leaves; a move of the path is one constant
- **confidence**: 75%. low because the vision says a repo enables an instinct "where doubt pays", which may mean a repo choice to share, not a clone choice
- **where**: `src/domain.operations/instinct/getOneInstinctsState.ts`, `setInstinctsState.ts`
- **verdict**: open
