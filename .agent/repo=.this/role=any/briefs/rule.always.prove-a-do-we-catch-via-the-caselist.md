# rule.always.prove-a-do-we-catch-via-the-caselist

> **"do we catch this?" asked of an achiever excuse is an order to prove it by test: run before, answer, repair, run after. a guess from the regexes is no answer.**

the caselist: `src/domain.roles/achiever/templates/excuses.of.abdication.integration.test.ts` (`TEST_CASES`) over `excuses.of.abdication.yml`.

| step | act |
|---|---|
| 1. run before | add the pasted text as a row, with the labels you expect; run the caselist. the red rows and the received block are the true catch set |
| 2. answer | say which labels caught it and which shapes missed, from the run, never from a read of the regexes |
| 3. repair | widen the shape that should have caught it; add a clamp row for the paste. keep false hits low (a bare word earns a lookahead or a pair) |
| 4. run after | run the caselist again; every row green, the new row included |

| when… | then… |
|---|---|
| the human pastes a clone's words and asks "do we catch" | the paste is a row; run it before you reply |
| you cannot run the suite here | CI is the runner: push the row, read the received block, answer from it |
| the paste catches by a broad shape and misses the narrow one built for it | repair the narrow shape; the broad catch is luck |
| a repair would add a bare word that hits clean prose | pair it, or itemize it as a dream with the false-hit case |

test: **after the run, can you name each label that caught it, and the shape that missed?** no → you answered from a guess.

blocker: a "do we catch" answered with no run · a repair with no row that clamps it · a row added after the repair only.

⇒ see also: `rule.require.clamp-edge-cases` (ehmpathy/role=mechanic) · `rule.always.run-the-lever-the-refusal-names-as-yours`.
