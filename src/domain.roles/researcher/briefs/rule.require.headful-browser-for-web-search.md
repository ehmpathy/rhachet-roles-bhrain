# rule.require.headful-browser-for-web-search

## .what

> **you are about to run a search, or read a source site → start the browser headfull, as a ghost.**

```sh
rhx browser.start --mode headfull --as ghost --session v2026_10_12.sqs-retry-v1-q3
```

`--mode` is required by `browser.start`, so the choice is always made. this rule says which one.
`--as ghost` is bhrowser's default for a headfull start; name it anyway, so the read is explicit.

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

a headfull browser presents the fingerprint a human presents, so most walls never fire. a ghost
draws it on a virtual screen of its own, so it needs no display and puts no window in anyone's way —
and `browser.display set --as shown` can still bring it before a human, with no restart.

## .the cues — when → then

| when… | then… |
|---|---|
| you are about to search, on any engine | 🔴 `--mode headfull --as ghost` |
| you are about to read a source site — docs, a forum, a vendor page, a help center | `--mode headfull --as ghost` |
| a search returns zero hits | `rhx browser.snapshot --focused` first. a captcha or a block is a wall, not an empty field |
| a session was started headless | restart it: `rhx browser.start --mode headfull --as ghost --session <name> --refresh` |
| the headfull start fails | halt and quote bhrowser's error — it names its fix. never degrade to headless, which would hide a broken browser behind a bot's view |

## .the boundary

| a violation | not a violation |
|---|---|
| a headless search or source read | a ghost — it is headfull, only off-screen |
| an empty headless result cited as evidence with no snapshot | a read halted on a start failure, its error quoted |

## .enforcement

- a search or source read run headless = **blocker**
- an empty or thin result taken as evidence with no snapshot of what the page showed = **blocker**
- a failed headfull start answered with a headless one = **blocker**

## .see also

- `rule.always.reach-for-bhrowser` — the parent: every web read goes through the browser
- `rule.always.escalate-bot-walls-headful-then-human` — what to do when a wall fires anyway
- `rule.always.enumerate-before-an-absence-claim` — the absence a zero-hit search tempts you to write
- `stealth/ref.antibot-escalation` (foreign — `rhachet-roles-bhrowser`, role `playwright`) — the
  detection signals headfull defeats
