# domain.term: look

term.chosen   = look
term.kind     = noun
term.boundary = review
term.synonyms.forbidden:
- scan
- evidence
- checklist

## .what
the part of a review answer that says what the reviewer checked and what it saw, one line per rule file that bears on the target. it is written before the verdict, so a host that writes its verdict first has already looked.

## .refs
- src/domain.operations/review/schemaOfReviewOutput.ts
- src/domain.operations/review/isReviewAnswerLookless.ts

## .reason
- `term=review.look._.choice.reason.md`
