# F15 · a hook with no payload is a status line, not an error

## .the fork

`--when hook.onStop` / `--when hook.onTalk` with no payload on stdin writes one line to stderr
(`… no hook payload on stdin; naught moved`) and exits 0. r2 nitpick.2 asks for a qualified
error header. the choices:

- (a) head the line `✋ ConstraintError:` and exit 2
- (b) head it `💥 MalfunctionError:` and exit 1
- (c) keep it a plain status line at exit 0

## .taken

(c).

- no fault occurred: the shim fires the cli on every Stop and prompt, and a call with no payload
  (a hand run, a hook harness that sends none) has no work to do. a qualified header names who
  must fix a fault, and here none must
- exit 2 from a Stop hook BLOCKS the seat (`howto.hook-exit-codes-not-skill-codes`); (a) would
  wedge every seat whose harness omits the payload. exit 1 fails the hook loud on a no-op
- `rule.require.qualified-error-headers` governs errors; this line is status feedback
  (`rule.require.status-feedback`), so it stays plain and goes to stderr to keep the hook's
  stdout json clean

## .rework

clean. one line in each cli.

## .confidence

85%. why not higher: a reader who scans stderr for qualified headers sees one unqualified line.

## .where

`src/contract/cli/learn.via.walk.ts` · `src/contract/cli/learn.via.reflect.ts`

## .verdict

best-guessed; disputed against r2 nitpick.2, open to the commander.
