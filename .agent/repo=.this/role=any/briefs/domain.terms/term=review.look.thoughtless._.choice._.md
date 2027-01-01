# domain.term: thoughtless

term.chosen   = thoughtless
term.kind     = adj
term.boundary = review.look
term.synonyms.forbidden:
- reasonless

## .what
an answer with an empty verdict whose host reports 0 thought. it is asked once more, on the twin, even where its look reads well, since a host that did not think may approve with no look. an answer that named a concern is never thoughtless: it found one. a null thought is unreported, never zero. the cause of that re-ask is `thoughtless`; the other cause is `lookless`.

## .refs
- src/domain.operations/review/isReviewAnswerThoughtless.ts
- src/domain.operations/review/withLooklessBrainRetry.ts

## .reason
- `term=review.look.thoughtless._.choice.reason.md`
