# F14 · the learner daos stay one object per store

## .the fork

`daoWalk`, `daoReflection`, `daoLearnerStateFile`, and `daoLearnerTurn` each export one object
of several operations. r5 nitpick.1 asks to eject each operation to its own file. the choices:

- (a) one file per dao operation, the dao object a thin composition of them
- (b) keep one dao object per store

## .taken

(b).

- the dao object is the sanctioned shape: `rule.forbid.barrel-exports` allows exactly one export
  of the form `daoX = { getOne, getAll, set, del }`, and `rule.forbid.index-ts` names the dao as
  one of two places such an entry point lives
- each dao's operations share private path functions and one store layout; to split them spreads
  one store's layout across eight files
- `rule.require.single-responsibility` holds at the store grain: each file owns one store

## .rework

clean. a split moves each function to its own file and keeps the object as the composition.

## .confidence

85%. why not higher: the termsHook subdomain beside it chose one op per file.

## .where

`src/domain.operations/learn/walk/daoWalk.ts` · `reflect/daoReflection.ts` ·
`daoLearnerStateFile.ts` · `daoLearnerTurn.ts`

## .verdict

best-guessed; disputed against r5 nitpick.1, open to the commander.
