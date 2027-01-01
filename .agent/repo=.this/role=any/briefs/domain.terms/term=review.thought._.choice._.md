# domain.term: thought

term.chosen   = thought
term.kind     = noun
term.boundary = review
term.synonyms.forbidden:
- effort
- deliberation
- rationale

## .what
the output tokens a host reports it spent on thought before its answer. a host that thinks but does not tell reports `null`, never zero.

## .refs
- src/domain.operations/review/asReviewThoughtOfAnswer.ts
- src/domain.objects/Reviewer/ReviewRunMetricsRealized.ts

## .reason
- `term=review.thought._.choice.reason.md`
