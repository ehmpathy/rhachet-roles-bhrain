# rule.require.source-kind-can-carry-the-claim

## .what

> **you are about to write a claim, or its absence → first ask whether the KIND of source you read
> can carry that claim at all. a source can fail to hold an answer by construction, and that failure
> reads exactly like the answer being absent, or settled.**

each kind of claim has a kind of source that can hold it, and kinds that cannot:

| the claim | the kind that can carry it | the kind that cannot — and what it gives instead |
|---|---|---|
| a **rate**, a count, a frequency | a reference or professional source, with a denominator · the primary study | a consumer page: adjectives — *"common"*, *"rarely"* |
| what a document **holds** — a ruling, a spec, a terms page, a paper's finding | the document itself, read whole | N secondary write-ups of it, however many converge |
| the **scope** of a thing — what a policy covers, what a license permits | the operative document — the policy, its endorsements, the terms, the contract | a proof of existence — a certificate, a badge, a listing |
| a product's **performance** — accuracy, speed, price | an independent measurement | the vendor's own figure |
| how a thing **presents** in real lives — lay words, real misreads | a forum, a thread, its replies | 🔴 any rate at all. a self-selected crowd is a signal to verify, never a fact |

⇒ **when a claim is absent, the repair is almost never "read more". it is "read elsewhere."**

## .why — the measured cases

**one publisher, two editions, the same day.** MSD's professional edition of one topic yielded 8
distinct quantities, each with a primary citation. the consumer edition of the same topic, at a
sibling url prefix, yielded none of the eight — and read as complete. a route that landed on it would
have concluded the rates were unpublished.

**seven converging summaries, one unread footnote.** seven secondary write-ups of one appellate ruling
converged on its reach. all seven were wrong by omission: the opinion itself held *"the 2012 Order is
not at issue."* convergence among secondaries of one origin is one claim made seven times, never seven checks.

**a vendor figure against an independent one.** an OCR vendor stated 94.9% accuracy; independent
tests measured 63–88%, with 27.5% of the data absent.

## .the corollaries

### an adjective is not a small number

🔴 never convert *"rare"* to a figure, or rank it against `~2/100`. it has no denominator. carry it
**as** an adjective, and record that the number is owed by a change of source kind.

### a number travels with its denominator

one page may mix kinds freely — a lifetime rate, a rate conditional on a prior event, a rate among
those who presented to a clinic. the kind is invisible in the digit. ⇒ **a rate lifted without its
denominator is a rate destroyed**, and two rates of different denominators may never be compared.

### sources converge only by independent origin

a source **converges** on a claim only by its own path:

- one url cited seven times is **one** source
- a search snippet, or a capture that came back empty, is **no** source
- two editions of one publisher, one editorial board, are **one** source
- fifteen threads in one community are **one** sample, and a biased one
- seven write-ups that all trace to one press release are **one** source

⇒ before *"sources converge"* or *"widely reported"*, dedupe by url, then by origin.

### at least seven, by default

🔴 **a yield that makes claims about the world rests on at least 7 distinct sources, counted after
the dedupe above.** seven is the default floor; a padded seven — a snippet, a dead capture, a second
edition of one publisher — is not seven.

diverge only for a reason you state in the yield, beside the count:

| a good reason to go below seven | not a reason |
|---|---|
| the field truly holds fewer — one standard, one spec, one statute — and the yield says so | the search got slow |
| the question is one fact with one authoritative home, read whole | the first three converged |
| walls held the rest, each listed as a gap | seven felt like a lot |

⇒ the reason is checkable; *"enough"* is not. and the floor never licenses padding — a yield of four
real sources and a stated reason beats a yield of seven with three repeats.

## .the cues

| when… | then… |
|---|---|
| you are about to write *"no rate is published"* | did you read a reference-kind source? a consumer page cannot publish one |
| a publisher has a professional and a consumer edition | request the professional one explicitly; the default landing is often the other |
| you are about to state what a ruling, spec, paper, or terms page holds | read it whole. converging summaries are not a read |
| you hold a certificate, badge, or listing as proof of what something covers | read the operative document it stands for |
| you are about to cite a vendor's own accuracy, speed, or price | find an independent measurement, or name it as the vendor's claim |
| a forum or thread supports a claim | it is a signal to verify. read the replies, never the title alone |
| you are about to write *"sources converge"* or *"widely reported"* | dedupe by url, then by origin. count what is left |
| you are about to close a yield | count distinct sources after the dedupe. fewer than 7 → read more, or state why the field holds fewer |
| you are about to rank or compare two rates | check their denominators match |

## .enforcement

- an absence of a quantity concluded from a source kind that cannot publish one = **blocker**
- a claim about what a document holds, drawn from secondaries alone = **blocker**
- a scope claim drawn from a proof of existence = **blocker**
- a frequency adjective promoted to a number or a rank = **blocker**
- a rate without its denominator, or two rates of different denominators compared = **blocker**
- a crowd source cited as fact, or for a rate = **blocker**
- converge claimed across sources that share an origin = **blocker**
- a yield on fewer than 7 distinct sources with no stated reason to diverge = **blocker**
- a count padded with repeats, snippets, empty captures, or one publisher's twin editions = **blocker**
- a vendor's own figure cited without its source named as the vendor = **nitpick**

## .see also

- `rule.always.enumerate-before-an-absence-claim` — the structural half: the page or index hid it.
  this rule is the kind half: this source could never have held it
- `rule.require.excerpt-carries-the-qualifier` — the scope of what you quote, once the source is right
- `rule.forbid.render-artifacts-as-facts` — a figure the page shows that is not a fact at all
