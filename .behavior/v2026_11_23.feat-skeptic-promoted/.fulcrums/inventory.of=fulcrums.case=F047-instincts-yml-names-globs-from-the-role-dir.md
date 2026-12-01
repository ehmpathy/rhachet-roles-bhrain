# fulcrum F047 · instincts-yml-names-globs-from-the-role-dir

- **fork**: the vision has `instincts.yml` declare its entries "as `rubrics.yml` declares rubrics" (`:395`). read: `src/domain.roles/learner/briefs/reviews/rubrics.yml` names each rule from the repo root (`.agent/repo=bhrain/role=learner/briefs/…`). either copy that, or name each glob from the role dir and prefix the role link at run time
- **taken**: from the role dir (`briefs/instincts/judge/*.md`); `asInstinctGlobsOfRole` prefixes the link `getOneInstinctsOfRole` found
- **why**:
  - a root path bakes the link name (`repo=bhrain`) into the role's own file, so the file reads wrong in any repo that links the role under another name, and in this repo's own `src/` tree where no link exists
  - the run already finds the link, since the hook guards on it, so the prefix costs no new read
  - rivals: root paths as `rubrics.yml` does (rejected above); globs relative to `instincts.yml`'s own dir (rejected: one more base to explain, and `briefs/` leads every other path a role names)
- **rework**: clean — one transformer and the yml's paths
- **confidence**: 80%. low because a reader who knows `rubrics.yml` will expect the same base, and the two now differ
- **where**: `asInstinctGlobsOfRole.ts`, `skeptic/briefs/instincts/instincts.yml`
- **verdict**: open
