# research tactic: keep a source ledger

## .what

the moment a source is met, give it a verdict and the reason, and record how the browser got on with
it. one entry per source, kept where the next question will look:

```
inventory.of=sources.case=trust.<slug>.md
inventory.of=sources.case=signal.<slug>.md
inventory.of=sources.case=avoid.<slug>.md
```

| verdict | means | example |
|---|---|---|
| `trust` | cite it for what its kind can carry | a regulator's site, peer-reviewed full text, an official spec |
| `signal` | read it for language and leads; never cite it for a fact or a rate | a forum, a subreddit, a review site |
| `avoid` | do not cite | a derivative aggregator, a promotional page posed as reference, a site that blocks every read |

each entry holds: the verdict · **why** (its kind, its evidence, its bias) · the retrieval note —
`ok` · `blocked` · `nav-only` · `pdf-only` · `edition split` (e.g. a professional and a consumer
prefix that hold different content).

## .reach for it when

- the same publishers recur across questions in one domain
- a source wasted a read — a wall, a shell page, a consumer edition — and the next session would
  waste it again
- you catch yourself re-judging a site you have judged before

## .why

a trust judgment made once should never be re-derived. the retrieval note matters as much as the
verdict: *"this site serves a nav shell to the browser; read its pdf instead"* saves the next session
the whole failed read.

## .the trap

a ledger entry with a label and no reason is a rumor. and `avoid` is never a verdict on a claim, only
on a source — a claim an avoided source makes may still be true, and owes a trusted source to stand.

## .source

distilled from `rule.require.source-inventory` and the `inventory.of=sources.case=*` entries in
`ehmpathy/rhachet-roles-mhedic`.
