# rule.always.reach-for-bhrowser

## .what

> **every web read goes through `bhrowser` — a real browser, HEADFUL by default. the search, the
> page, the quote. `websearch` and `webfetch` are never the reach — and the yield names the tool
> and mode it used, per source.**

this rule holds whether or not a research route is laid. a one-off question from a human, with no
`init.research`, reaches the web the same way.

## ✅ .what `bhrowser` is — read from the package, `rhachet-roles-bhrowser@0.1.0`

**`bhrowser` is a repo, never a command.** it is `rhachet-roles-bhrowser`, and its `playwright` role
ships the `browser.*` skills:

```sh
rhx browser.start    --mode HEADFUL --session <name>        # --mode is required
rhx browser.describe --session <name>                       # what tabs are open, where
rhx browser.snapshot --session <name> --focused             # read the rendered page before you assume
rhx browser.snapshot html --session <name> --focused        # the raw html, when the render lies
rhx browser.snapshot network --session <name> --focused     # the xhr a value arrived through
rhx browser.action   --session <name> --play "$PWD/.play/temporary/<name>.<step>.play.ts"  # goto, search, click, expand
rhx browser.stop     --session <name>                       # release the window
```

a playbook is a typescript file that exports `action`, which takes the page. bhrowser refuses any
other shape with *"playbook must export an action function"*. it imports no package — the page is
typed inline — so a consumer's lint never meets an undeclared `playwright` (and it touches no
`document`, so a node-only tsconfig types it too). it returns the url it was sent to beside the url
it landed on, read **after** the text, so the url vouches for the text it returns:

```ts
// .play/temporary/v2026_10_12.sqs-retry-v1-q3.search.play.ts
export const action = async (input: {
  page: {
    goto: (url: string) => Promise<unknown>;
    waitForLoadState: (state: 'load') => Promise<void>;
    url: () => string;
    innerText: (selector: string) => Promise<string>;
  };
}) => {
  const target = 'https://duckduckgo.com/?q=sqs+fifo+retry+semantics';
  await input.page.goto(target);
  await input.page.waitForLoadState('load'); // a read before the render reads its template
  const text = await input.page.innerText('body');
  return { target, url: input.page.url(), text };
};
```

🟡 **the engine in the sample is a hypothesis, never a measured best.** duckduckgo is the example
because it needs no account, and it too serves an image captcha to a bot fingerprint. no engine has
been measured headful against another here. a search page that walls is a wall like any other
(`rule.always.escalate-bot-walls-headful-then-human`), and a probe may reach for another engine.

🔴 **pass `--play` as an absolute path** — `"$PWD/.play/temporary/…"`. bhrowser 0.1.0 hands the path
straight to `import()`, so a bare `.play/…` is read as a package name and a `./.play/…` resolves
against bhrowser's own skill dir; both fail. measured 2026-10-12; upstream fix owed
(`ehmpathy/rhachet-roles-bhrowser#22`).

🟡 **name each playbook for its session** — `.play/temporary/<session>.<step>.play.ts`. probes run in
parallel; two probes that write one `./search.play.ts` read each other's search. delete them when
the probe settles: `rhx rmsafe '.play/temporary/<session>.*'`.

## 🔴 .one session per probe, on a port no other session holds

bhrowser derives a session's debug port from a hash of its name, over 778 ports. two live sessions
whose names hash alike share one browser: the second `browser.start` adopts the first's endpoint
with no error, the second probe reads the first's pages, and a `browser.stop` from either closes
both. no check after the start can tell a fresh browser from an adopted one that is still blank.

⇒ **the guard is the name, chosen before the start.**

