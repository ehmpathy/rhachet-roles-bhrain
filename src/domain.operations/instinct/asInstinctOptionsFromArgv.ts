import type { InstinctFilter } from './asInstinctTextFromTranscript';
import { INSTINCT_BRAIN_DEFAULT } from './stepInstinct';

/**
 * .what = the flags `rhx instinct` reads, plus the outer dispatcher's own
 * .why = `rhachet run --skill <x> --repo <y>` forwards its argv whole; a typo must halt
 */
const FLAGS_VALUED = new Set([
  'rules',
  'refs',
  'optional',
  'transcript',
  'filter',
  'brain',
  'output',
  'mode',
]);
const FLAGS_BARE = new Set(['help']);
const FLAGS_DISPATCH = new Set(['skill', 'repo', 'role']);

/**
 * .what = every value of a repeatable flag, in order
 */
const asFlagValues = (input: { argv: string[]; name: string }): string[] =>
  input.argv.flatMap((arg, index) =>
    arg === `--${input.name}` ? [input.argv[index + 1] ?? ''] : [],
  );

/**
 * .what = the words of argv that are neither a flag nor the value of one
 * .why = `rhx instinct` takes no positional word, so a stray one is a mistype (a `plan` typed
 *        where `--mode plan` was meant), never a word to drop in silence
 */
const asStrayWords = (input: { argv: string[] }): string[] =>
  input.argv.filter((arg, index) => {
    if (arg === '--' || arg.startsWith('--')) return false;
    const prior = input.argv[index - 1] ?? '';
    const isValueOfFlag =
      prior.startsWith('--') &&
      (FLAGS_VALUED.has(prior.slice(2)) || FLAGS_DISPATCH.has(prior.slice(2)));
    return !isValueOfFlag;
  });

/**
 * .what = the parsed options of `rhx instinct`, or the fault that names the bad flag
 * .why = a typo like `--filtr` must halt, never fall back to a default in silence
 */
export const asInstinctOptionsFromArgv = (input: {
  argv: string[];
}):
  | {
      options: {
        rules: string[];
        refs: string[];
        optionalRules: boolean;
        transcript: string | null;
        filter: InstinctFilter;
        brain: string;
        output: string | null;
        mode: 'plan' | 'apply';
      };
    }
  | { fault: string } => {
  // reject an unknown flag
  const unknown = input.argv
    .filter((arg) => arg.startsWith('--') && arg !== '--')
    .filter((arg) => {
      const name = arg.slice(2);
      return (
        !FLAGS_VALUED.has(name) &&
        !FLAGS_BARE.has(name) &&
        !FLAGS_DISPATCH.has(name)
      );
    });
  if (unknown.length > 0)
    return { fault: `unrecognized flag(s): ${unknown.join(', ')}` };

  // reject a stray word, so a mistyped mode never falls through to a live apply
  const stray = asStrayWords({ argv: input.argv });
  if (stray.length > 0)
    return {
      fault: `unexpected word(s): ${stray.join(', ')}; instinct takes flags only (e.g. --mode plan)`,
    };

  // each valued flag owes a value
  const blank = [...FLAGS_VALUED].find((name) =>
    asFlagValues({ argv: input.argv, name }).some(
      (value) => !value || value.startsWith('--'),
    ),
  );
  if (blank) return { fault: `--${blank} needs a value` };

  // the rules are required
  const rules = asFlagValues({ argv: input.argv, name: 'rules' });
  if (rules.length === 0) return { fault: '--rules <glob> is required' };

  // closed sets
  const optional = asFlagValues({ argv: input.argv, name: 'optional' });
  if (optional.some((value) => value !== 'rules'))
    return { fault: '--optional takes only: rules' };
  const filter =
    asFlagValues({ argv: input.argv, name: 'filter' })[0] ?? 'reply';
  if (filter !== 'reply' && filter !== 'exchange')
    return { fault: `--filter takes reply or exchange, got "${filter}"` };
  const mode = asFlagValues({ argv: input.argv, name: 'mode' })[0] ?? 'apply';
  if (mode !== 'plan' && mode !== 'apply')
    return { fault: `--mode takes plan or apply, got "${mode}"` };

  return {
    options: {
      rules,
      refs: asFlagValues({ argv: input.argv, name: 'refs' }),
      optionalRules: optional.length > 0,
      transcript:
        asFlagValues({ argv: input.argv, name: 'transcript' })[0] ?? null,
      filter,
      brain:
        asFlagValues({ argv: input.argv, name: 'brain' })[0] ??
        INSTINCT_BRAIN_DEFAULT,
      output: asFlagValues({ argv: input.argv, name: 'output' })[0] ?? null,
      mode,
    },
  };
};
