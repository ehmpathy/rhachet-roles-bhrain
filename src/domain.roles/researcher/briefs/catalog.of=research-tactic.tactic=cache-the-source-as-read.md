# research tactic: cache the source as read

## .what

save a copy of the primary source **as the browser read it**, committed beside the yield that cites
it — the rendered page and its text:

```
citations/<subject>.<source>.<yyyy-mm-dd>.html
citations/<subject>.<source>.<yyyy-mm-dd>.txt
```

## .reach for it when

- a human will act on the quote — a label dose, a contract term, a price, a regulatory duty
- the page is the kind that gets revised — a label, a policy, a pricing page, a living spec
- the yield must stay auditable after the live page moves

## .how

1. capture through the browser, never a fetch tool (`rule.forbid.websearch-and-webfetch`)
2. keep both forms: the `.html` proves the render, the `.txt` is what a reader greps
3. name it by subject, source, and the capture date
4. the `.citations.md` row points at the cached file beside its url

## .why

citations decay: urls change, pages are revised, labels are superseded. the cache proves **what the
source said when quoted** — which is the claim a citation makes.

## .the trap

a cache is a snapshot, not the truth today. for anything a human will act on, re-check the live page
before they act, and say which one you read.

## .source

distilled from `src/domain.roles/prescriber/briefs/citations/readme.md` in
`ehmpathy/rhachet-roles-mhedic`.
