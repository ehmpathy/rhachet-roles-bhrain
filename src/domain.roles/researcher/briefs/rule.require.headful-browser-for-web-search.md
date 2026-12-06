# rule.require.headful-browser-for-web-search

## .what

> **you are about to run a search, or read a source site → start the browser HEADFUL.**

```sh
rhx browser.start --mode HEADFUL --session v2026_10_12.sqs-retry-v1-q3
```

`--mode` is required by `browser.start`, so the choice is always made. this rule says which one.

## .why — a headless search fails as a silent absence

a headless chrome carries a bot fingerprint: a `webdriver` flag, a `HeadlessChrome` user agent, a
canvas that renders no gpu. search engines and source sites see it on sight and answer with a
captcha, a stub page, an empty result list, or a block.

| what the site served | what a headless read records |
|---|---|
| a captcha | a page with no results |
| an empty result list, served to a bot | *"no hits"* |
| a stub page | a page that reads thin |

⇒ **zero hits from a headless search measure the bot filter, not the field.** that is the same
silent absence `rule.always.reach-for-bhrowser` names, one layer down: the browser was used, and
the browser was the bot.

a headful browser opens a real window, renders on a real gpu, and presents the fingerprint a human
presents. most walls never fire.

## .the cues — when → then

| when… | then… |
|---|---|
| you are about to search, on any engine | 🔴 `--mode HEADFUL` |
| you are about to read a source site — docs, a forum, a vendor page, a help center | `--mode HEADFUL` |
| a search returns zero hits | `rhx browser.snapshot --focused` first. a captcha or a block is a wall, not an empty field |
| a session was started headless and a page reads thin | restart it: `rhx browser.start --mode HEADFUL --session <name> --refresh` |
| you are about to start, and both `$DISPLAY` and `$WAYLAND_DISPLAY` are empty — the box has no display | start HEADLESS from the first call, **label each such source headless in the yield**, and send any wall straight to the last rung of `rule.always.escalate-bot-walls-headful-then-human`. a headful start there only fails twice first |
| with a display set, HEADFUL fails with *"failed to get ws endpoint from CDP"* | chromium did not answer in ~3s: a slow launch or a crash. retry once with `--refresh` |
| it fails again | halt and report it — chromium cannot start, and headless would hide that. (any other start error is a setup gap: `rule.always.reach-for-bhrowser`) |

## .the boundary

| a violation | not a violation |
|---|---|
| a headless search where a display was present | a headless read on a box with no display, labelled headless per source |
| an empty headless result cited as evidence with no snapshot | a headless read where the box has no display, its wall listed unreachable |

## .enforcement

- a search or source read run HEADLESS where a display was present = **blocker**
- an empty or thin result taken as evidence with no snapshot of what the page showed = **blocker**
- a headless read in a yield with no `headless` label on the source = **blocker**

## .see also

- `rule.always.reach-for-bhrowser` — the parent: every web read goes through the browser
- `rule.always.escalate-bot-walls-headful-then-human` — what to do when a wall fires anyway
- `rule.always.enumerate-before-an-absence-claim` — the absence a zero-hit search tempts you to write
- `stealth/ref.antibot-escalation` (foreign — `rhachet-roles-bhrowser`, role `playwright`) — the
  detection signals headful defeats
