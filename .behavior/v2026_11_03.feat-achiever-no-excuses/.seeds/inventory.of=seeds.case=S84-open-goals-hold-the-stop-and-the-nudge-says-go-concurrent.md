# S84 — open goals hold the stop, and the nudge says to go concurrent

## .said

> achieve.resilience.via.solution onStop should be mounted into your role. and also the goal.triage & goal.* hook to push you to drive open goals

> it should nudge them to see what they could do concurrently too, to achieve faster, instead of just 'await what runs then take your next act'

## .settled

- both resilience stop hooks and the triage stop hook are mounted for the role
- the triage stop holds on open goals (enqueued or inflight), not only on uncovered asks
- the nudge tells the clone to start at once each act that waits on no other, then act on the result
- a goal closes only with proof: a terminal status, and a gate that runs and passes

## .landed

- `rhachet init --hooks` mounts the three stop hooks · `getTriageState` gains open goals · the stop render lists each open goal with its outcome · the `idle` cure reads `while it runs, start each act that waits on no other; then act on its result` · goal `achiever-hooks-mounted-and-nudged`
