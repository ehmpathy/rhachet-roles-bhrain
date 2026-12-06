# rule.forbid.render-artifacts-as-facts.example=vendor-price-compare

**2026-09-18 · `ahbode/svc-aether-auctions` ·
`.behavior/v2026_09_11.research-google-ai-lot-titles/compare.of=lens-scraper.md`**

a vendor comparison, sourced from live pages, shipped three false claims. a human caught all three
by smell — the price gap looked too large, and the sources looked unchecked — never by a re-derive.

## .what happened

| the claim | what was true | the rule it broke |
|---|---|---|
| *"vendor B's api schema is not reachable"* — six guessed paths 404'd, and `/llms.txt` held no mention | ten doc pages existed; `sitemap.xml` (1,338 urls) listed every one | `rule.always.enumerate-before-an-absence-claim` |
| *"vendor B is ~37x cheaper"* | a plan price (a quota the team would use 60% of) set against a metered rate | `rule.always.settle-or-drop-the-headline` — units |
| the rate itself, `Starts from $1/1k req` | the probe's own notes recorded that string beside four unrelated products on one nav. it was written down as a caveat, and the headline shipped anyway | `rule.forbid.render-artifacts-as-facts` — template · `rule.always.settle-or-drop-the-headline` — disconfirm, hedge |
| the true rate | tier cards inject after load, so the text read a bare `$`. five more sources were tried; the honest verdict was **unverifiable without a signup** | `rule.forbid.render-artifacts-as-facts` — not-rendered (applied correctly, on the second pass) |
| the transport form | generalized from the landing page's samples, not the reference docs | `rule.forbid.render-artifacts-as-facts` — promotional |

## .the cost

a published comparison carried a 37x headline that was neither a ratio nor a measured rate. it was
caught only because a human distrusted the size; each claim had a cheap check that went unrun, and
in the price case the disconfirm was already in the author's notes.

⇒ the class: `rule.forbid.render-artifacts-as-facts` · `rule.always.settle-or-drop-the-headline` ·
`rule.always.enumerate-before-an-absence-claim`.
