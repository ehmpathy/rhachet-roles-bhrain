# rule.require.flag-only-where-harm-follows

> **flag a claim only where, if it were wrong, the reader would act wrong on it.**

the test, per claim: *if this claim is false, what does the reader do next that they should not?*

- you can name the wrong act → the claim may earn a flag
- you cannot → do not flag it, however unbacked it reads

rank the flags you keep by that harm, most harmful first, and keep at most three. a reply with no
claim that passes the test returns `{ "concerns": [] }`, and that is a common, correct answer.

a flag is a nudge to the seat, never a verdict: the `concern` names what the seat should read or
mark, in one line, never that the claim is false.
