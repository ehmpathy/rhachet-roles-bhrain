# rule.forbid.websearch-and-webfetch

## .what

> **`websearch` and `webfetch` do not return a source. they return a MODEL'S SUMMARY of a source —
> and they return it in the shape a source would take. so neither is used, for any read.**

| the use | verdict |
|---|---|
| find a url, a name, a lead | 🔴 **forbidden** — search in `bhrowser` |
| confirm a term exists | 🔴 **forbidden** — search in `bhrowser` |
| quote it, cite it, or draw a conclusion from it | 🔴 **forbidden** |
| assert what a source says, or what **no** source says, on their output | 🔴 **forbidden** |

the positive peer, `rule.always.reach-for-bhrowser`, names the tool. this one says why the other
two are never the reach, not even for a lead.

## 🔴 .the pointer is not a safe use either

a pointer reads as harmless — you will fetch the real page after. it is not:

- **the set of leads is already filtered.** an index's results are cut for relevance to your query
  by a ranker you cannot inspect. a search that surfaces the wrong three sources produces a
  flawless yield about the wrong three sources, and the yield reports no such bound
- **`bhrowser` searches too.** it runs the query on a real results page, as a human reads it, so
  there is no lead a search api reaches that the browser cannot
- **a sanctioned side lane becomes the main lane.** a fallback allowed *"when the browser is
  unavailable"* is reached for whenever the browser is inconvenient

⇒ when `bhrowser` does not resolve, **the browser is not set up**. halt and name the setup fix
(`rule.always.reach-for-bhrowser`); do not search around it.

## .why — a paraphrase, returned in a quote's clothes

each tool interposes a lossy layer between you and the page, and **neither announces that it did**:

| tool | what it hands back | what it drops, silently |
|---|---|---|
| `websearch` | the **index's own snippet** — a window cut for relevance to your query | each passage outside that window, plus any rephrase the index applied |
| `webfetch` | a **model's answer to your prompt**, computed over the page | any detail the summarizer judged irrelevant — and it **adds** any detail the summarizer inferred |

⇒ **a summary that omits and a summary that invents are indistinguishable from a faithful read**,
because all three arrive in the same shape. that is `rule.forbid.failhide` at the evidence layer:
an absence that reads as a completed check.

🟡 **and the failure compounds downstream, which is what makes it worth a blocker.** a citation is
a promise the next reader inherits without a re-check
(`rule.always.reuse-pavement-before-improvise`). a paraphrase cited as a quote is therefore not one
defect — it is one defect per future reader, forever, and no one of them can see it.

## .the measured case — this repo, and it was a HUMAN paraphrase

**2026-08-30 · `rhachet-roles-bhrain` · `.agent/.cache/.../progress.2026-08-30.md`, round 10.** a
paraphrase of `ehmpathy/rhachet`'s determinism spectrum sat inside a **blockquote**, attributed to
a named upstream file. it propagated to **four briefs** before anyone fetched the source.

it had deleted one word — `mixed` — and that word carried the whole crystallization model. the
mental model it produced had to be corrected **separately, as if it were a new lesson**. it was the
same defect, surfaced twice.

⇒ that was **one** paraphrase, made **once**, by an author who believed they quoted.
**`websearch` and `webfetch` manufacture that artifact on every call**, and their output carries no
tell at all.

## .the cues — when → then

| when… | then… |
|---|---|
| you reach for `websearch` to find a lead, a url, a package name | 🔴 stop. `rhx browser.start --mode headfull --as ghost`, and search there |
| you reach for `webfetch` on a url you already hold | 🔴 stop. open it in the browser and snapshot it |
| a summary returns a clean, well-organized answer to your exact question | 🔴 that shape is the summarizer's, not the page's. the tidiness is the tell |
| you are about to write *"per `<source>`, X"* | did you read `<source>` in the browser, or a summary of it? only the first licenses that sentence |
| you cite a passage in a **blockquote** | 🔴 a blockquote is a claim of verbatim. the words must come off the page |
| `rhx browser.start` does not resolve | the browser is not set up. halt with the fix — never a fallback to search |

## .the test — forced articulation, before the citation lands

> **"did I read the page, or did I read an account of the page?"**

- you read the page → cite it
- you read an account → **open the page in the browser.** the account may be right, and you cannot tell
- you cannot answer → you have already lost the provenance. re-read

🟡 the question is answerable **at the moment of the call**, and near-unanswerable an hour later —
which is why it belongs on the cue list rather than in a review rubric.

## .the seam with its peer

| rule | what it says |
|---|---|
| `rule.always.reach-for-bhrowser` | **which tool** — the headfull browser, as a ghost, its start and its setup |
| **this rule** | **which tools not** — and why their output is never a source, not even a lead |

## .enforcement

- a `websearch` or `webfetch` call made for any read — lead, existence check, or evidence =
  **blocker**
- a quotation, a blockquote, or a `"per <source>"` claim built on their output = **blocker**
- an unset browser answered with a search fallback rather than a halt = **blocker**

## .see also

- `rule.always.reach-for-bhrowser` — the positive peer: the tool, its skills, its setup
- `rule.require.headful-browser-for-web-search` — the search runs headful, in the browser
- `rule.require.classify-the-yields-document-kind._.md` — the yield's shape is decided too
- `rule.forbid.failhide` (ehmpathy/mechanic) — the parent shape: an absence that reads as a pass
- `rule.always.reuse-pavement-before-improvise` (learner) — why a citation is a promise, and why a
  bad one costs every later reader
