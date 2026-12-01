# fulcrum F057 · peer-subdomains-import-named-operations-as-contracts

- **fork**: peer review i002 r5 blocker.1 flags imports between peer `domain.operations/` subdomains (instinct, reflect, review, skepticism, route, transcript, claude/settingsHook) as scope leaks. either lift each shared operation to a common ancestor now, add a facade per subdomain, or keep the direct import of each named operation file
- **taken**: keep the direct import. a peer subdomain imports a named, exported operation file as its contract
- **why**:
  - read: `rhx grepsafe --pattern "from '@src/domain.operations/(review|goal|claude|transcript)/" --path src/domain.operations/route` returns 40 extant lines (e.g. `route/guard/partition/*` imports `review/partition/*`; `route/guard/getAllReviewerLevels.ts` imports `review/asErrorHeadline`). this grain predates the branch
  - follows: the rule's own example of a leak is a reach into a `../internal/` path. each file here is one exported operation, named for its contract, and barrels are forbidden (`rule.forbid.barrel-exports`), so the file is the contract surface
  - read: the `layerDirection` test enforces layer direction; domain.operations → domain.operations is a peer import, never an upward one
  - rivals: a lift now (rejected: `rule.prefer.most-common-denominator` lifts on proven reuse, and the reused primitives are caught as dreams per F052 and F055); a facade per subdomain (rejected: an index of forwarders is the barrel the repo forbids)
- **rework**: clean — a later lift moves files and rewrites import paths, no contract changes
- **confidence**: 85%. the reason for low: the reviewer may weigh the instinct→review trail imports (F055) as heavier than the route→review precedent
- **where**: `src/domain.operations/instinct/**`, `src/domain.operations/skepticism/**`, `src/domain.operations/reflect/**`
- **verdict**: open