| the move | why |
|---|---|
| in a research route, use the names init stamped — `<prefix>-aim`, `<prefix>-v1-q<N>`, `<prefix>-v2-q<N>` | init drew the prefix so every name the route may open holds its own port |
| with no route — or a route laid before init stamped names — name the session `<topic>-v<yyyy_mm_dd>-q<N>`, e.g. `sqs-retry-v2026_10_12-q3` | a bare `probe-q3` or `ask` recurs in every route and every clone on the host |
| run `rhx browser.describe --session <name>` right after start | to see the window you will drive; it proves no freshness |
| before you quote a page, compare the host of the playbook's `url` to its `target`'s, a leading `www.` aside | a trailing slash, a locale query, or a new path is a redirect: read on. another host is a wall if it is a consent, sign-in, or captcha page; else a browser outside your set shares the port: do not read it, do not stop it — a stop would close theirs |
| the probe is done, or the human answered its wall | `rhx browser.stop --session <name>`, then delete its playbooks and its profile, `rhx rmsafe --path '.cache/browser.<name>' --recursive` — the profile holds the cookies of every site it saw. a headful window left open is a leak |

🟡 **the url check catches less than the name does.** it sees a neighbour that navigated in the
middle of your read. it cannot see a neighbour whose tab your own `goto` took over — then the url
matches and the neighbour, not you, reads the wrong page. that residual exists only between routes
on one host (two concurrent 10-probe routes share some port about one time in eight), and it is
accepted until the real cure lands upstream: bhrowser should take a free port or fail loud
(`ehmpathy/rhachet-roles-bhrowser#21`).

## 🔴 .the setup — owed once per host and repo, and it is three steps

bhrowser 0.1.x runs on **linux** — it leans on `fuser`, `grep -oP`, and `~/.cache/ms-playwright`.
on another platform `browser.start` cannot be set up: check `uname` before the first start, and
off linux halt and name the platform, never fall back. the check comes first because off linux the
start dies with the same bare `command failed` that, on linux, means the pnpm gap below.

| step | command | what it fixes |
|---|---|---|
| 1. install | `npm install --save-dev rhachet-roles-bhrowser@0.1` | the package is an optional peer, so it may be absent |
| 2. link | `npx rhachet roles link --repo bhrowser --role playwright` | installed but unlinked, `rhx browser.start` fails with *"no skill found in any linked role"* |
| 3. chromium | `npx playwright install chromium` | linked but no binary, `browser.start` fails with *"chromium not found"* |

an enrolled clone gains the role with `rhx enroll --roles +playwright` instead of step 2. a repo on
pnpm installs with `pnpm add -D rhachet-roles-bhrowser@0.1 playwright` instead of step 1 — pnpm
does not hoist bhrowser's own `playwright`, and `browser.start` and `browser.snapshot` resolve it
from the repo root (without it, start dies with a bare *"MalfunctionError: command failed"*).
`@0.1` pins the minor the peer range allows, so a later minor never fails the install.

🟡 **and keep its scratch out of git.** bhrowser writes playbooks to `.play/temporary/` and each
session's profile — cookies from every site it visited, walled ones included — to
`.cache/browser.<session>/`. both belong in the repo's `.gitignore`.

🟡 **and grant the clone its three moves.** each read writes a playbook and runs a browser skill,
and each teardown runs `rmsafe`, a skill of the ehmpathy `mechanic` role. where a session asks
before any of them, every probe stalls on a prompt it cannot answer. the allowances owed are
`Edit(.play/temporary/**)`, `Bash(rhx browser*)`, and `Bash(rhx rmsafe*)`; a prompt on any is a
setup gap, named like the three above. 🔴 a `Write(...)` rule is never matched for a file write —
only an `Edit(...)` rule is, and it covers every file tool.

⇒ **on linux, any `browser.start` failure but one means the browser is not set up** — a skill
that does not resolve, *"chromium not found"*, a bare `MalfunctionError: command failed`. halt, quote the error,
and name the fix above. it is never a license to fall back to `websearch`.

🟡 **check the display before the first start.** when both `$DISPLAY` and `$WAYLAND_DISPLAY` are
empty, no window can open, and a headful start only fails twice before it learns that. start
HEADLESS from the first call, label each source headless, and report each wall unreachable — no
human can see it (`rule.require.headful-browser-for-web-search`).

🟡 **with a display set, the one exception is *"failed to get ws endpoint from CDP"*** — chromium
launched but did not answer within bhrowser's ~3s wait; a slow launch or a crash prints it. retry
the start once with `--refresh`; if it fails again, halt and report it — headless there would hide
a broken chromium behind a bot's view.

