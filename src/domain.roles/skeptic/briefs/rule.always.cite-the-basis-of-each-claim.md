# rule.always.cite-the-basis-of-each-claim

> **cite the basis of each claim where a reader can open it: a path, a line, a command and its output, or a `(record: $slug)`. a peer who wants to doubt the claim, and the subconscious that judges it, both start from the cite.**

## .what

a mark (`read:`, `follows:`, `rivals:`, `guess:`) says what KIND of basis a claim rests on. a cite says WHERE it is. the two are owed together: `read: the guard exits 2 (src/hooks/guard.sh:41)` is checkable; `read: the guard exits 2` is a promise a reader must trust or re-derive.

## .why

- **a peer can doubt only what it can find.** a claim with no cite leaves a peer two moves: trust it, or redo the work. both cost more than the cite did.
- **the subconscious reads only what you cite.** each instinct ask loads the files that sit in its declared refs glob and are cited in the text it judges. so a cited claim is judged against its basis; an uncited one is judged on its words alone, and is the claim an instinct flags.
- **a durable record outlives the turn.** a fact read once and recorded with `rhx skepticism.record set` can be cited as `(record: $slug)` for the rest of the route; a later claim that contradicts it is caught by the record check, not by memory.

## .the cue

| when… | then… |
|---|---|
| a claim rests on a file | cite the path, and the line where it matters |
| a claim rests on a command | cite the command and the line of output it rests on |
| a fact will be leaned on again | record it, then cite `(record: $slug)` |
| a claim rests on logic or a choice | `follows:` or `rivals:` name the premises; cite each premise that is a fact |
| you cannot cite a basis | mark it `guess:`; never dress a guess as a read |

## .the test

> **could a peer open the basis of this claim from the words alone?**

no → cite it, or mark it `guess:`.

## .enforcement

blocker: a `read:` claim a peer acted on, with no cite a reader could open.
nitpick: a cite to a file with no line where the file is long; a fact leaned on three times and never recorded.

## .see also

- `rule.forbid.unmarked-claims` — the mark this cite rides beside
- `rule.always.send-no-claim-before-its-read` — the read the cite points at
- `define.skeptic.instinct-via-subconscious` — the refs glob × cites the instinct ask loads
