# domain.term: lookless

term.chosen   = lookless
term.kind     = adj
term.boundary = review.look
term.synonyms.forbidden:
- unlooked
- blind

## .what
an answer with an empty verdict (no blocker, no nitpick), fewer counted look lines than `min(rulesCount, 2)`, and fewer than 256 output tokens. a look line counts by what it says: at least three words, and a line said again counts once; dots, a bare "ok" and one word are no line. a lookless answer is not counted: the lane asks once more, on the twin of its brain, and a second lookless answer is a `MalfunctionError`. an answer whose host reports 0 thought is asked again too, however well its look reads; its cause is recorded as `thoughtless`, apart from `lookless`.

## .refs
- src/domain.operations/review/isReviewAnswerLookless.ts
- src/domain.operations/review/getOneReviewLookLinesCounted.ts
- src/domain.operations/review/withLooklessBrainRetry.ts

## .reason
- `term=review.look.lookless._.choice.reason.md`
