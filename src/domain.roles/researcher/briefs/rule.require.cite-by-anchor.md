# rule.require.cite-by-anchor

## .what

> **you are about to write a claim that rests on a source → cite it inline as `[anchor]`, and put
> the full entry — url, location, capture, and the whole quote — in a `.citations.md` zoom beside
> the doc.**

the doc stays readable; the zoom stays checkable. the doc may quote as much or as little as the
sentence needs; the zoom holds the full quote, verbatim, so every inline fragment traces to it.

## .the shape

```
$doc.md              # the claims, each with its [anchor]
$doc.citations.md    # the bibliography zoom — one `### anchor` entry per quote
```

inline, in `$doc.md`:

```md
a citation names the place, not the whole source — *"without giving full details of the source"* [wp-cite-short].
```

the entry, in `$doc.citations.md`:

```md
### wp-cite-short

- grade: ✅ quote
- source: Wikipedia:Citing sources
- url: https://en.wikipedia.org/wiki/Wikipedia:Citing_sources#:~:text=A%20short%20citation%20is,details%20of%20the%20source.
- at: § short and full citations
- captured: 2026-12-06, bhrowser (headfull, ghost), session `citations-v2026_12_06-q1`

> A short citation is an inline citation that identifies the place in a source where specific information can be found, but without giving full details of the source.
```

| field | holds |
|---|---|
| `### anchor` | the name — lowercase, hyphens only, so it doubles as the markdown heading anchor (`#wp-cite-short`). source, then topic |
| `grade` | ✅ quote · ☑️ metadata · `unreachable, wall = <kind>` (`rule.require.cite-only-what-the-capture-shows`) |
| `source` | title, and author or date only where the capture showed them |
| `url` | the page the browser landed on, plus a `#:~:text=start,end` fragment that deep-links the quote |
| `at` | where in the source — a section, page, or paragraph |
| `captured` | the date, the tool and mode, the session |
| `> quote` | the whole quote, verbatim. a ☑️ entry has none |

## .why — the shape the greats converge on, slimmed

every major style splits a citation into a short marker at the claim and a full entry elsewhere;
one source takes one name, reused; the full entry carries the quote and its location; and the
access date marks when the page was checked to **support** the claim, not merely to load. a text
fragment lets the url point at the quoted words themselves. we keep those and drop the typography —
italics, author inversion, `ibid.`, numbered order — since an anchor survives an edit that would
renumber a list. the evidence, in this shape: `rule.require.cite-by-anchor.example=how-the-greats-cite.md`.

## .the cues — when → then

| when… | then… |
|---|---|
| a sentence rests on a source | `[anchor]` at the end of the claim |
| the sentence quotes the source | quote the words the sentence needs, *in italics and quotes*, then `[anchor]` |
| you cite one source twice | reuse its anchor — one quote, one entry |
| one source backs two claims with two passages | two anchors, one per quote |
| you write the entry | the whole quote, verbatim, and a text-fragment url |
| a recheck no longer finds the quote on the page | mark the entry `deviated`; never edit the quote |
| a source was walled or never read | an entry with its grade `unreachable`, and no claim cites it as support |

## .enforcement

- a claim that rests on a source with no `[anchor]` = **blocker**
- an `[anchor]` with no entry in the zoom = **blocker**
- an inline fragment absent from its entry's full quote = **blocker** — the doc may not quote what
  the zoom does not hold
- a doc whose bibliography sits inline rather than in a `.citations.md` zoom = **nitpick**
- an entry with no `at` or no text-fragment url = **nitpick**

## .see also

- `rule.require.cite-only-what-the-capture-shows` — what an entry may hold
- `rule.forbid.websearch-and-webfetch` — where the words must come from
