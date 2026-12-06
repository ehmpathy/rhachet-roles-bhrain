# rule.require.cite-only-what-the-capture-shows

## .what

> **you are about to cite a source → cite only what the browser captured, and grade the citation by
> what it holds: ✅ a verbatim quote, or ☑️ metadata only.**

`rule.forbid.websearch-and-webfetch` says the words must come from the browser. this rule says the
citation may hold no more than the words did.

## .the two grades

| grade | the citation holds | it may carry |
|---|---|---|
| ✅ quote | the words, copied from the publisher's own page as the browser captured it | the quote, and the fields the page showed |
| ☑️ metadata | title, author, date, doi, venue — read off an index or a publisher page, no body text | those fields. **never a quote** |

## .the moves

- **a field the capture lacks stays blank.** a page with no author and no date is cited with
  neither, however sure memory is. a field filled from memory is a fabricated citation that reads as
  a fetched one
- **a paywalled origin: metadata from the index, words from an open source that converges.** cite the
  origin ☑️ by title and doi; take the quote from an open primary that argues the same, and cite it ✅
  on its own row
- **a publisher page is metadata, not text.** a landing page past its bot wall often holds the
  abstract and none of the claim. a cleared wall is not a captured quote
- **name the capture per citation** — the url the browser landed on and the session that read it —
  so each quote traces to what the browser saw
- **grade a draft as a draft.** an internet-draft or a preprint is cited as one, never as the
  standard or the paper it may become
- **a verbatim quote that trips a local word hook is retried unchanged.** never paraphrase a quote
  to pass a hook — a reworded quote is a fabricated one

## .the cues — when → then

| when… | then… |
|---|---|
| you write a citation field the capture did not show | 🔴 stop. leave it blank |
| the source is paywalled | ☑️ the origin by title; ✅ the words from an open source that converges |
| you cleared a wall and landed on a publisher page | check the page holds the words before you quote it |
| a hook blocks a quote | retry it verbatim. never reword it |
| the source is a draft | cite it as a draft |

## .enforcement

- a citation field absent from the capture = **blocker**
- a quote on a ☑️ citation = **blocker**
- a quote reworded to pass a hook = **blocker**
- a draft cited as a final standard = **nitpick**

## .see also

- `rule.forbid.websearch-and-webfetch` — the words come from the browser
- `rule.forbid.render-artifacts-as-facts` — the value on a page may be the template's, not the fact
- `rule.always.escalate-bot-walls-headful-then-human` — a wall cleared is a page reached, not a quote
