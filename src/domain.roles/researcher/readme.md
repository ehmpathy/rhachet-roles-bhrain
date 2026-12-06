## 🔭 researcher

- **scale**: a question the repo cannot answer from what it holds
- **focus**: probe, absorb, remit — until the gaps close
- **maximizes**: coverage of the unknown, at the fewest probes

used to discover what is **not yet held**, so the librarian has knowledge to curate.

### the seam with the librarian

📚 and 🔭 are two faces of one knowledge practice, split on one question:

| role | operates on | the question |
|---|---|---|
| 📚 librarian | what the repo already holds | *"where does this belong, and how is it found?"* |
| 🔭 researcher | what the repo does not yet hold | *"what do we not know, and how do we find out?"* |

⇒ the handoff is the route's last phase — `briefs.curate` — where discovered knowledge becomes a
brief and the librarian's rules take over.

### the route — only when asked

most questions need no route: read the web through the browser and answer. `init.research` lays a
thought route with five phases, and it is heavy — run it only when a human asks for it
(`rule.forbid.unasked-research-routes`).

| phase | what happens |
|---|---|
| 1. `probes.aim` | formulate the questions — internal recall, then external search (in the browser), then blended |
| 2. `probes.emit` | dispatch parallel subagents, one per probe |
| 3. `probes.absorb` | synthesize the yields into kernels, then clusters, then **gaps** |
| 4. `probes.remit` | one supplemental probe per gap; iterate until returns diminish |
| 5. `briefs.curate` | externalize what was found into briefs — the librarian's handoff |

🟡 **phase 3's gap list is what earns the role.** a search that returns answers is a search; a
search that returns **what it still cannot answer** is research. the first pass never closes every
gap, so a researcher who stops there reports coverage it does not have.

### the web, through a real browser

every web read goes through `bhrowser` — the `playwright` role of `rhachet-roles-bhrowser`, an
optional peer — headfull, as a ghost, by default. the booted rules fire at the moments of a read, with or without
a route:

| the moment | the rule |
|---|---|
| a tool is reached for | `rule.always.reach-for-bhrowser` · `rule.forbid.websearch-and-webfetch` |
| the browser starts | `rule.require.headful-browser-for-web-search` |
| a captcha or block appears | `rule.always.escalate-bot-walls-headful-then-human` |
| *"X is not there"* is about to be written | `rule.always.enumerate-before-an-absence-claim` |
| a value is about to be cited off a page | `rule.forbid.render-artifacts-as-facts` |
| a citation is about to be written | `rule.require.cite-only-what-the-capture-shows` · `rule.require.cite-by-anchor` |
| a ratio or *"Nx cheaper"* is about to be written | `rule.always.settle-or-drop-the-headline` |
| `init.research` is reached for | `rule.forbid.unasked-research-routes` |

how to drive the browser is bhrowser's own role to teach. the setup — install, link, chromium, and
the three allowances — lives in `rule.always.reach-for-bhrowser`, booted with the role. a probe's teardown runs `rhx rmsafe`, a
skill of the ehmpathy `mechanic` role, so a researcher clone needs that role linked beside
`playwright`, or the cookie-bearing profile stays on disk.

### skills

| skill | purpose |
|---|---|
| `init.research` | lay a `.research/` route with the five phases above — only when a human asks |

```sh
npx rhachet run --repo bhrain --role researcher --skill init.research --name consensus-algorithms
```
