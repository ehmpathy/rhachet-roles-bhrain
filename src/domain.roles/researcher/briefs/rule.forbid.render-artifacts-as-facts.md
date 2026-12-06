# rule.forbid.render-artifacts-as-facts

## .what

> **you are about to cite a value off a page — a price, a quota, a metric, a capability → check
> that the page rendered a fact, not an artifact of how it renders.**

the page decides what it shows you. it renders for a marketing goal, injects values after load,
and repeats component defaults. three artifacts read as facts:

| the artifact | what you see | what it is |
|---|---|---|
| a **template** value | the same figure beside unrelated subjects | a component default |
| a **not-rendered** value | a bare `$`, an empty cell, a `—` | your read ran before the value arrived |
| a **promotional** sample | one code form, one plan, one latency | what the vendor wants you to adopt |

## .1 — a value identical across unrelated subjects is a template

a page that shows `Starts from $1/1k req` beside four different products shows its card's default,
not four prices.

⇒ before you cite a figure, ask: **does the same string sit beside subjects it should differ for?**
one more read settles it.

## .2 — an empty value is NOT-RENDERED, never ABSENT

price cards, metrics, and dashboards inject values after hydration. a bare `$` measures your wait,
not their content.

the recovery ladder, in order:

| rung | the move |
|---|---|
| 1 | wait for the specific element, never `networkidle` alone — in the playbook, type `locator: (selector: string) => { waitFor: () => Promise<void> }` on the page and `await input.page.locator('<the cell>').waitFor()` before the read |
| 2 | read the raw html: `rhx browser.snapshot html --session <name> --focused` |
| 3 | find the request that carries it: `rhx browser.snapshot network --session <name> --focused` |
| 4 | find a **static** surface that republishes it — docs, a marketplace listing, a pdf |
| 5 | report it **unverifiable from public pages** |

🟡 rung 5 is a finding. a number invented to fill the cell is not.

## .3 — a promotional page is a sample; a reference page is the census

a landing page shows the form the vendor wants you to adopt. the api reference shows what the api
accepts. generalize from the reference, never the landing page — for code forms, capability claims,
latency claims, and feature tables alike.

## .the cues — when → then

| when… | then… |
|---|---|
| 🔴 you are about to cite a price, a quota, or a metric off a page | is the same string beside unrelated subjects? |
| a value reads `$`, blank, `—`, or `0` where a value belongs | not rendered. climb the ladder; never write it absent |
| you would generalize *"the api takes X"* from a landing page | read the api reference |
| every rung fails | write *"unverifiable from public pages"*, with the rungs tried |

## .enforcement

- a figure cited that the page repeats beside unrelated subjects = **blocker**
- an empty or bare value written as an absence, or filled with a guess = **blocker**
- a contract claim generalized from a promotional page alone = **blocker**

## .see also

- `rule.forbid.render-artifacts-as-facts.example=vendor-price-compare.md` — one comparison that
  broke all three, and the headline rule beside them
- `rule.always.enumerate-before-an-absence-claim` — the peer for an absence
- `rule.always.settle-or-drop-the-headline` — what a doubtful figure may not become
