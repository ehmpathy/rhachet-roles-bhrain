That last answer was refused for the same reasons we've been discussing. Both checks flagged lines that were proposals or questions, not claims: a numbered proposal has no hedge word, so it reads as a fact, and a question for you needs a `read:` line beside it. Here are the same two decisions, in the form the hooks accept:

**Decision 1: should `skeptic.claims` stay on by default, or become a non-blocking notice?** It was settled as on by default in F002, before anyone measured how often it refuses honest replies.
- read: `skeptic.stop.dispatch.integration.test.ts:576` (a peer review judged 6 of its 12 refusals false over 47 real replies) and `1.vision.yield.md:480` (the vision says to measure false refusals before trusting the hook) · open: overturning a settled decision is your call, not mine

**Decision 2: should I make the three changes on this branch before the PR?** The changes are:
- notice-only, or off by default;
- count a cited evidence file as backing;
- hard refusals only for claims about outside state, like merged, pushed or deployed.
- read: `rhx git.commit.uses get` earlier in this session showed `global: blocked` *(unverified: not re-read this turn)* · open: whether this branch or a follow-up branch owns the work is your call, and either way, nothing commits until you run `git.commit.uses allow --global`

All three changes are proposals and none is built yet. The details are in `.dream/v2026_11_26.fix.skeptic-claims-backs-by-source-not-by-turn.md`, which I wrote and linked into the route's `dreams/` folder this turn.
