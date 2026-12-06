# rule.always.reach-for-bhrowser

## .what

> **every web read goes through `bhrowser` — a real browser, headfull as a ghost. the search, the
> page, the quote. `websearch` and `webfetch` are never the reach — and the yield names the tool
> and mode it used, per source.**

this rule holds whether or not a research route is laid. a one-off question from a human, with no
`init.research`, reaches the web the same way.

## .the start

```sh
rhx browser.start --mode headfull --as ghost --session <name>
```

- **headfull** — a real chromium with the fingerprint a human presents, so most bot walls never fire
- **ghost** — it renders on its own virtual screen, off every real one. no window lands in anyone's
  way, and no display is needed. `browser.display set --as shown` puts it on the human's screen when
  a wall needs them (`rule.always.escalate-bot-walls-headful-then-human`)

**how to drive it is bhrowser's to teach, not this rule's.** `rhachet-roles-bhrowser`, role
`playwright`, ships the `browser.*` skills and the briefs on how to use them — `browser.describe`,
`browser.snapshot`, `browser.action` with a playbook, `browser.stop`. read those; this rule adds only
what research needs on top.

## 🔴 .one session per probe, named before the start

bhrowser derives a session's debug port from a hash of the repo path and the session name. two live
sessions whose names hash alike share one browser, with no error (`ehmpathy/rhachet-roles-bhrowser#21`).
**the guard is the name.**

| the move | why |
|---|---|
| in a research route, use the names init stamped — `<prefix>-aim`, `<prefix>-v1-q<N>`, `<prefix>-v2-q<N>` | init drew the prefix so every name the route may open holds its own port |
| with no route, name the session `<topic>-v<yyyy_mm_dd>-q<N>`, e.g. `sqs-retry-v2026_10_12-q3` | a bare `probe-q3` or `ask` recurs in every route and every clone |
| never the shared `default` session, and never a call with `--session` omitted | `default` is every caller's tab. one action navigated it while a snapshot read another caller's focused tab — the snapshot failed its url check mid-read |
| before you quote a page, compare the host it landed on to the host you sent it to, a leading `www.` aside | another host is a wall if it is a consent, sign-in, or captcha page; else not yours to quote |
| the probe is done, or the human answered its wall | `rhx browser.stop --session <name>`, then `rhx rmsafe --path '.cache/browser.<name>' --recursive` — the profile holds the cookies of every site it saw |

## 🔴 .absent or broken → halt with the fix, never a fallback

the bhrowser peer is optional, so it may be absent. the setup is bhrowser's:

```sh
npm install --save-dev rhachet-roles-bhrowser@0.3          # pnpm: pnpm add -D rhachet-roles-bhrowser@0.3 playwright
npx rhachet roles link --repo bhrowser --role playwright   # an enrolled clone: rhx enroll --roles +playwright
npx playwright install chromium
```

any other start failure — a ghost with no `xvfb`, a host that denies chromium's sandbox — arrives as
bhrowser's own error, and that error names its fix. **halt, quote it, and name the fix.** a broken
browser is never a license to fall back to `websearch`.

🟡 **and the clone needs its allowances.** each read writes a playbook and runs a browser skill, and
each teardown runs `rmsafe`. the allowances a clone needs are `Edit(.play/temporary/**)`,
`Bash(rhx browser*)`, and `Bash(rhx rmsafe*)`; a prompt on any is a setup gap. keep `.play/temporary/`
and `.cache/` out of git.

## .why — the shallow failure is silent

a shallow tool does not error. it returns a result, so the yield reads complete when it is a sample:

| the tool | what it cannot see |
|---|---|
| `websearch` | the top slice of an index, never the set. a page that ranks 40th is invisible |
| `webfetch` | the pre-render of a JS-heavy source, and a model's summary in place of the words |
| a headless browser | the page a site serves to a bot — often a wall, a stub, or a different result set |

⇒ **an absence that reads as a completed check.** a headfull browser reads the page a human reads.

## .the cues — when → then

| when… | then… |
|---|---|
| you are about to look up anything on the web — a lead, a url, a term, an answer | 🔴 `rhx browser.start --mode headfull --as ghost`. the search runs in the browser too |
| you dispatch a probe subagent | it opens the session init stamped for its question — never a name of its own |
| you dispatch several | at most 5 windows open at once — a window held at a wall counts |
| a page loads | `rhx browser.snapshot --focused` before you assume what is on it |
| the page has expanders, tabs, *"show more"*, or a folded faq | open them before you read it as complete (`rule.always.enumerate-before-an-absence-claim`) |
| a captcha, *"blocked"*, or an interstitial appears | `rule.always.escalate-bot-walls-headful-then-human` |
| a value on the page is blank, `$`, or the same on every page | `rule.forbid.render-artifacts-as-facts` |
| the target is a pdf or a download, or the body text comes back empty | no read. never quote it, never infer an absence. the row is `unreachable, wall = pdf`, with its url |
| you cite what you read | `rule.require.cite-only-what-the-capture-shows` |
| you write a yield | name the tool **and mode** per source — `bhrowser (headfull, ghost)` |
| `rhx browser.start` fails | halt; quote the error and its fix. never fall back |

## .enforcement

- a web read through `websearch` or `webfetch`, for any purpose = **blocker**
  (`rule.forbid.websearch-and-webfetch`)
- a search run headless = **blocker** (`rule.require.headful-browser-for-web-search`)
- a yield that names no tool and mode per source = **blocker** — the depth is ungradeable
- an absent or broken browser answered with a fallback rather than a halt = **blocker**
- a page quoted from a host other than the one it was sent to, a wall page aside = **blocker**
- a session name of the probe's own where init stamped one, or a bare `probe-qN` = **blocker**
- a read on the shared `default` session, or with `--session` omitted = **blocker**
- a session left open, or its profile left on disk, after its probe settled = **nitpick**

## .see also

- 🔴 `rule.forbid.websearch-and-webfetch` — the negative peer
- `rule.require.headful-browser-for-web-search` · `rule.always.escalate-bot-walls-headful-then-human`
  · `rule.always.enumerate-before-an-absence-claim` · `rule.forbid.render-artifacts-as-facts` ·
  `rule.always.settle-or-drop-the-headline` · `rule.require.cite-only-what-the-capture-shows` — the
  moment-by-moment rules of a browser read
- `rhachet-roles-bhrowser`, role `playwright` (foreign) — how to drive the browser itself
- `readme.md` — the five-phase route these rules also fire inside
