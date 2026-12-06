# rule.forbid.spray-and-pray-urls

## .what

> **you are about to open a url → it must have come from a page you already read, the site's own
> index, a search result, or the human. never build one from a plausible slug, never transplant a
> pattern that worked elsewhere, never try variants to see which one lands.**

a url is **harvested** when someone handed it to you:

| the source | what it is |
|---|---|
| a link on a page you read | what a human would click |
| `robots.txt` → its `Sitemap:` lines, `/sitemap.xml`, `/sitemap_index.xml` | the author's own index of every real page |
| a search results page you read | the engine handed it over |
| the question, or a citation you are asked to check | the human or the source handed it over |

a url is **sprayed** when you made it up: `/insurance/`, `/faq/`, `/pricing/` tried blind; a `/v2/`
swapped for `/v3/`; a slug guessed from a page title.

## .why — the ACCESS hazard

a guessed url that misses is the signature of a crawler.

a human on a website requests almost no dead paths. they arrive by click, so every path is one the
site just handed them. a burst of 404s is a trace no human session produces, and it is the cleanest
automation tell a server has:

```
a human session:   click → click → click         0 dead requests
a spray session:   /revival/    404
                   /reinstate/  404
                   /renewal/    404               3 dead requests in 30 seconds
```

that second trace reads exactly like path enumeration — what a hostile scanner does. **the site
does not know your intent, only your trace.**

🔴 **the penalty lands on the human, not the tool.** the browser drives a session the human owns, so
to the server the researcher IS that human. a portal that bans automation suspends the account, and
the account may be one the human cannot afford to lose:

> "The Division of Corporations strictly prohibits mining data… Use of automated tools in any form
> may result in the suspension of your access to utilize this service."
> — Delaware Division of Corporations, eCorp portal terms (pulled 2026-09-13)

⇒ a guessed slug on a filing portal trades a ten-second walk of the nav for a risk to the very
account that must make the filing — a risk taken on the human's behalf, without their knowledge.

## .why — it is also wrong, and rude

- **it misses the real page.** a site keeps its carrier list at
  `/patient-resources/insurance-and-billing/`; no guessed suffix holds that path. the sitemap does
- **a soft-404 lies.** a guess that renders the homepage under a 200 reads as a real page
- **each miss is a request the server answers, logs, and serves for naught.** a walk of the nav
  costs one or two real loads and yields a correct url; a guess costs N and yields one that is
  probably wrong. a good guest does not knock on doors to learn which exist

## .how — discover, then filter

1. **the index** — `robots.txt`, then `/sitemap.xml`; follow one level of sitemap index. these
   well-known paths are the one sanctioned exception: a site publishes them for clients to read,
   and any polite client asks for them
2. **the nav** — the links of the page you landed on, one hop deep
3. **filter the discovered set** by path intent (`/insur|coverage|billing/`). never append a guess
4. **both empty** → that is a result. record the site as flat or unreachable, never a licence to guess

| when… | then… |
|---|---|
| you are about to type a path no page showed you | 🔴 stop. that is a guess. read the nav or the sitemap |
| a url pattern from another site has a "likely" twin here | the pattern is not this site's. discover it here |
| a guess 404'd and you reach for a second variant | 🔴 the sharpest cue. one miss is a slip; two is a scan |
| a harvested link 404s | the site handed you a dead link. note it; do not try its neighbours |
| the site sits behind a login the human owns | 🔴 the account is the stake. walk the nav, every time |
| the index and the nav both come back empty | record it. do not guess |

## .the test

> **did every url this read opened come from a page it read, the site's index, a search result, or
> the human?**

yes → honest discovery · no → spray-and-pray.

## .enforcement

- a request to a path no read page, site index, search result, or human supplied = **blocker**
- a second variant tried after a guessed path 404'd = **blocker**
- discovery from only one of the index or the nav, when both were reachable = **nitpick**

## .see also

- `rule.always.enumerate-before-an-absence-claim` — the correctness half: a guessed 404 proves the
  path wrong, never the page absent. this rule forbids the guess before it is made
- `rule.always.escalate-bot-walls-headful-then-human` — a burst of guesses summons the wall a
  headfull start would have avoided
