# domain.term.choice.reason: look

## .etymology
"look" names the act a verdict must follow: a reviewer that did not look has no verdict to give. the rejected peers name a product of the act, never the act: `scan` implies a machine pass, `evidence` implies a proof offered to a judge, and `checklist` implies the rule list the reviewer was handed, never what it saw.

the guard reads "no look, no verdict": an empty verdict with no look is not counted.

## .disputes
### dispute: evidence  —  raised 2027-01-01  —  status: RESOLVED (distinct concept, kept in its own boundary)
- raised.by  = repo-rules reviewer, round i003
- claim      = `ReviewAskEvidence` and the `evidence` params of the retry operations use the forbidden synonym for `look`
- counter    = they name a different concept: the record of the facts of one ask that was sent and paid for (provider, generation id, output token count). it is a fact about the call, never about what the reviewer saw, so it is not a synonym of `look`
- resolution = `look` keeps the review-answer concept; the ask record keeps `evidence` as the word for a paid ask's facts. a contract that means what the reviewer saw says `look`, never `evidence`

## .evidence
- the defect (bhrain #972): a host that does not think answered a review with "0 blockers" in 17 and 19 output tokens, and the answer counted as an approval.
- the cure writes `look` first in the schema, so the reviewer writes what it saw before the verdict it rests on.
