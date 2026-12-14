# F16 — no separate miner; the reply cross and `rhx tune.excuses` are the miner

## .the fork

- (a) a `--mine` mode on `reflect.on.patterns` that proposes new regexes
- (b) a separate miner skill
- (c) no miner: `--then-human` finds the turns the human was angry at, `rhx tune.excuses` runs
  the cross and reports recall, and a brain reads the misses and writes the regex

## .taken: (c)

- the hard step is judgment: which missed turn is an excuse shape, which is noise, and what
  general phrase covers it without over-fire. a tool that faked that step would be confidently
  wrong at scale
- the deterministic steps are already tools: the cross (`--then-human`), the recall count, the
  precision sample, and the clamp suite
- the loop is a brief (`howto.tune-the-excuse-detectors`) plus a skill (`rhx tune.excuses`): the
  concept and the capacity, paired

## .rework: clean

if a miner earns its keep later, it is a new verb beside the cross; naught is built on its absence

## .risk: none

read-only over local transcripts

## .confidence: 80%

- two tune rounds ran on this loop: strict recall 60% → 81%, do-it recall 81% → 100%
- below 93%: a miner might still pay once the misses thin out and each round finds fewer

## .where

- `.agent/repo=.this/role=any/skills/tune.excuses.sh`
- `src/domain.roles/achiever/briefs/howto.tune-the-excuse-detectors.md`
- S37 (the miner was left open)
