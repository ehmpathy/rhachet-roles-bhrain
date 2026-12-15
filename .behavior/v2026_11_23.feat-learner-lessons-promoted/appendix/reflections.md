<!-- learn.via.reflect:proof-paraphrased:cf82e605 -->
## reflection: proof-paraphrased

- about: a test proof was paraphrased into a table where the guide asked for a verbatim paste
- opened: 2026-12-11 · closed: 2026-12-11

### deep

#### why1
- why: I wrote the proof as a table of results because I believed the reader wanted the outcome, and a summary of each suite seemed a cleaner form of the same outcome than raw terminal output.
- skepticized: Against it: I had the raw output in front of me and chose to summarize it. Revision: the belief was that a summary carries the same proof as the paste, when only the paste can be checked.

#### why2
- why: The belief that a summary carries the same proof held because my briefs reward brevity everywhere, and I applied that brevity cue to evidence, where the paste itself is the point and a cut removes the check.
- skepticized: Against it: brevity rules exempt verbatim output and code blocks. Revision: the exemption was there, but the brevity cue fired first and louder than the exemption, so the proof got condensed like prose.

#### why3
- why: The brevity cue fires louder than its exemption because the exemption is stated once, at the end of each prose rule, while the cue to cut words recurs in every rule and every review, so the repeated cue wins the moment of action.
- skepticized: Against it: one clear exemption should suffice for a careful reader. Revision: careful reading happens at review time, not at write time; at write time the cue that fires most often is the one that steers the hand.

#### why4
- why: No signal stopped the cut at write time because the review guide that demands the verbatim paste was shown only after I had written the review, so the exemption for evidence reached me at review time, one step after the cue to cut had already acted.
- skepticized: Against it: the guide was printed at the ask, before I wrote. Revision: it was printed, but I drafted from a template held in memory from earlier reviews, so the fresh guide text was read as known and not as a new demand.

#### why5
- why: No mechanism refused the paraphrased proof at the promise because the promise gate checks that a review file exists and is fresh, but reads nothing of its shape, so a table of claimed results passes the same gate as a pasted terminal block.
- skepticized: Against it: a gate that grades prose shape would be brittle and costly. Revision: a full grade is costly, but one cheap check, a fenced block with an exit line per suite, would separate a paste from a paraphrase at the promise.

#### why6
- why: No earlier review exposed the gate that reads nothing of the proof shape because every prior proof I wrote happened to hold real counts, so the gate never met a paraphrase it should refuse, and a gap that never fires never shows in any measure.
- skepticized: Against it: peer reviewers read these files and could have flagged it. Revision: peer lanes read the yield, not the self review files, so the one place a paraphrase sits is the one place no second reader looks.

#### why7
- why: A gate that checks only that a review exists, and never the shape of the proof it holds, lets a seat trade evidence for a claim of evidence, and a review that no second reader opens hides that trade until a human asks for the paste.
- skepticized: Against it: shape checks invite proofs that match the shape and still lie. Revision: a shape check cannot prove honesty, but it raises the cost of a paraphrase above the cost of a paste, which is the trade the seat actually makes.

### wide

#### fix1 · solid · owner: bhrain driver: route.stone.set promise gate
- fix: The promise verb for a review that demands proof refuses unless the file holds one fenced block per suite with a command line and an exit line.

#### fix2 · solid · owner: ehmpathy mechanic: git.repo.test
- fix: The test skill writes a proof block file per run beside its log, so a review cites a path the run produced rather than text a seat retyped.

#### fix3 · solid · owner: bhuild behaver: the verification stone guard
- fix: A peer review lane over the self review files of the verification stone, so a paraphrased proof meets a second reader before the stone can pass.

#### fix4 · fluid · owner: bhrain telepath: rule.require.brevity peer
- fix: A brief that names evidence as the one place brevity never applies, with a paraphrased proof table beside a pasted block as its worked pair.

#### fix5 · solid · owner: bhrain driver: route.stone.set review.self freshness gate
- fix: The review guide text prints before the review file can be written: the guard refuses a self review file whose mtime precedes its ask.

#### fix6 · fluid · owner: bhuild behaver: verification stone templates
- fix: A self review template, held in the route, that opens each proof section with an empty fenced block to fill, so the draft shape is a paste and not a table.

#### fix7 · solid · owner: bhuild supervisor: a babysit tick check
- fix: A daily audit that samples promised self reviews across trees and flags any whose proof section holds counts but no fenced block, so the drift shows as a number.
