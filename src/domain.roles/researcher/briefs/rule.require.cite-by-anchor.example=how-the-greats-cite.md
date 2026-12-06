# rule.require.cite-by-anchor — example: how the greats declare a citation

the evidence under `rule.require.cite-by-anchor`, and the rule's own shape at work. each claim cites
its source as `[anchor]`; the full entry — grade, url, location, capture, and the whole quote —
lives in the zoom,
[`rule.require.cite-by-anchor.example=how-the-greats-cite.citations.md`](./rule.require.cite-by-anchor.example=how-the-greats-cite.citations.md).

read through `bhrowser (headfull, ghost)` on 2026-12-06.

## .what the styles converge on

| practice | the greats | so we |
|---|---|---|
| a citation has two parts: a marker where the claim is made, and a full entry elsewhere | wikipedia: *"usually has two parts"* [wp-cite-two-parts]; chicago: *"a note … each time you use a source"* [owl-chicago-each-use] | inline `[anchor]`; the full entry in a `.citations.md` zoom |
| the inline marker is short — it names the place, not the whole source | *"without giving full details of the source"* [wp-cite-short] | the anchor, plus whatever words of the quote the sentence needs |
| one source, one name, reused | *"choosing a name to identify the inline citation"* [wp-cite-named] | one anchor per quote, cited as often as needed |
| the quote rides on the full entry | *"especially helpful when the cited text is long or dense"* [wp-cite-quote]; cs1 carries a `quote` field [wp-cs1-quote] | the zoom holds the full quote, verbatim |
| a quote names where in the source it sits | apa: *"including the page number (or other location information"* [apa-location] | an `at:` field — a section, page, or paragraph |
| the access date is when the page was checked to **support** the claim | *"not just be working, but to support the assertion being cited"* [wp-cs1-access-date] | `captured:` — the date, the tool and mode, the session |
| a live page can stop supporting its claim | cs1 marks it `deviated` [wp-cs1-deviated] | a recheck that no longer finds the quote marks the entry, never edits the quote |
| markdown has a native marker | github: *"Here is a simple footnote[^1]"* [gh-footnotes] | `[^anchor]` works within one file; across files, a link to the zoom's heading |
| a url can point at the quoted words themselves | *"link directly to specific text in a web page"* [mdn-text-fragments] | each url carries a `#:~:text=start,end` fragment |
| a fragment that no longer matches fails soft | *"the whole text fragment is ignored and the top of the document is linked"* [mdn-no-match] | the fragment is a convenience; the verbatim quote is the proof |

## .what we leave out

- a style's typography — italics, punctuation order, author-name inversion. the reader of a yield
  is a clone or an engineer, and the anchor plus the quote is what they check
- `ibid.` and numbered order. an anchor is stable under an edit; a number shifts, and *"ibid"* breaks
  the moment a sentence moves

## .gaps

- link rot was to be measured from the perma.cc study; both its pages held a cloudflare wall through
  a 60-second wait [perma-link-rot]. not shown to a human. no claim above rests on it
