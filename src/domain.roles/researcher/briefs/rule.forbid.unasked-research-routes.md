# rule.forbid.unasked-research-routes

## .what

> **you are about to run `init.research` → stop, unless a human asked for a research route.**
> most questions want an answer, not a route. read the web through the browser and answer.

## .why — the route is heavy, and a question rarely earns it

`init.research` lays five phases: aim, parallel probes, three absorb passes, remit rounds, and a
curate step, each behind a guard. that is the right weight for a wide, open question a human wants
mapped — and far too much for the common case, a question with a findable answer.

| the ask | the move |
|---|---|
| a question — *"what does X do"*, *"which of A or B"*, *"is there a Y"* | answer it: `rule.always.reach-for-bhrowser`, then the read rules |
| a human asks for research, a route, or `init.research` by name | `init.research` |

⇒ **an unasked route spends the human's time and tokens on a ceremony they did not want**, and the
answer they did want arrives late. the read rules — headfull, walls, absences, citations — bind
either way; the route adds only phases and guards.

## .the cues — when → then

| when… | then… |
|---|---|
| a human asks a question | answer it through the browser. no route |
| the question is wide and you think a route would help | say so in your answer, and offer it. do not lay it |
| a human says *"research"*, *"a research route"*, or `init.research` | lay the route |

## .enforcement

- `init.research` run with no human ask for a route = **blocker**
- a route offered in place of an answer the browser could have found = **nitpick**

## .see also

- `rule.always.reach-for-bhrowser` — how every read reaches the web, route or no route
- `readme.md` — the five phases, for when a human does ask
