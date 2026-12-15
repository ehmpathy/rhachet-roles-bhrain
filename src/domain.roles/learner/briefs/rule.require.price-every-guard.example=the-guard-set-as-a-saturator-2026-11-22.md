# rule.require.price-every-guard.example=the-guard-set-as-a-saturator-2026-11-22

- date: 2026-11-22
- repo: uladkasach/nheuron
- seat: nheuron.direction.rhachet-efficiency (director)
- read: `rhx director.hook.ledger get`, 24h window

## .what happened

the laptop read load 40-49 of 12. the guard set of one director seat, over 24h:

| hook | runs | p95 | cpu sum |
|---|---|---|---|
| director.report.check.sh | 16 | 60.8s | 16.3s |
| director.stop.dispatch.sh | 71 | 2.4s | 179.7s |
| director.pretool.guard.sh | 489 | 1.7s | 149.6s |
| director.guards | 490 | 1.6s | 126.2s |

about 40 stop hooks run per reply. one stop check alone held a reply a full minute at its p95. the read verbs pay the same tax: `director.shiptree` ran a 119s median wall over its last 7 runs, so the foreground guard refused it and it ran in the background; its fleet.asks read cut at 25s, so the bar it printed held asks 36m stale.

## .the cost

the guards meant to catch load are a saturator on the box they guard. high load refused every subagent of this seat, so 18 director tool cures stayed unseated past their hour. their cures were mostly more guards.

the notices compound it: the heartbeat sent 18 goal-miss notices one minute after a bulk re-hour of the same goals. each notice owed a progress line, a check run, and a disposal before the guard let any other tool run. a guard that reads a stale view of the record it guards bills a second pass for work already done.

## .the lesson

a correction cured by a new check adds cpu on every call of every seat. price it before it lands. the lever on a saturated box is subtraction: merge guards into one process, cache verdicts, retire a guard that has never fired.

parent: `rule.require.price-every-guard.md`
