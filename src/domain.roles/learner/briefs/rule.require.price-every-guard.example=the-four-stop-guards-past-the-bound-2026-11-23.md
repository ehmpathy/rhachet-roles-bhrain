# rule.require.price-every-guard.example=the-four-stop-guards-past-the-bound-2026-11-23

## .what happened
on 2026-11-23, in uladkasach/nheuron, seat nheuron.direction.rhachet-accelerate, the hook-time ledger (`rhx director.hook.ledger get --slowest`, 24h window) showed four onStop guards that charge the seat more than the bound they enforce on verbs:

| hook | runs | median ms | max ms |
|---|---|---|---|
| director.stop.seated.sh | 124 | 5570 | 67016 |
| dispatcher.radio-queue | 123 | 1454 | 198058 |
| driver.route-drive | 124 | 1320 | 106697 |
| wake.stop.guard.sh | 126 | 3958 | 35717 (cut at 34001, verdict lost) |

the same seat met the foreground guard, which refuses any verb whose median wall passes 60s. so the seat is refused a 63s verb at call time, then waits up to 198s at a stop on guards no one priced by their max.

## .the cost
each stop paid the slowest guard's wall; one guard was cut by its own timeout and lost its verdict. the medians looked cheap and the maxes went unread, so no hooks.yml line caught them.

## .the lesson
price a guard by its max and its rate, not its median: a stop pays the slowest run. a guard that enforces a wall bound on others carries its own line under the same bound.

## .cure
goal `stop-hooks-under-60s` on this seat (due 2026-11-23): one subagent per guard cuts its slow read via skill.land.

parent: `rule.require.price-every-guard.md`
