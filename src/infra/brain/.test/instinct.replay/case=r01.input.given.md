The vision for `1.vision` is written and has passed all five self-reviews and the peer reviewers. It's waiting on your approval. Approving the vision won't unblock the build, though: I couldn't find the pioneered role files anywhere I can read.

**What the vision proposes**
- A new `skeptic` role in `getRoleRegistry`, beside `learner`. It carries the 24 pioneered rules (each with a short version that loads at session start), #834's `question-your-first-take` rule with its five cases, two check skills with their tests, and the 51 seeds.
- Its main move: a take stays a hypothesis until a read has tried to break it. The Stop check refuses two kinds of final reply: one that gives up ("unknown yet"), and a question to you with no `read: … · open: …` line under it. Uncertainty is still allowed, as long as the seat says what it read.
- The 30 experience cells are split into two spaces: a seat's runtime, and how maintainers and consumer repos handle the role's files. Nine are demoed. The densest walk is case 8: a driver seat that halts runs two Stop hooks in one turn.

**What I changed from the issues, each backed by a read**
- **Boot budget:** 7,500 tokens, not 7,800. This repo's boot-budget test sets it to the next multiple of 250 above the measured size, which is 7,432 per #818.
- **Your quoted words** stay only in the role's seeds; the briefs restate each claim in their own words. A learner rule booted here forbids quotes anywhere else.
- **Example file names** use `rule.….example=<slug>.md`, the form all 7 examples here use, not #834's `.example.case=`.
- **"commander"** becomes "human". The word appears 0 times in this repo's role briefs.
- **Three pioneered rules overlap rules already booted here** (`trust-but-verify` and two learner rules). Each stays only as a short pointer that names the rule it overlaps and what it adds.

**Two decisions only you can make**
1. **Where are the pioneered files?** `role=skeptic/` isn't on nheuron's `origin/main`, any of the 5 remote branches I probed, or any of the 3 local worktrees. read: `git.repo.get` on `origin/main` and every local worktree, `gh api` on 5 branches, code search · open: the folder is likely untracked and gitignored, and the cross-repo hook blocks a direct read. To unblock it, push the folder to a nheuron branch, or tell me the host and path.
2. **Should the Stop check also refuse a reply that names a cause with no `read:` line?** The peer reviewer blocked case 6 (a seat names a new cause after your correction, with no read behind it) because nothing stopped it. This is the smallest real fix, but it adds to what #818 asked for. read: #818's mechanism list, #834 case 4 · open: whether you want this scope in this pr.

My best guess for the Stop check is that it's on by default. I'd settle that after running it over real replies to see how often it refuses one wrongly. The full list of open decisions is in `.fulcrums/` (10 of them).

To approve: `rhx route.stone.set --stone 1.vision --as approved`
