# rule.require.price-every-guard

> **a guard that runs on every call has a price, and the change that adds it states the price. a new hook, check, or stop rule names its cost in the same change: wall and cpu per run, and how often it fires.**

a guard is any hook, check, or stop rule: a thing that runs on a seat's turn to refuse, nudge, or measure. each one is cheap alone. a seat pays the sum, on every call, and no single guard looks like the defect.

## .the law

| the act | owes, in the same change |
|---|---|
| add a hook, check, or stop rule | its cost: wall ms and cpu ms per run, measured, and how often it fires (per tool call, per stop, per prompt, per boot) |
| cure a correction with a new check | the check's budget line: its declared `timeout` in the role's hook declaration (e.g. `timeout: 'PT5S'` in `get<Role>Role.ts`), plus its event and its filter, before the cure counts as landed |
| widen a guard, or drop its filter | the new cost, against the same line |
| keep a guard whose cost passes its line | repair it at its cause (a filter, a cache, one process in place of many), or retire it. a raised line needs its reason and its date |

the figure is measured, never guessed: time the hook command over N runs on a recorded stdin payload of each event it fires on (wall ms and cpu ms per run, median and max), and state the table in the change. the declared `timeout` is the line; the dispatch cuts a run that passes it, so a run cut by its own timeout has lost its verdict. a cost stated as "cheap" is no cost.

## .the test

> **can the reader of this change name what the guard costs a seat per call, and where its budget line sits?**

no → the guard is unpriced. measure it, write the line, then land it.

## .why a correction is the sharp case

a correction asks for a new check, and a new check runs forever. a cure that adds a check and no budget line trades one defect for a slower seat. a correction is cured at its class (`rule.always.cure-a-correction-at-its-class`): the class cure names its cost, so the next cure sees what the sum already holds.

## .enforcement

- a new hook, check, or stop rule with no stated cost = **blocker**
- a correction cured by a new check with no declared `timeout` as its budget line = **blocker**
- a figure over its line, kept with no repair and no reason = **blocker**
- a cost stated with no measure behind it = **nitpick**

peer: `rule.always.cure-a-correction-at-its-class.md` · the case: `rule.require.price-every-guard.example=one-call-one-stop-2026-11-17.md`

---

written by human + beaver 🦫
