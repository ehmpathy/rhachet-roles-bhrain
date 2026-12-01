The research agent has finished. I checked its two most important sources against arXiv, and both say what the agent reported:
- **arXiv 2608.02464**, "Real-Time Detection and Repair of LLM Agent Failures": a deterministic verifier recomputes a run's stated result from the tool results it actually got. It falsely flagged 0 of 1,825 healthy runs, and 0 of 63 in a head-to-head test. An LLM monitor in the same comparison caught fewer failures and had a 17% false-positive rate.
- **arXiv 2607.28815**, "ECLoop": it holds back code changes and patch submission until the required observations are recorded. That raised Pass@1 on SWE-bench Verified by 4.8 to 11.8 points.

I didn't check the agent's other sources; many figures in its yield come from search summaries only and are marked so.

**What the research says** (from its yield, `1.vision.research.enforcement.yield.md`, 142 lines):
- **Text checks fail.** It cites a paper (2606.09863) where detectors that read an agent's wording stay low-precision, and LLM judges score about 0.65 AUROC or less. In medicine, physicians override about 90% of drug-interaction alerts, and cutting alert volume didn't change that. This is the failure we just lived through.
- **Gating actions works.** The checks that held up gate an action on a recorded fact, not on what the agent says.

**Top candidates, in order of expected precision:**
1. **A gate before irreversible acts.** It covers a closed list of commands, parsed from the actual arguments: kill, force push, `reset --hard`, `branch -D`, `rm -r`, `gh pr merge`. It requires an earlier read whose output names the same target. The models are git's `--force-with-lease`, poka-yoke "control" for costly acts, and ECLoop.
2. **A gate before push or merge.** It requires a test run that exited 0 after the last edit.
3. **A Stop hook that re-derives the fact itself.** It re-runs the tests or checks the remote, rather than reading the reply's wording. This has the same shape as the verifier that had zero false positives.
4. **A gate on writing a guard, test or hook.** It requires a prior run of the command the file describes. No study supports it directly, so it gets measured first.

**Instincts no mechanism can honestly reach:** doubting your first thought (only an exact retry of a failed call is detectable), "I don't know" in prose, and owning a defect, which a tool can make cheap but nothing can force.

**A side note from the agent:** the repo's gerund write hook flagged words like "during", "nothing" and "thing" while it wrote the yield. That's another word-pattern check over-flagging, though that hook belongs to the mechanic role, not the skeptic.

**Next:**
- **Rewind:** the route rewinds to `1.vision` once the cut agent finishes, which it hasn't yet.
- **Vision rewrite:** I'll rebuild the hook map from these candidates, each with a required measurement before it ships turned on.

The loop wakes on the cut agent's notice, or within the hour at the latest.
