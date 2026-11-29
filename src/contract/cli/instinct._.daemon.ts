import { asGuardPositiveInt } from '@src/domain.operations/asGuardPositiveInt';
import { getOwnInvocationArgs } from '@src/domain.operations/cli/getOwnInvocationArgs';
import { delAllInstinctDaemonSessions } from '@src/domain.operations/instinct/daemon/delAllInstinctDaemonSessions';
import { getOneBhrainVersion } from '@src/domain.operations/instinct/daemon/getOneBhrainVersion';
import { getOneInstinctDaemonStatus } from '@src/domain.operations/instinct/daemon/getOneInstinctDaemonStatus';
import { INSTINCT_DAEMON_FLUSH } from '@src/domain.operations/instinct/daemon/INSTINCT_DAEMON_FLUSH';
import { INSTINCT_DAEMON_SPAWN_MARKER } from '@src/domain.operations/instinct/daemon/INSTINCT_DAEMON_SPAWN_MARKER';
import { runInstinctDaemon } from '@src/domain.operations/instinct/daemon/runInstinctDaemon';
import { setAllInstinctDaemonBreakersClosed } from '@src/domain.operations/instinct/daemon/setAllInstinctDaemonBreakersClosed';
import { setInstinctDaemonSpawned } from '@src/domain.operations/instinct/daemon/setInstinctDaemonSpawned';
import { getRouteDriverCloneAddr } from '@src/domain.operations/route/reminder/getRouteDriverCloneAddr';

import { asCliFaultOfError } from './asCliFaultOfError';
import { asCliParseRefusal } from './asCliParseRefusal';
import { asInstinctDaemonDelTree } from './asInstinctDaemonDelTree';
import { asInstinctDaemonGetTree } from './asInstinctDaemonGetTree';
import { asInstinctDaemonSetAliveTree } from './asInstinctDaemonSetAliveTree';
import { INSTINCT_DAEMON_CLI_ENTRY } from './INSTINCT_DAEMON_CLI_ENTRY';

/**
 * .what = the usage tree for `--help`
 */
const USAGE: string = [
  '🦉 the judge that runs behind the seat',
  '',
  '🫧 instinct._.daemon',
  '   ├─ .what = see, revive, or stop the instinct daemon of this machine',
  '   ├─ usage',
  '   │  ├─ rhx instinct._.daemon get               its owners, the sessions it watches, each breaker, its log tail',
  '   │  ├─ rhx instinct._.daemon get --tail <n>    the same, with the last n log lines',
  "   │  ├─ rhx instinct._.daemon set --as alive    close every open breaker, and start this tree's daemon if none serves it",
  '   │  └─ rhx instinct._.daemon del               stop every daemon; cursors, outboxes, and toggles stay',
  '   ├─ options',
  '   │  ├─ --tail <n>    how many log lines `get` shows (default 10)',
  '   │  └─ --help, -h    show this usage',
  '   └─ notes',
  '      ├─ the hooks spawn the daemon; `run` is its own entry, never typed by hand',
  '      ├─ a breaker is a fuse per brain login: it opens after repeat faults and holds the asks until a human closes it',
  '      └─ the log lives at ~/.rhachet/storage/repo=bhrain/role=subconscious/daemon/daemon.log',
  '',
].join('\n');

const VERBS = ['get', 'set', 'del', 'run'] as const;

/**
 * .what = the flush rule, with the reach overridden by `BHRAIN_INSTINCT_DAEMON_REACH_MS`
 * .why = a blackbox test cannot wait out a 3-min reach per step; the env reaches the daemon
 *        through the hook that spawns it, so a test shortens the batch clock with no seam in the
 *        domain. a value that is not a positive integer refuses rather than falls to the default
 */
const getOneFlushOfEnv = (): { reachMs: number; capChars: number } => {
  const override = process.env.BHRAIN_INSTINCT_DAEMON_REACH_MS;
  if (override === undefined) return INSTINCT_DAEMON_FLUSH;
  return {
    ...INSTINCT_DAEMON_FLUSH,
    reachMs: asGuardPositiveInt({
      raw: override,
      key: 'reach',
      at: 'env BHRAIN_INSTINCT_DAEMON_REACH_MS',
    }),
  };
};

/**
 * .what = a refusal, with the fix, on stderr, exit 2
 */
const setRefusal = (input: { fault: string; fix: string | null }): void => {
  process.stderr.write(
    asCliParseRefusal({
      skill: 'instinct._.daemon',
      fault: input.fault,
      hint: input.fix,
    }),
  );
  process.exitCode = 2;
};

/**
 * .what = render `get` as a tree
 */
const runGet = async (input: { logLines: number }): Promise<void> => {
  const status = await getOneInstinctDaemonStatus({
    home: null,
    now: new Date(),
    logLines: input.logLines,
  });
  process.stdout.write(
    asInstinctDaemonGetTree({
      status,
      version: getOneBhrainVersion({ from: __dirname }),
    }),
  );
};

/**
 * .what = the flags each verb reads; any other flag is refused, never silently ignored
 */
const FLAGS_OF_VERB: Record<(typeof VERBS)[number], string[]> = {
  get: ['--tail'],
  set: ['--as'],
  del: [],
  run: [],
};

/**
 * .what = the flags in `rest` that `verb` does not read
 */
