# seed S9 · the-source-is-nheuron-main-on-local

## .said

first utterance:

> from the human, on Q13 (source refs): the 52-file learner source is nheuron main, readable on this box at [host path cut]/nheuron/.agent/repo=.this/role=learner (the grove refs channel is a shipped copy of it). execution copies from that path on local; no grove run and no refs copy owed.
>
> archive it as a seed (wisher's word; it amends S3), mark Q13 answered, and update the source line in 1.vision.source.md.
>
> note: the cross-repo hook blocks a direct read of that clone. the paved read of nheuron main is `rhx git.repo.get files --in uladkasach/nheuron --paths '.agent/repo=.this/role=learner/**'` and `rhx git.repo.get lines --in uladkasach/nheuron --paths '<file>'`. confirm the file count still reads 52 before you copy.
>
> 1.vision approval stays the commander gate; it is on his queue, so do not ask for it.

second utterance, a correction to the first:

> from the human, a correction to the Q13 send before it:
>
> 1. source: read only by the paved verb, never by a raw path. the full learner role is 56 files (the refs channel copy plus later edits), and it lives in the inflight tree of the nheuron main checkout:
>    rhx git.repo.get files --in uladkasach/nheuron --tree <pioneer-tree> --paths '.agent/repo=.this/role=learner/**'
>    (the human read it 2026-11-24 [time of day cut, per S10] and found 56.) copy each file via `rhx git.repo.get lines --in uladkasach/nheuron --tree <pioneer-tree> --paths '<file>'`. this replaces the origin/main read and the 52 count in my last send. record it in the same seed (amends S3), fix the source line and census in 1.vision.source.md to name that tree and 56, and itemize the 4 files that are new since the 52-file read (promoted, held back, or not promoted, each with its reason).
>
> 2. approval: the 1.vision approval is the director's call, not the commander's queue. the human grants it now via git.crew.grant. do not grant it yourself. once `--as approved` shows on the stone, mark it passed and start execution.

## .settled

- the source is the inflight tree `<pioneer-tree>` of nheuron's main checkout, 56 files; it replaces `origin/main` and the 52 count. amends S3's location; the grove refs dir is an older copy
- every read and copy goes through `rhx git.repo.get … --tree <pioneer-tree>`, never a raw path
- the 4 files new since the 52-file read are itemized with a verdict and a reason each
- 1.vision approval is the director's call, granted by the human via `git.crew.grant`; the driver never grants it. once `--as approved` shows, mark passed and start execution

## .landed

- Q13 [answered, human] · `1.vision.yield.md` source line · `1.vision.source.md` source line, § new since the census, census · `blocker/1.vision.md` · F10
