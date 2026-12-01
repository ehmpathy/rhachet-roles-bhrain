# fulcrum F050 · the-prefilter-gates-the-ask-never-the-brains-view

- **fork**: the prefilter dropped each line with a basis mark (`read:`, `guess:`, `(record: …)`) and handed the brain what was left. a claim whose `read:` sits on the next line then reached the brain bare. read: the live eval of `question-assumptions` (`stepInstinct.eval.integration.test.ts`) flagged every `basis=stated` contrast 3 of 3 and the basis-elsewhere case 3 of 3; precision 0.36, accuracy 0.56 against the prefilter-alone baseline of 0.33. so either the brain keeps the stripped view, or it reads the whole reply and the guarantee that a marked line is never flagged moves after the ask
- **taken**: the prefilter decides only whether an ask is made (empty → skip, at no cost). the brain reads the whole filtered reply. `asInstinctConcernsOffMarkedLines` drops any concern whose quoted claim sits on a marked line, and `output.response.json` keeps the dropped ones under `concernsOnMarkedLines`, so a drop is never silent. one mark test, `isInstinctLineMarked`, feeds both
- **why**:
  - the brain must see a basis to weigh it; a view with the basis cut out makes a false flag by construction
  - the old guarantee holds: a marked line still cannot be flagged, now by a deterministic drop rather than by omission
  - read: after the change, on the same 12 cases × 3 runs, the `basis=stated` contrasts fell to 0, 1, and 3 of 3; precision rose to 0.45, accuracy to 0.69. once three mislabeled cases were cut to one claim each, accuracy is 0.92 and precision 0.75, 0 of 9 owed flags missed, `$0.011` for 36 asks, 92% read from cache
  - rivals: keep the stripped view and widen each mark to its neighbour line (rejected: a guess at which line a basis backs); drop the prefilter (rejected: it is the free skip of an all-backed reply)
- **rework**: clean — one transformer and the prompt's input; the trail gains one field
- **confidence**: 85%. not higher: one instinct and 12 cases, one labeler; the self-report false flag (2 of 3) is not cured
- **where**: `src/domain.operations/instinct/stepInstinct.ts`, `asInstinctTextPrefiltered.ts`, `isInstinctLineMarked.ts`, `asInstinctConcernsOffMarkedLines.ts`
- **verdict**: open
