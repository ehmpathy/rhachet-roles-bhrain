You can't detect the thought directly, and that's the same limit that sank the word checks. You can detect three things a robot leaves behind, each a recorded fact, at increasing cost.

**1. Did it do the act? Detect a trace, at a recorded event.**
- The method only leaves a trace if it is a tool call. Say a skill takes a claim, splits it into questions, answers each in a fresh context, and writes the result to a file. Then "did it verify?" is a question about whether that file exists. That's a fact, not words.
- The hard part is "when was it owed?" If we answer that by reading the reply for claims, we're back to word patterns.
- So the cue has to be an event the harness already records, not a claim spotted in prose: a stone set to passed, a commit, a PR opened, a hand-off to a peer.
- At that event, the check reads two facts: does a verify record exist, and is it newer than the files it cites? Neither can cry wolf.
- Cost: it catches skipping, but only at those events, not in everyday chat.

**2. Did it do the act honestly? Detect hollow compliance in the record.**
- A robot can write a trivial question to tick the box. Some of that is checkable from the record itself:
  - the answers came from a separate context (the sub-call is logged);
  - each answer cites a read made in that context;
  - at least one answer changed or qualified the draft. A long run that never revises anything is a tell, not proof.
- The last item is a rate over many records, not a block on one. That's how the cry-wolf rule wants it.

**3. Did the act make it less wrong? Detect it by outcomes over time.** This is the only true test, and it's an audit, not a live hook.
- Sample its passed or committed claims later and check them against what actually happened: a reverted fix, a reopened stone, a human correction.
- Compare the miss rate on claims that went through verification with claims that didn't.
- This is the airline result from the high-reliability research: error data fed back raised one airline's error-catch rate from 15% to 55%. Our rule `reach-less-wrong-via-questions` already names the metric: "who questioned it first, the session or the human?"
- Labeling corrections is reading words, but that's fine offline: it's measurement, not a gate.

**What this rules out:** detecting the habit in conversation turns that have no recorded event. There, only the boot text works, and its effect is measurable only through check 3.

**Smallest version that meets our own test:**
- one verify skill that writes a record;
- one gate at stone pass that checks the record exists and isn't stale;
- one audit report: miss rate with verification versus without.

The gate makes skipping visible, and the audit tells us whether the act is worth anything. If the audit shows no difference, we cut the gate too.

Is this close to your idea, or does yours come at it from somewhere else?
