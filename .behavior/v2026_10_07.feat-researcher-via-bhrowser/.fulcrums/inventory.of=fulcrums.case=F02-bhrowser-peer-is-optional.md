# F02 — the bhrowser peer is optional

## .the fork

- **A** a required peer: `"rhachet-roles-bhrowser": ">=0.1.0"` in `peerDependencies`
- **B** the same peer, marked `optional: true` in `peerDependenciesMeta`

## .taken — B, and why

most bhrain consumers enroll the driver, reviewer, or learner — never the researcher. bhrowser
pulls in a browser runtime (playwright). a required peer, under pnpm's default auto-install of
peers, would install a browser into every consumer that never researches. an optional peer still
declares the contract and the version range; the researcher-specific warn is carried by
`init.research` (F04) and the supply-gap rule (case 5).

## .rework — clean

one `peerDependenciesMeta` entry, added or removed.

## .confidence — 60%, and why low

the auto-install premise is half-checked: this machine runs pnpm 10.24.0 with
`auto-install-peers` unset, so the default governs — and that default (true, since pnpm 8) is
recalled, not fetched here. the wisher said *"make it a peer dep"* with no qualifier, and the sibling peer
(`rhachet-brains-openrouter`) is required, not optional. B trades the package manager's warn for
a lighter install; the wisher may prefer the louder contract.

## .verdict

upheld by the wisher, 2026-10-07 (seed S04): the bhrowser peer is optional.