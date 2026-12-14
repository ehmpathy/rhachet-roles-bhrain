/**
 * .what = cli entrypoint for the achiever stop checks `achieve.resilience.via.solution` and
 *         `achieve.resilience.via.charter`
 * .why = on Stop, grade the turn the clone ends against the excuse template: an excuse with no
 *        answer holds the stop (exit 2) and names its why, its cure, and the answers it accepts.
 *        isolated on its own cli subpath so the hook loads minimal modules
 *        (rule.require.isolated-cli-subpath-exports)
 *
 * 🔴 fails closed: a malfunction exits 2 with `💥 MalfunctionError`, never 1. a Stop gate that
 *    exits 1 fails open
 */

import { readFile } from 'fs/promises';
import { BadRequestError, ConstraintError } from 'helpful-errors';
import { join } from 'path';

import { asStopCappedLines } from '../../domain.operations/achieve/resilience/asStopCappedLines';
import { asStopHaltLines } from '../../domain.operations/achieve/resilience/asStopHaltLines';
import { getStopTranscriptPath } from '../../domain.operations/achieve/resilience/getStopTranscriptPath';
import { setStopVerdictOfResilience } from '../../domain.operations/achieve/resilience/setStopVerdictOfResilience';
import { getOwnInvocationArgs } from '../../domain.operations/cli/getOwnInvocationArgs';
import { asOccurrencePatternsOfTemplate } from '../../domain.operations/reflect/occurrences/asOccurrencePatternsOfTemplate';
import { getRepoRootWithFallback } from '../../domain.operations/route/guard/getRepoRootWithFallback';
import { asStopFaultText } from './asStopFaultText';

const FLAGS_KNOWN: Set<string> = new Set([
  '--via',
  '--when',
  '--transcript',
  '--help',
]);

const ROLE_DIR = join(__dirname, '../../domain.roles/achiever');

/**
 * .what = the value of a flag in either the `--x v` or `--x=v` form
 */
const asFlagValue = (input: {
  args: string[];
  flag: string;
}): string | null => {
  const combined = input.args.find((arg) => arg.startsWith(`${input.flag}=`));
  if (combined) return combined.slice(input.flag.length + 1);
  const index = input.args.indexOf(input.flag);
  return index === -1 ? null : (input.args[index + 1] ?? null);
};

/**
 * .what = whether an arg is the help flag, bare or with a value
 */
const isHelpFlagOfArg = (input: { arg: string }): boolean => {
  const [flag] = input.arg.split('=');
  return flag === '--help' || flag === '-h';
};

/**
 * .what = the --help usage, to stdout
 */
const emitHelp = (): void => {
  const emit = (line: string): void => console.log(line);
  emit('🦉 an excuse is not a solution');
  emit('');
  emit('💎 achieve.resilience');
  emit('   ├─ usage');
  emit('   │  ├─ achieve.resilience.via.solution --when hook.onStop');
  emit('   │  ├─ achieve.resilience.via.charter --when hook.onStop');
  emit(
    '   │  └─ achieve.resilience.via.<check> --transcript <path>   # by hand: grade one transcript',
  );
  emit('   ├─ exits');
  emit('   │  ├─ 0 → no excuse, an answered excuse, or the cap of holds met');
  emit('   │  └─ 2 → holds the stop, or a malfunction (fails closed)');
  emit('   └─ the excuse list: templates/excuses.of.abdication.yml');
};

/**
 * .what = cli entrypoint for the achiever stop checks
 * .why = see the file header
 */
export const achieveResilience = async (): Promise<void> => {
  const args = getOwnInvocationArgs(process.argv);
  if (args.some((arg) => isHelpFlagOfArg({ arg }))) {
    emitHelp();
    return;
  }

  try {
    // a flag the command does not read is a slip, never a silent fallback
    const unknownFlags = args
      .map((arg) => arg.split('=')[0] as string)
      .filter((flag) => flag.startsWith('--') && !FLAGS_KNOWN.has(flag));
    if (unknownFlags.length)
      throw new ConstraintError(
        `unrecognized flag(s): ${unknownFlags.join(', ')}`,
        {
          hint: 'this command reads --via, --when, --transcript, and --help',
          hintRun: 'rhx achieve.resilience.via.solution --help',
        },
      );

    const check = asFlagValue({ args, flag: '--via' });
    if (check !== 'solution' && check !== 'charter')
      throw new ConstraintError('--via must be solution or charter', {
        via: check,
        hint: 'pass --via solution or --via charter',
      });
    const when = asFlagValue({ args, flag: '--when' });
    if (when !== null && when !== 'hook.onStop')
      throw new BadRequestError(
        `invalid --when: ${when}. only 'hook.onStop' is supported`,
        {
          hint: 'pass --when hook.onStop, or drop --when and pass --transcript',
        },
      );

    const transcriptPath =
      asFlagValue({ args, flag: '--transcript' }) ??
      (await getStopTranscriptPath());
    const templatePath = join(ROLE_DIR, 'templates/excuses.of.abdication.yml');
    const patterns = asOccurrencePatternsOfTemplate({
      text: await readFile(templatePath, 'utf-8'),
      path: templatePath,
    });
    const verdict = await setStopVerdictOfResilience({
      check,
      transcriptPath,
      repoRoot: await getRepoRootWithFallback({ from: process.cwd() }),
      patterns,
    });

    if (verdict.kind === 'pass') return;

    // the held lines, from the template's own why and cure
    const lines = asStopHaltLines({
      check,
      held: verdict.held,
      remember: 'domain.roles/achiever/briefs/im_an.achiever.md',
    });

    // the cap met: the stop passes, and the note names the cause
    if (verdict.kind === 'capped') {
      console.log(
        asStopCappedLines({
          check: `achieve.resilience.via.${check}`,
          stillHeld: verdict.held.map(
            (entry) => `${entry.pattern.label} — ${entry.occurrence.head}`,
          ),
        }).join('\n'),
      );
      return;
    }

    console.error(lines.join('\n'));
    process.exit(2);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    console.error(asStopFaultText({ error }));
    process.exit(2);
  }
};
