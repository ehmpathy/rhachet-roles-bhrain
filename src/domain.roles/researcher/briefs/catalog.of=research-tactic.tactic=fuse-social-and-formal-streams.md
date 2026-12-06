# research tactic: fuse social and formal streams

## .what

for a question about effects in the world — *does X cause Y, how often, how does it present* — read two
streams on purpose, and let each do what it can:

| stream | gives | never gives |
|---|---|---|
| **social** — forums, threads, reviews, issue trackers | the shape and rank of real cases, their words, the misreads | a magnitude |
| **formal** — studies, references, vendor docs, specs | the magnitude, the mechanism | how it presents to a lay reader |

fuse them by a fixed rule:

- formal contradicts a social number → **formal wins on magnitude**
- formal is silent → keep the social signal, flagged **unstudied**
- a social link with no formal backing at all → down-weight that cause

## .the two directions, and the deconfound

- **forward**: of cases with X, how many show Y? **backtrack**: of cases with Y, how many had X? they
  are different quantities; compute and label each
- seek **"X alone"** cases — X with no rival cause present. a backtrack signal can collapse once each
  case is re-attributed: measured 33% raw → about 0 after
- **thin-n gate**: fewer than 3 "X alone" cases per cause, or no case each way (one with Y, one
  without) → widen the sources and run again; count the rounds

## .reach for it when

- the question is causal or attributional, and the formal literature is thin
- crowd reports are loud and you are tempted to quote their rate

## .source

distilled from `howto.research-effect-socials-and-formals`, `tactic.disentangle-exposure-causes`, and
`howto.disentangle-via-matrix` (role `diagnostician`) in `ehmpathy/rhachet-roles-mhedic`.
