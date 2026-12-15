# domain.term.choice.reason: learn.walk.journal

## .etymology

a walk is reflective prose a seat writes about itself, dated, one after another. that is what a
journal holds. the nheuron lesson the walk was promoted from uses the same word.

rejected alternatives:

- `log` — implies machine output; collides with `.log/` run logs
- `diary` — implies private entries; a journal may be tracked and read by peers
- `notes` — too generic, and `.agent/.notes/` is a distinct dir

## .disputes

none raised yet.

## .evidence

- `runClose` appends one section per closed walk and reads it back
- the `journal =` leaf names the file in `get` and `close` renders
- `--file` exists to move a walk out of the gitignored default

## .invariants

- each closed walk appears in its journal at most once, found by its `learn.section.marker`
- a `--file` path inside `.git`, `.claude`, `.agent/.actors`, or `.agent/.cache` is refused
  (`getOneLearnPathRefusal`); the default journal is written by the skill, not passed as `--file`