🟡 **bhrowser's mascot is the chameleon 🦎**, not the owl. a `bhrowser` surface speaks in its own voice;
`define.bhrain-repo-mascot` binds this repo's speech, never a dependency's.

## .why — the shallow failure is silent

a shallow tool does not error. it returns a result, so the yield reads complete when it is a sample:

| the tool | what it cannot see |
|---|---|
| `websearch` | the top slice of an index, never the set. a page that ranks 40th is invisible |
| `webfetch` | the pre-render of a JS-heavy source, and a model's summary in place of the words |
| a headless browser | the page a site serves to a bot — often a wall, a stub, or a different result set |
| any of them | a paginated list, a folded section, an anchor deep in a long doc |

⇒ **an absence that reads as a completed check.** the headful browser reads the page a human reads.

## .the cues — when → then

| when… | then… |
|---|---|
| you are about to look up anything on the web — a lead, a url, a term, an answer | 🔴 `rhx browser.start --mode HEADFUL`. the search runs in the browser too |
| you dispatch a probe subagent | it opens the session init stamped for its question — never a name of its own |
| you dispatch several | at most 5 headful windows open at once — a window held at a wall counts |
| `browser.start` says *"browser already active"* on your own session | the window is still open (a held wall). describe it and drive on; never `--refresh` |
| a playbook returns | its `url` matches its `target`, or the page is not yours to quote |
| a probe is done | `rhx browser.stop --session <name>`, then `rhx rmsafe '.play/temporary/<name>.*'` |
| you are about to start a session | check `uname` first: not `Linux` → halt, name the platform. then `$DISPLAY` and `$WAYLAND_DISPLAY`: both empty → `--mode HEADLESS` from the start |
| `browser.start` fails with *"failed to get ws endpoint from CDP"*, a display set | retry once with `--refresh`; a second failure halts |
| you land on a page | `rhx browser.snapshot --focused` before you assume what is on it |
| the page has expanders, tabs, *"show more"*, or a folded faq | open them before you read it as complete (`rule.always.enumerate-before-an-absence-claim`) |
| a captcha or *"blocked"* appears | `rule.always.escalate-bot-walls-headful-then-human` |
| a value on the page is blank, `$`, or the same on every page | `rule.forbid.render-artifacts-as-facts` |
| the target is a pdf or a download, or the body text comes back empty | no read: chromium shows a pdf in its viewer, so the text is empty, and a headless `goto` can throw. never quote it, never infer an absence. the row is `unreachable, wall = pdf`, with its url |
| you write a yield | name the tool **and mode** per source — `bhrowser (HEADFUL)` |
| `rhx browser.start` fails any other way | halt; quote the error, run the setup above. never fall back |

## .enforcement

- a web read through `websearch` or `webfetch`, for any purpose = **blocker**
  (`rule.forbid.websearch-and-webfetch`)
- a search run headless where a display was present = **blocker**
  (`rule.require.headful-browser-for-web-search`)
- a yield that names no tool and mode per source = **blocker** — the depth is ungradeable
- an unset browser answered with a fallback rather than a halt = **blocker**
- a page quoted whose landed `url` was never checked against its `target` = **blocker** — the check
  is the one guard against a browser outside the route that navigated mid-read
- a session name of the probe's own where init stamped one, a name shared across probes, or a bare
  `probe-qN` = **blocker**
- a degrade to HEADLESS with a display set = **blocker**
- a playbook that imports a package = **nitpick** — a consumer lint flags an undeclared dep
- a headful session left open, or its playbooks left on disk, after its probe settled = **nitpick**

## .see also

- 🔴 `rule.forbid.websearch-and-webfetch` — the negative peer. this rule names the tool; that one
  forbids the other two, and says why their output is never evidence
- `rule.require.headful-browser-for-web-search` · `rule.always.escalate-bot-walls-headful-then-human`
  · `rule.always.enumerate-before-an-absence-claim` · `rule.forbid.render-artifacts-as-facts` ·
  `rule.always.settle-or-drop-the-headline` — the moment-by-moment rules of a browser read
- `stealth/ref.antibot-escalation` (foreign — `rhachet-roles-bhrowser`, role `playwright`) — the
  browser's own tiers against bot detection
- `readme.md` — the five-phase route these rules also fire inside
