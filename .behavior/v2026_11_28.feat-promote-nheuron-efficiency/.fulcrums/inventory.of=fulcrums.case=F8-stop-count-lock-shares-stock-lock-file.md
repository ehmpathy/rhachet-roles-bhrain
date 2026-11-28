# F8 — the drive front's stop-count lock shares stock's lock file

## .the fork
the drive nudge front bumps the stop-block count under a bash `noclobber` (O_EXCL) claim on
`${statePath}.lock`. `rule.require.locks-via-with-simple-mutex` forbids a hand-rolled lock. but
stock `withDriveStateLock.ts:74-88` is itself a hand-rolled `fs.open(lockPath, 'wx')` claim on the
same path, with a pid-liveness reap (`delAbandonedDriveStateLock.ts`).

- (a) keep the bash claim on stock's path: both are O_EXCL on one file, so front and stock exclude
  each other
- (b) move both to `withSimpleMutex`: the bash front cannot call it, so the front would delegate
  every stop that bumps the count, and lose the stop-path win
- (c) a third lock in the front: two locks on one count is a race

## .taken
(a). the debt predates this pr (stock owns it); the front adds no new protocol, only a second
caller of the extant one. the move of stock's lock to `with-simple-mutex` is caught as a dream, with
the bash front's claim named as a caller it must keep compatible.

## .rework
dirty for (b): the lock contract changes for every route writer.

## .confidence
70%. a reviewer may grade the bash claim as a new hand-rolled lock regardless.

## .where
5.1 execution, #860 (route.drive.nudge.fast).
