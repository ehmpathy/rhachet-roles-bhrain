# seed S004 — the commander's five review comments on the vision

## .said

1. i dont like this noise propogated into the stdout. thats not progressive disclosure. also, look sounds like a termsmell. whats the foundation of what you want represented in look? is it just a verifier that it was seen? maybe `seen` ?
2. zero reason to pollute this internal detail toplevel for everyone
3. this reads so strangely. maybe `the brain answered with naught seen` ?
4. also, why is it one big runon? use a treestruct
5. yeah, does this just mean we need to ask rhachet-brains-openrouter to pick a different brain supplier for example? and cant we just enforce the output via json schema ? wouldnt that eliminate this possibility too? doesnt openrouter already ban hosts that dont conform to the schemas when asked ?

## .settled

the field is `seen`, and `unseen` names an answer that shows none. the lane stdout carries no seen line; the count stays in the run record. the error reads "the brain answered with naught seen", as a treestruct. the json schema already rides with `require_parameters: true`; the host that missed answered inside the schema, so the schema alone does not close it, and the guard stays.

## .landed

| where | what |
|---|---|
| `src/**` | `look` renamed `seen`, `lookless` renamed `unseen` |
| `genReviewOutputStdout.ts` | the seen line is gone from the lane stdout |
| `asBilledAskRetryLine.ts`, `ReviewUnseenError.ts` | the error is a treestruct, worded "naught seen" |
| `1.vision.yield.md` | the prior vision is copied to `.archive/1.vision.yield.1.md`; the text follows the shipped shapes |
