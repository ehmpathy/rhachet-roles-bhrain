# fulcrum F062 · a-record-read-stays-a-summary-this-round

- **fork**: peer review i007 r011 blocker.1 finds the seat that is doubted writes the evidence the check trusts. `--read` is any one line, and the verdict compares only the source file's sha, so a record written seconds ago always holds, even when its source holds no such line. either keep `read` as the seat's summary of what it read (today's contract), or make `read` a verbatim line of the source, checked at write, with the verdict "that line is still present"
- **taken**: keep the summary this round; catch the verbatim-line contract as a dream
- **why**:
  - read: `setSkepticismRecord.ts` accepts `read` as a summary by design: every fixture and the surfaces snap use summaries (`'fixture.json:2, a 2025 date'`, `'fixture.json, read whole'`, `'the run, exit 0'`), and `--help` states `--read <text>  the read that backs it, one line`
  - follows: a verbatim-line contract changes what a record asserts, its write check, its verdict, every fixture, the `--help` text, and the acceptance snaps; a `command` source has no file to match a line against, so it owes its own rule
  - follows: the change also improves the verdict: an unrelated edit to the source would stop to read as `changed`, so it fixes a false flag as well as a fabrication
  - rivals: a contains-check alone at write (rejected for this round: it forbids every summary extant records and fixtures hold, so it is the same contract change, half-built)
- **rework**: clean — the write check and the verdict sit in `setSkepticismRecord` and `getOneSkepticismRecordVerdict`; the record shape keeps its fields
- **confidence**: 70%. the reason for low: the reviewer names this the weak link of the loop, and a seat that wants to silence a stale-record flag can write a fresh record with no read behind it; the summary contract trusts the seat at the one point the role says to trust no one
- **where**: `src/domain.operations/skepticism/setSkepticismRecord.ts`, `getOneSkepticismRecordVerdict.ts`; dream `.dream/v2026_11_28.fix.skepticism-record-read-is-a-verbatim-line.md`
- **verdict**: open
