# rule.always.escalate-bot-walls-headful-then-human

## .what

> **a page answers with a captcha, *"blocked"*, *"Just a moment..."*, or a `/sorry` url → escalate:
> headful, then the human, and only then unreachable. never an absence. never a fabricated cite.**

a bot wall is a request for a human, not a verdict on the field.

## .the ladder

| rung | the move | who acts |
|---|---|---|
| 1. headful | was the session headless? `rhx browser.start --mode HEADFUL --session <name> --refresh`, and re-read | the probe |
| 2. the human | the wall persists headful. leave the window open and ask the human to clear it | the probe reports; the clone asks; the human clicks |
| 3. unreachable | no window can reach a human — no display, a display the human cannot see, or no human. record the source **unreachable, wall = `<kind>`**, and list it as a gap | the probe |

the tiers against detection itself — stealth patches, real viewport, a saved session — are the
browser's own: `stealth/ref.antibot-escalation` (foreign — `rhachet-roles-bhrowser`, role
`playwright`). this rule adds what is the researcher's: who asks, how often, and what the yield may
say.

## 🔴 .a probe subagent cannot reach the human — so it reports, and the clone asks

a probe runs as a subagent. it has no channel to the terminal. so at rung 2 it does **not** stop
its browser. it reads what else it can, then returns a **wall report** to the clone:

| field | example |
|---|---|
| session | `v2026_10_12.sqs-retry-v1-q7` — still open, the captcha on screen |
| url | `https://www.reddit.com/r/...` |
| wall kind | `captcha` · `block` · `interstitial` |
| stall point | what the gather had read, and what it still needed |

the clone asks the human **once**, every open session listed with its url and wall kind — so the
human can tell five like captchas apart — and says where the windows are. it
asks when the dispatch settles, or sooner, once every window the dispatch may hold open (5) is held
at a wall and naught else can run. a held window counts toward that cap until it closes. so the
human never faces more than five at once. on the human's go, each walled probe is re-dispatched
with its wall report, and it resumes in the window the human just cleared.

🔴 **a resumed probe never starts its browser again.** the session is still open — that is the
whole point of the hold. so it skips `browser.start` and runs `browser.describe`. a start on a
live session fails with *"browser already active"*: on your own session that means *proceed*,
never *not set up*, and never `--refresh`, which would kill the window the human just cleared.

🔴 **how the ask holds depends on whether a route drives the clone:**

| the clone… | the ask is… | why |
|---|---|---|
| drives a route (`rhx route.drive`) | a halt — `rhx route.stone.set --stone <stone> --as blocked`, with the sessions and windows as the ask | a stop hook re-emits the stone and a reminder nudges it on; only a halt stands still. a human click is a grant the clone cannot make, so the halt is legitimate |
| answers a one-off, no route | the end of its turn | naught pushes past a turn's end |

⇒ either way, the clone does not proceed past the ask, and never writes the wall off as
unreachable while the human may still clear it.

🟡 **the halt takes two steps.** write the ask into `$route/blocker/<stone>.md`, then run the
`--as blocked` command. its first call is a challenge that asks for that file; run it once more to
record the halt. a clone that reads the challenge as a refusal, or takes its hint to try
`--as passed`, has walked past the wall. on the human's go, continue the stone: the next `--as`
the clone sets lifts the halt.

🟡 **the cleared state lives in the open window, and dies with the session.** the resumed probe
reads on in that same window, so it needs no `browser.session set`. once the read settles, the
teardown deletes the session's profile — the cookies of every site it saw — so a clear is never
carried to another probe. five probes on one walled host ask five clears; that is the price of the
deleted profile.

🔴 **a wall that still stands after the human's go is no second ask.** the clear did not take, or
the window was gone and a fresh one met the wall again. record the source **unreachable, wall =
`<kind>`**, with its url, and move on. one ask per wall, never a loop.

## .who closes the window

a held window belongs to the wall, and the wall closes in one of two ways. either way, the probe
that owns the session stops it:

| the human… | then… |
|---|---|
| cleared it | finish the read in the same window, then `rhx browser.stop --session <name>` |
| declined, or cannot reach it | `rhx browser.stop --session <name>`; the source goes unreachable, wall = `<kind>`, a gap |

🟡 **a later round names its sessions afresh** (`…-v2-q7`), so a v1 window still held at a wall
never blocks a v2 probe with *"browser already active"*. and `--refresh` is for rung 1 on your own
session only — it kills whatever holds that session's port.

## .why — the old reflex surrenders, and then it lies

| the old reflex | what ships |
|---|---|
| captcha → *"blocked"* → move on | a gap that a click would have closed |
| captcha → *"no community discussion found"* | 🔴 an absence claim from a page that showed naught |
| captcha → a cite to satisfy the yield's shape | 🔴 a fabricated source |

walls seen in the field, all served to a headless datacenter fingerprint: reddit *"blocked by
network security"*, google `/sorry/index`, duckduckgo's image captcha, cloudflare
*"Just a moment..."*. headful clears most of them; an image captcha is human-only by design, and a
human clears it in seconds.

## .the cues — when → then

| when… | then… |
|---|---|
| the snapshot shows a captcha, a block, or an interstitial | name it as a wall in the read. it is not content |
| the session was headless | rung 1: restart HEADFUL with `--refresh` |
| you are a probe and the wall persists headful | rung 2: leave the session open, return a wall report. do not stop the browser |
| you are the clone and wall reports arrive | ask the human once, every session listed — when the dispatch settles, or when all 5 windows are held |
| you are a re-dispatched probe after the human's go | skip `browser.start`; `browser.describe` the session as it stands |
| `browser.start` says *"browser already active"* on your own session | the window is still open. proceed — never `--refresh`, never *"not set up"* |
| you drive a route and are about to ask | the ask is `--as blocked` on the stone — never a re-arrive, never a pass |
| the human is away | the ask stands; the research waits. naught times out, naught is guessed |
| the human cleared or declined the wall | the probe that owns the session stops it, once the read is done |
| the wall still stands after the human's go | 🔴 no second ask. unreachable, wall = `<kind>`, with its url |
| no display, or the window is out of the human's reach | rung 3: unreachable, wall = `<kind>`, a gap |
| you are about to write an absence, or a cite, from a walled source | 🔴 stop. a walled source yields neither |

## .enforcement

- an absence claim drawn from a walled page = **blocker**
- a citation of a source the yield could not read past its wall = **blocker**
- a wall marked unreachable while rung 1 or rung 2 was still available = **blocker**
- in a driven route, a wall ask that is not a `--as blocked` halt = **blocker** — the stop hook and
  the reminder push the clone past it
- a resumed probe that ran `--refresh`, or halted as *"not set up"*, on its own live session =
  **blocker** — it closes or abandons the window the human cleared
- a probe that stopped its walled session before it reported = **nitpick** — the human must re-open it
- a clone that asked the human once per wall rather than once per dispatch = **nitpick**
- a second ask for a wall the human was already asked to clear = **nitpick** — it is unreachable now
- a walled window left open after the human cleared or declined it = **nitpick**

## .see also

- `rule.require.headful-browser-for-web-search` — rung 1, taken up front, prevents most walls
- `rule.always.enumerate-before-an-absence-claim` — why a walled page licenses no absence
- `rule.always.reach-for-bhrowser` — the parent: every web read goes through the browser
- `stealth/ref.antibot-escalation` (foreign — `rhachet-roles-bhrowser`, role `playwright`)
