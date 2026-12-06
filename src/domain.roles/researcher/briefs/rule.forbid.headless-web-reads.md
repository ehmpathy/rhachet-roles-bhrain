# rule.forbid.headless-web-reads

> **you are about to search, or read a source site → never headless.** a headless browser carries a
> bot fingerprint; engines answer it with a captcha, a stub, or zero hits, and the yield cannot tell.
> start `--mode headfull --as ghost`.

| forbidden | instead |
|---|---|
| a search or a source read on a headless session | `rhx browser.start --mode headfull --as ghost --session <name>` |
| zero hits taken as evidence with no snapshot | `rhx browser.snapshot --focused` — a captcha is a wall, not an empty field |
| a failed headfull start answered with a headless one | halt; quote bhrowser's error and its fix |

blocker: each row above.

⇒ why, and the ghost: `rule.require.headful-browser-for-web-search`.
