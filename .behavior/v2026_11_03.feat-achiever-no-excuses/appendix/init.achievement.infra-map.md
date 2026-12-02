# appendix: the init.achievement infra, mapped

source: <owner>/nheuron, tree `<name>/feat-2026-11-01`, `.agent/repo=.this/role=operator/skills/init.achievement.sh` (header lines 1-194 are its contract). read via `rhx git.repo.get --tree`.

## .the record

`.route/v<date>.achievement.<slug>/` holds:
- `goal.md` — `key: value` lines, then `## .seed` with the verbatim words. keys: slug, what, kind (outcome | drive), seat, opened, transcript, done.when, done.expect, optional done.route / done.stone
- `assignee.tsv` — kind, id, iso; append-only
- `plan.md` — prior kept as `plan.prior.<epoch>.md`
- `yield.jsonl` — append-only
- `done.md` — written whole via tmp + rename

pure bash. exit 0 / 1 (`💥 MalfunctionError`) / 2 (`✋ ConstraintError`). open is idempotent by slug, across any date.

## .the verbs

| verb | does | refuses |
|---|---|---|
| open | writes `goal.md` + empty `assignee.tsv` | no slug, what, done-check, seed, or transcript id; a weak done-check (file-only; stone-only for an outcome; a text read of a route) |
| repoint | rewrites a drive ask's done.* lines | an outcome ask; a closed ask |
| passage | reads `<route>/.route/passage.jsonl` | exit 2 while a stone is not `passed` |
| assign | appends an assignee row | a kind other than subagent, fork, crew; a closed ask |
| plan | writes `plan.md` | a blank plan |
| yield | appends a row | a blocked row with no tried, untried, next, and hour |
| done | runs the check; writes its output verbatim to `done.md` | check red, blank output, expect miss, timeout, stone not passed: the ask stays open |
| drop | closes with a why; runs no check | a blank why |
| get | lists open asks; `--quiet` names stalled ones (exit 2 when any) | — |
| brief | prints the prompt for a new assignee, with the three calls owed | — |
| nudge | onTalk hook: names this seat's stranded asks, rate-limited | never refuses |

## .the second reader — hooks outside the skill

- launch gate (PreToolUse `Agent|Task`): a launch prompt must carry `achievement: <slug>` of an open record; on pass, appends the assignee row. read-only agent kinds are exempt
- stop gate (SubagentStop): a subagent may not stop until its record stands, it ran the skill, and an open record holds a plan and one yield. second refusal passes
- nudge (UserPromptSubmit): `init.achievement nudge`
- director heartbeat: `get --quiet` and `get --eta` raise faults (nheuron-only)

## .generic vs nheuron-only

generic: the record, the core verbs, weak-check refusals (file-only, stone-only, route-text), `--kind`, `--done-route` / `passage` (reads this repo's own `passage.jsonl` contract), `get --quiet`, `nudge`, `brief`, the launch and stop gates.

nheuron-only: `init.incident` slow-close, the drift ledger, width / lanes / eta, the suite-only and many-seats refusals, the local-rhx check, the role-fix cue, heartbeat faults, fire and duct seat sources.

## .the minimal port

1. skill: open, assign, plan, yield (no blocked-census clock at first), done (no incident, drift, estimate), drop, get (`--open|--all|--slug|--quiet`), brief, passage + `--done-route/--done-stone`
2. second reader: the launch gate, and nudge on onTalk
3. tests: the main suite, passage, file-only, stone-only; the launch and stop gates. real temp git trees, no mocks

cost of each cut:
- stop gate: naught proves a subagent ran the skill. cheap to add later
- launch gate: an ask can live only in a prompt; the duty is lost. keep
- nudge / `get --quiet`: a stopped subagent's ask goes unseen
- width, eta, slow-close incident: matter only for large fan-outs
- blocked census: a blocked yield hands back a wall with no hour. add later

briefs to port beside it, from nheuron role=achiever: `rule.always.capture-an-achievement-before-a-builder`, `rule.require.a-duty-handed-down-has-a-second-reader`.
