# F08 — init draws port-distinct session names; a round caps at 30 questions, 5 live

## .the fork

bhrowser 0.1.0 hashes a session name onto one of 778 debug ports, and two names on one port share
one browser in silence. a stop from either closes both. three ways to guard against it:

| option | what it costs |
|---|---|
| a. a probe checks `browser.describe` after start | proves naught: an adopted neighbor that is still blank reads the same as a fresh browser |
| b. `init.research` stamps a session prefix, salted until every name the route may open holds its own port | a cap on names: aim, plus q1–q30 in each of v1 and v2. a TS copy of bhrowser's formula, clamped against the installed skill |
| c. wait for bhrowser#21 | parallel probes read each other's pages until it ships |

## .taken, and why at the time

**b**, plus a landed-url check per playbook for collisions with browsers outside the route. b is the
only one of the three that prevents the collision rather than tries to detect it. the clamp
(`asBrowserCdpPort.integration.test.ts`) turns red the day bhrowser changes its formula.

the caps:

- 30 questions per round fits the research rounds this repo has run, and keeps the salt draw
  cheap: about 10 tries for 61 names
- 5 live headful windows bounds the focus and memory the dispatch takes from the human's screen

## .rework

**clean.** each cap is one constant (`PROBE_QUESTIONS_PER_ROUND_MAX`) plus one stone line. once
bhrowser#21 lands, the draw collapses to the unsalted dir name.

## .confidence — 80%

the mechanism is sure; the caps are guesses. a wish with more than 30 questions would hit the cap,
and 5 windows may be too many on a laptop or too few on a big screen.

## .where

`src/domain.operations/research/init/{asBrowserCdpPort,getAllProbeSessionNames,getOneProbeSessionPrefix}.ts`
· `templates/{1.2,2,4}*.stone` · `rule.always.reach-for-bhrowser`

## .verdict

open — for the council.
