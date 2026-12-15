# domain.term.choice.reason: learn.reflection.marker

## .etymology

the file holds no content; its presence alone marks the reflection as live. the shim reads the
mark with a glob. the word is shared with `learn.section.marker`, so each sense carries its
boundary (see that term's `.disputes`).

rejected alternatives:

- `flag` — claimed by cli flags across this repo
- `lock` — implies mutual exclusion; the file excludes naught, it only signals
- `sentinel` — accurate but foreign to the repo's vocabulary; `marker` already names the
  `.on` file of the walk hook toggle

## .disputes

see `term=learn.section.marker._.choice.reason.md` — the overload was raised and settled there.

## .evidence

- `daoReflection.setOne` writes the marker before the record of a live reflection, and removes
  it only after the record that drops it, so a marker is never absent while its record reads live
- `delMarkersStale` removes each marker whose slug no longer names a live record

## .invariants

- a marker stands ⟺ its reflection is open and under the stall cap (modulo one stray, which
  wakes node once and is then removed)
- the marker is derived from the record, never the reverse
