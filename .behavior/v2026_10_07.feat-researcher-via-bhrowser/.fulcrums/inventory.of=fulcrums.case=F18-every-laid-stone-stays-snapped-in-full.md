# F18 — every laid stone stays snapped in full, as a clone reads it

## .the fork

a 5.3 lane (`enroll-verif-snapshot-blemishes`, a nitpick) asks to snap only the stones this diff
changed: the full set buries the real changes under ~820 lines, the `{ stone, text }` shape escapes
every backtick, and the `<PREFIX>` mask hides the stamped name.

- **A** snap the changed stones only, as raw text
- **B** keep every laid stone, masked, as the contract a clone reads

## .taken — B, and why at the time

the laid stones are `init.research`'s output contract, and `rule.require.contract-snapshot-exhaustiveness`
asks every variant of a contract's output be snapped — a stone this diff left alone today is one a
later diff changes with no snapshot to show it. the escape of a backtick is jest's own for any string
snapshot, raw or keyed. the prefix carries a date-bound salt, so it must be masked; the stamp itself
is asserted — no raw `$SESSION_PREFIX` in any stone, and `--session <dir>` in the probe and remit
stones.

## .rework — clean

drop stones from the loop's filter and resnap.

## .confidence — 80%, and why low

a reviewer that reads the snapshot for this diff's signal pays for the unchanged stones on every
review; the cost is real, and a council may weigh it above future drift.

## .verdict

open — for the council.
