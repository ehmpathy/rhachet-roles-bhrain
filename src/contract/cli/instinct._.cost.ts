import { getInvocationArgs } from '@src/domain.operations/cli/getInvocationArgs';
import { asInstinctEnableHint } from '@src/domain.operations/instinct/asInstinctEnableHint';
import { getAllRolesOfInstincts } from '@src/domain.operations/instinct/getAllRolesOfInstincts';
import { asInstinctAskIndexAt } from '@src/domain.operations/instinct/meter/asInstinctAskIndexAt';
import { asInstinctCostAskStdout } from '@src/domain.operations/instinct/meter/asInstinctCostAskStdout';
import { asInstinctCostTreeStdout } from '@src/domain.operations/instinct/meter/asInstinctCostTreeStdout';
import { getAllInstinctAskMeters } from '@src/domain.operations/instinct/meter/getAllInstinctAskMeters';
import { DIR_OF_INSTINCT_LOGS } from '@src/domain.operations/instinct/meter/InstinctAskRecord';

import * as path from 'node:path';
import { asCliParseRefusal } from './asCliParseRefusal';

/**
 * .what = the breadths, and what each answers
 * .why = a closed set, so a typo is refused with the valid set shown (rule.prefer.prevent-over-correct)
 */
const BREADTHS_BUILT = ['ask', 'tree'] as const;
const BREADTHS_OWED: Record<string, string> = {
  clone:
    'it keys on the clone and reads the act rate, a read no ask writes yet',
  grove: 'it walks every tree of a grove',
};

/**
 * .what = the usage tree for `--help`
 */
const USAGE = [
  '🦉 what the instincts spent, and what they found',
  '',
  '🫧 instinct._.cost',
  '   ├─ .what = meter the instinct trail: spend and yield, graded, never estimated',
  '   ├─ usage',
  '   │  ├─ rhx instinct._.cost --of tree              every ask in this tree: both levers, trend, locus, rollups',
  '   │  ├─ rhx instinct._.cost --of ask               the latest ask: its prompt, its spend, why its cache hit or missed',
  '   │  └─ rhx instinct._.cost --of ask --at <dir>    one ask, by its log dir',
  '   ├─ options',
  '   │  ├─ --of ask | tree    the breadth (default: tree)',
  `   │  ├─ --at <dir>         an ask's log dir under ${DIR_OF_INSTINCT_LOGS}/ (with --of ask)`,
  '   │  └─ --help, -h         show this usage',
  '   └─ notes',
  '      ├─ metered = a measured cost · refused = never reached a brain, cost naught · unknown = reached one, left no usage',
  '      └─ --of clone and --of grove are not built yet',
  '',
].join('\n');

/**
 * .what = a refusal, with the fix, on stderr, exit 2
 */
const setRefusal = (input: { fault: string; fix: string }): void => {
  process.stderr.write(
    asCliParseRefusal({
      skill: 'instinct._.cost',
      fault: input.fault,
      hint: input.fix,
    }),
  );
  process.exitCode = 2;
};

/**
 * .what = the first value of a flag: null when absent, '' when given with no value
 * .why = a flag typed with no value must refuse, never fall back to the default in silence
 */
const asFlagValue = (input: {
  argv: string[];
  name: string;
}): string | null => {
  const index = input.argv.indexOf(`--${input.name}`);
  if (index === -1) return null;
  const value = input.argv[index + 1];
  return value === undefined || value.startsWith('--') ? '' : value;
};

/**
 * .what = the first valued flag of the set typed bare, or null
 */
const getOneFlagGivenBare = (input: {
  argv: string[];
  names: string[];
}): string | null =>
  input.names.find((name) => asFlagValue({ argv: input.argv, name }) === '') ??
  null;

/**
 * .what = whether a breadth is one the meter renders today
 */
const isBreadthBuilt = (input: { of: string }): boolean =>
  BREADTHS_BUILT.some((breadth) => breadth === input.of);

/**
 * .what = cli entrypoint for instinct._.cost
 * .why = the instinct's own meter, shaped as `rhx review._.cost`; it reads only the trail
 *
 * .note = `--at` matches an ask by its dir name: a stamp, a pid, and a uuid, unique by mint
 */
export const instinctCost = async (): Promise<void> => {
  const argv = getInvocationArgs(process.argv).filter((arg) => arg !== '--');
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(USAGE);
    return;
  }

  // a valued flag typed bare halts, with the values it takes
  const bare = getOneFlagGivenBare({ argv, names: ['of', 'at'] });
  if (bare)
    return setRefusal({
      fault: `--${bare} needs a value`,
      fix:
        bare === 'of'
          ? 'use --of ask or --of tree'
          : 'name an ask dir; list them with: rhx instinct._.cost --of tree',
    });

  // the breadth: built, owed, or a typo
  const of = asFlagValue({ argv, name: 'of' }) ?? 'tree';
  if (BREADTHS_OWED[of])
    return setRefusal({
      fault: `--of ${of} is not built yet: ${BREADTHS_OWED[of]}`,
      fix: 'use --of ask or --of tree',
    });
  if (!isBreadthBuilt({ of }))
    return setRefusal({
      fault: `--of ${of} is not a breadth`,
      fix: 'use --of ask or --of tree',
    });

  // the trail
  const repoRoot = process.cwd();
  const asks = await getAllInstinctAskMeters({ repoRoot });
  if (of === 'tree') {
    process.stdout.write(
      asInstinctCostTreeStdout({ asks, trailShown: DIR_OF_INSTINCT_LOGS }),
    );
    return;
  }

  // one ask: by --at, else the latest
  const at = asFlagValue({ argv, name: 'at' });
  const index = asInstinctAskIndexAt({ asks, at: at || null });
  const ask = asks[index];
  if (!ask)
    return setRefusal({
      fault: at ? `no ask at ${at}` : `no ask in ${DIR_OF_INSTINCT_LOGS}/ yet`,
      fix: at
        ? 'list the trail with: rhx instinct._.cost --of tree'
        : asInstinctEnableHint({
            roles: await getAllRolesOfInstincts({ repoRoot }),
          }),
    });
  process.stdout.write(
    asInstinctCostAskStdout({
      ask,
      asksBefore: asks.slice(0, index),
      atShown: path.relative(repoRoot, ask.dir),
    }),
  );
};
