# rule.forbid.maintainer-briefs-in-a-role-brief-set

> **a brief that only a maintainer of this repo can use lives in `.agent/repo=.this/role=any/briefs/`. never in a role's `briefs/`, which every adopter of the role receives.**

a role's `briefs/` dir is the consumer's copy: it is packed into the published package and read by every clone that enrolls the role. a brief there that names a repo-only skill, a maintainer loop, or a measure taken over this repo's own trees spends the adopter's boot budget and points at tools they do not hold.

## .the test, per brief

> **could a clone in another repo that enrolls this role act on this brief?**

- yes → the role's `briefs/`
- no, it needs `.agent/repo=.this/` skills, this repo's trees, or the maintainer's own loop → `.agent/repo=.this/role=any/briefs/`

## .the cues

| when you write a brief that… | then it is a maintainer brief |
|---|---|
| names a skill that sits in `.agent/repo=.this/role=any/skills/` | it points at a tool no adopter has |
| tunes, grades, or measures the role's own template or rules | the adopter consumes the result, not the loop |
| cites a measure over this repo's own trees, branches, or sessions | the evidence is local |
| is reached for only at a round of maintenance | no adopter meets that moment |

a brief that explains how an adopter uses the role stays in the role. a role file that cites a maintainer brief by name is a smell: it names a file the adopter cannot read. cut the cite, or lift the concept into a consumer brief.

## .the sweep, on contact

when you touch a role's `briefs/`, or its `boot.yml`, `readme.md`, or a template header, ask the test of each brief and each cite in reach. a maintainer brief found there moves to `.agent/repo=.this/role=any/briefs/`, and every cite of it in the role files goes with it. no sweep of the whole tree in an unrelated change.

## .enforcement

blocker: a maintainer-only brief in a role's `briefs/` · a role file (`boot.yml`, `readme.md`, a template header) that cites a repo-only brief or skill.
false positive: a brief about the role's own contract that happens to name this repo as an example.

⇒ see also: `rule.require.excuse-examples-in-the-abdication-caselist` (a maintainer rule, kept here by this one) · `howto.tune-the-excuse-detectors` (the brief that moved).
