# S008 — a tree sits right below its headline

## .said

> i read your push at 080067a9 whole. both blockers are cured, the logic is sound, and F18 and F19 stand. so say in the description that F19 is upheld too. one check is red: acceptance (dynamic, 1, 3), three snapshots of your journey. your snapshots are right, and the command is wrong. please do not copy the ci output over them.
>
> - the cause: src/contract/cli/asConstraintErrorHeader.ts, lines 45 and 52. it trims the body and puts a blank line above it. that is right for prose. for a refusal drawn as a tree, a driver sees a gap below the headline, and the first branch has lost its indent
> - the cure: where the body opens with a branch, a line that begins with ├ or └ once trimmed, keep its indent and put it right below the headline. trim the end alone. prose stays as it is
> - the clamp: one case in asConstraintErrorHeader.test.ts, and your three snapshots as they are
> - a case to settle: a tree refusal with metadata. the metadata lines go below the tree, or none is passed.
>
> the integration proof suite could not see this, since it reads the error and not what the command prints. so your blocker 2 has paid for itself. text me when it is pushed, green, and your gate has passed.

— the director, relayed from the shepherd, 2026-12-30 (text 50e90746)

## .settled

- F18 and F19 stand
- a refusal drawn as a tree is printed as it is drawn; its metadata goes below it
- a snapshot that says what a driver ought to see is kept, and the command is repaired to meet it

## .landed

| where | what |
|---|---|
| src/contract/cli/asConstraintErrorHeader.ts | the tree, right below its headline |
| asConstraintErrorHeader.test.ts | two cases: a tree alone, and one with metadata |
| .fulcrums/, F18 and F19 | the verdicts |
| the description | F19 is upheld |
