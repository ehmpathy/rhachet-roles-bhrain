# F14 — a cleared wall dies with its session

## .the fork

the escalate brief told a probe to keep the human's clear with `browser.session set --from @storage`.
bhrowser stores that state in `.cache/browser.<session>/`. every stone then deletes that dir at
teardown, because the profile holds the cookies of every site the session saw. and each session is
per probe, so no later read could have reused it. the instruction did naught.

| option | what it costs |
|---|---|
| **a** drop the keep. the clear lives in the open window, and the resumed probe reads on in it | five probes on one walled host ask five clears |
| **b** keep one storage state per host, outside the per-probe profile, and load it into each new session | cookies for walled hosts persist on disk between probes and rounds — the risk the profile delete exists to stop |

## .taken, and why at the time

**a.** it removes a step that did naught and leaves the cookie stance as it was. **b** changes a
privacy choice the route already made, so it is the wisher's call.

what landed:
- the keep step and its `session set`/`get` lines are gone from the escalate brief and the reach brief
- the escalate brief says the cleared state lives in the window and dies with the session
- the headful rule's boundary row no longer cites `browser.session set`

## .rework

**clean.** **b** is one stored state per host and a load step at `browser.start`. no caller depends
on the dropped keep.

## .confidence — 75%

a dispatch with many probes against one captcha host (reddit, google) pays a clear per probe. a
wisher who runs such dispatches may prefer **b**, with the state under `.cache/`, which is gitignored.

## .verdict

open — for the council.