const asFlagsUnreadByVerb = (input: {
  verb: (typeof VERBS)[number];
  rest: string[];
}): string[] =>
  input.rest.filter(
    (word) =>
      word.startsWith('--') && !FLAGS_OF_VERB[input.verb].includes(word),
  );

/**
 * .what = the value after `flag`: null where the flag is absent, '' where it ends the argv
 */
const asFlagValue = (input: {
  rest: string[];
  flag: string;
}): string | null => {
  const at = input.rest.indexOf(input.flag);
  return at === -1 ? null : (input.rest[at + 1] ?? '');
};

/**
 * .what = `run`: the daemon's own loop, spawned by the hooks, never typed by hand
 */
const runVerbRun = async (): Promise<void> => {
  await runInstinctDaemon(
    {
      home: null,
      version: getOneBhrainVersion({ from: __dirname }),
      pid: process.pid,
    },
    { flush: getOneFlushOfEnv() },
  );
};

/**
 * .what = `get`: what the daemon holds; `--tail N` widens the log tail, else the last 10 lines
 */
const runVerbGet = async (input: { rest: string[] }): Promise<void> => {
  const raw = asFlagValue({ rest: input.rest, flag: '--tail' });
  if (raw !== null && !/^[1-9][0-9]*$/.test(raw))
    return setRefusal({
      fault: `--tail must be a positive integer, got "${raw}"`,
      fix: 'use: rhx instinct._.daemon get --tail 50',
    });
  return runGet({ logLines: raw === null ? 10 : parseInt(raw, 10) });
};

/**
 * .what = `set --as alive`: close every open breaker, then findsert this tree's daemon
 * .why = the breakers close first, so a daemon this findsert spawns asks at once
 *
 * .note = only a human closes a breaker. a clone may revive the daemon, but its breakers stay as
 *         they stand: else a dead login wakes the bot, the bot resets, and the faults bill again
 *         in a loop no human sees (vision pit of success: an open breaker needs a human)
 */
const runVerbSet = async (input: { rest: string[] }): Promise<void> => {
  const as = asFlagValue({ rest: input.rest, flag: '--as' });
  if (as !== 'alive')
    return setRefusal({
      fault: as ? `unknown --as "${as}"` : '--as is required',
      fix: 'use: rhx instinct._.daemon set --as alive',
    });
  const isCallerAClone = getRouteDriverCloneAddr() !== null;
  const result = isCallerAClone
    ? { closed: null }
    : await setAllInstinctDaemonBreakersClosed({ home: null });
  const spawn = await setInstinctDaemonSpawned({
    home: null,
    version: getOneBhrainVersion({ from: __dirname }),
    now: new Date().toJSON(),
    entry: INSTINCT_DAEMON_CLI_ENTRY,
  });
  process.stdout.write(
    asInstinctDaemonSetAliveTree({
      reason: spawn.reason,
      closed: result.closed,
    }),
  );
};

/**
 * .what = `del`: stop every daemon, keep what each seat resumes from
 * .why = with no session record left, each daemon exits `not-owed` at its next tick and releases
 *        its owner record; cursors, outboxes, and toggles stay, so a seat's next stop resumes
 *        from its cursor (vision contract)
 */
const runVerbDel = async (): Promise<void> => {
  const { removed } = await delAllInstinctDaemonSessions({ home: null });
  process.stdout.write(asInstinctDaemonDelTree({ removed }));
};

/**
 * .what = cli entrypoint for instinct._.daemon
 * .why = a human sees what the daemon does, revives it after a fixed login, or stops it; the
 *        hooks spawn it through the `run` verb
 */
export const instinctDaemon = async (): Promise<void> => {
  // `rhx` prepends --skill/--role/--repo; the spawned `run` has none, and both read the same
  const argv = getOwnInvocationArgs(process.argv);
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(USAGE);
    return;
  }

  // the verb, from the closed set
  const [verb, ...rest] = argv;
  const known = VERBS.find((each) => each === verb);
  if (!known)
    return setRefusal({
      fault: verb ? `unknown verb "${verb}"` : 'no verb given',
      fix: 'use get, set --as alive, or del',
    });

  // a flag the verb does not read is refused, so a typo never passes as a no-op
  const unread = asFlagsUnreadByVerb({ verb: known, rest });
  if (unread.length > 0)
    return setRefusal({
      fault: `${known} takes no ${unread.join(', ')}`,
      fix: 'see: rhx instinct._.daemon --help',
    });

  // only the spawner sets the marker; a `run` without it was typed, piped, or redirected by hand
  if (
    known === 'run' &&
    process.env[INSTINCT_DAEMON_SPAWN_MARKER.key] !==
      INSTINCT_DAEMON_SPAWN_MARKER.value
  )
    return setRefusal({
      fault:
        'run is the daemon loop the hooks spawn; typed by hand it holds its caller forever',
      fix: 'use: rhx instinct._.daemon set --as alive',
    });
  // run the verb; a constraint lands as ✋ at exit 2, a malfunction as 💥 at exit 1, never a
  // stack. an error of no known class is a defect, and rethrows
  try {
    if (known === 'run') return await runVerbRun();
    if (known === 'get') return await runVerbGet({ rest });
    if (known === 'set') return await runVerbSet({ rest });
    return await runVerbDel();
  } catch (error) {
    const fault = asCliFaultOfError({ error, skill: 'instinct._.daemon' });
    if (!fault) throw error;
    process.stderr.write(fault.stderr);
    process.exitCode = fault.exitCode;
  }
};
