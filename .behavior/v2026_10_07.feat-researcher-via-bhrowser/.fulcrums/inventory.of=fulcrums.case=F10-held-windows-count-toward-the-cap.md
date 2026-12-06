# F10 — a window held at a wall counts toward the 5-window cap, and the clone asks once all 5 are held

## .the fork

a probe held at a wall keeps its headful window open for the human. on a captcha-heavy search
engine, every probe of a round may end up held. two ways to bound what the human then faces:

| option | what it costs |
|---|---|
| a. held windows do not count; the clone asks once the whole dispatch settles | up to 30 windows on screen, and one 30-session ask |
| b. held windows count toward the 5; the clone asks as soon as all 5 are held | the dispatch pauses on walls; the human may be asked more than once per dispatch |

## .taken, and why at the time

**b.** the cap exists to protect the human's screen and focus, and a held window spends both,
exactly as a live one does. so one ask names at most five windows, and the rest of the dispatch
waits on the human, never on a guess. the cost is that the "one ask per dispatch" line becomes
"one ask per settle, or per five held".

## .rework

**clean.** one line in emit, one in remit, one in the wall brief, and the matching clamp.

## .confidence — 75%

the trade between more asks and fewer windows is the human's taste. a human at a big screen may
prefer one larger ask.

## .where

`templates/2.probes.emit.stone` · `templates/4.probes.remit.stone` ·
`rule.always.escalate-bot-walls-headful-then-human` · case 3 `[t3]`

## .verdict

open — for the council.
