import * as fs from 'fs';
import { BadRequestError, UnexpectedCodePathError } from 'helpful-errors';
import * as os from 'os';
import * as path from 'path';

import type {
  OccurrenceCountRule,
  OccurrenceOutcome,
  OccurrencePattern,
  OccurrenceSpeaker,
} from '@src/domain.objects/Reflector/OccurrenceReport';
import { asOccurrencePatternsOfTemplate } from '@src/domain.operations/reflect/occurrences/asOccurrencePatternsOfTemplate';
import { formatOccurrenceTree } from '@src/domain.operations/reflect/occurrences/formatOccurrenceTree';
import { getAllHumanNamesOfGit } from '@src/domain.operations/reflect/occurrences/getAllHumanNamesOfGit';
import { getOneOccurrenceReport } from '@src/domain.operations/reflect/occurrences/getOneOccurrenceReport';
import { asErrorFacts } from '@src/domain.operations/reflect/tokens/asErrorFacts';
import { formatTokenSpendErrorTree } from '@src/domain.operations/reflect/tokens/formatTokenSpendErrorTree';

/**
 * .what = the usage tree for `--help`
 * .why = a human learns the command from `--help` alone
 */
const USAGE = [
  '🦉 the pond shows what the current carried',
  '',
  '🌕 reflect.on.patterns',
  '   ├─ .what = where a pattern occurs across transcripts, per turn, and whether the turn ended after',
  '   ├─ usage',
  "   │  └─ rhx reflect.on.patterns (--patterns <file> | --pattern '<regex>')... [options]",
  '   ├─ what to look for',
  '   │  ├─ --patterns <file>     repeatable; a yaml list of entries: label, said-by, when, counts-if, regex, why, cure',
  '   │  │  └─ e.g. the achiever excuse template:',
  '   │  │     node_modules/rhachet-roles-bhrain/dist/domain.roles/achiever/templates/excuses.of.abdication.yml',
  "   │  ├─ --pattern '<regex>'   repeatable; case-blind; each is its own row",
  '   │  ├─ --said-by <who>       whose words a --pattern reads (default = clone)',
  '   │  │  ├─ clone              the assistant prose; code, quotes, inline code cut',
  '   │  │  ├─ human              the prompt that opened the turn',
  '   │  │  └─ tool               a tool result',
  '   │  ├─ --when <outcome>      with --said-by tool: which results it reads (default = any)',
  '   │  │  ├─ any                every result',
  '   │  │  └─ error              only a result flagged as an error',
  '   │  └─ --counts-if <rule>    which --pattern matches count (default = any)',
  '   │     ├─ any                any match in the turn',
  "   │     └─ last               only a match that is the turn's last act: no tool call after it",
  '   ├─ what to grade against',
  "   │  └─ --then-human '<regex>'  repeatable; case-blind; a human prompt that matches flags the turn before it",
  '   │     └─ the report then lists which labels caught each flagged turn, and the turns none caught',
  '   ├─ where to look',
  '   │  ├─ --from <selector>     repeatable (default = @current; @all when --in is passed)',
  '   │  │  ├─ @current           this session, else the newest in this dir',
  '   │  │  ├─ @all               every transcript on this machine, with subagents',
  '   │  │  │  ├─ $CLAUDE_CONFIG_DIR/projects and ~/.claude/projects',
  '   │  │  │  └─ actor dirs: ~/git/<org>/<repo> and ~/git/<org>/_worktrees/<tree>',
  '   │  │  ├─ <path>.jsonl       one transcript file',
  '   │  │  ├─ <uuid>             a session id',
  "   │  │  └─ '<glob>'           many transcripts (quote it)",
  '   │  ├─ --in <org>/<repo>     only sessions that ran in a clone or worktree of this repo',
  "   │  └─ --tree '<glob>'       with --in: only worktrees whose branch matches (e.g. 'direct*')",
  '   ├─ notes',
  '   │  ├─ a turn opens at each human prompt; a pattern counts once per turn',
  '   │  ├─ printed text is redacted: home paths, your git name, emails, token-shaped secrets',
  '   │  └─ --help, -h shows this usage',
  '   └─ examples',
  '      ├─ rhx reflect.on.patterns --patterns ./excuses.of.abdication.yml --in <org>/<repo>',
  "      ├─ rhx reflect.on.patterns --patterns ./excuses.of.abdication.yml --in <org>/<repo> --tree 'direct*'",
  "      ├─ rhx reflect.on.patterns --patterns ./excuses.of.abdication.yml --in <org>/<repo> --then-human '\\bgo do it\\b'",
  "      ├─ rhx reflect.on.patterns --pattern 'git stash' --said-by clone --from @all",
  "      └─ rhx reflect.on.patterns --pattern 'hook error' --said-by tool --when error --counts-if last",
  '',
].join('\n');

/**
 * .what = the flags this command reads, plus the outer dispatcher's own
 * .why = `rhachet run --skill <x> --repo <y>` forwards its argv whole, so its own flags
 *        reach us too; they are known and read by naught here
 */
const FLAGS_KNOWN = new Set([
  'from',
  'patterns',
  'pattern',
  'said-by',
  'when',
  'counts-if',
  'then-human',
  'in',
  'tree',
  'help',
  'skill',
  'repo',
  'role',
  'mode',
]);

/**
 * .what = the flags in argv that this command does not read
 */
const asUnknownFlagsFromArgv = (input: { argv: string[] }): string[] =>
  input.argv.filter(
    (arg) =>
      arg.startsWith('--') && arg !== '--' && !FLAGS_KNOWN.has(arg.slice(2)),
  );

/**
 * .what = where to read: the named selectors, else every repo clone for a repo filter, else the current
 */
const asSelectorsFromArgv = (input: {
  argv: string[];
  repo: { org: string; name: string } | null;
}): string[] => {
  const named = asValuesOfFlag({ argv: input.argv, flag: 'from' });
  if (named.length > 0) return named;
  return [input.repo ? '@all' : '@current'];
};

const SPEAKERS: OccurrenceSpeaker[] = ['clone', 'human', 'tool'];
const OUTCOMES: OccurrenceOutcome[] = ['any', 'error'];
const COUNT_RULES: OccurrenceCountRule[] = ['any', 'last'];

/**
 * .what = every value passed for one flag, in order
 * .why = a flag with no value is a slip; it halts and names the flag
 */
const asValuesOfFlag = (input: { argv: string[]; flag: string }): string[] =>
  input.argv.flatMap((arg, index) => {
    if (arg !== `--${input.flag}`) return [];
    const value = input.argv[index + 1];
    if (value === undefined || value.startsWith('--'))
      throw new BadRequestError(`--${input.flag} needs a value`, {
        hint: 'see --help for its values',
        hintRun: 'rhx reflect.on.patterns --help',
      });
    return [value];
  });

/**
 * .what = the one value of a single-use flag, or null when absent
 */
const asValueOfFlag = (input: {
  argv: string[];
  flag: string;
}): string | null => {
  const values = asValuesOfFlag(input);
  if (values.length > 1)
    throw new BadRequestError(`--${input.flag} may be passed once`, {
      values,
      hint: `pass --${input.flag} once, with the one value you want`,
      hintRun: 'rhx reflect.on.patterns --help',
    });
  return values[0] ?? null;
};

/**
 * .what = one closed-set flag value, checked against its set
 */
const asOneOf = <TValue extends string>(input: {
  flag: string;
  value: string | null;
  options: TValue[];
  fallback: TValue;
}): TValue => {
  if (input.value === null) return input.fallback;
  const found = input.options.find((option) => option === input.value);
  if (!found)
    throw new BadRequestError(`--${input.flag} is not one of its values`, {
      value: input.value,
      options: input.options,
      hint: `pass one of: ${input.options.join(', ')}`,
    });
  return found;
};

/**
 * .what = the patterns argv names: each --patterns file's, then each --pattern
 */
const asPatternsFromArgv = (input: { argv: string[] }): OccurrencePattern[] => {
  const templates = asValuesOfFlag({ argv: input.argv, flag: 'patterns' });
  const saidBy = asOneOf({
    flag: 'said-by',
    value: asValueOfFlag({ argv: input.argv, flag: 'said-by' }),
    options: SPEAKERS,
    fallback: 'clone',
  });
  const when = asOneOf({
    flag: 'when',
    value: asValueOfFlag({ argv: input.argv, flag: 'when' }),
    options: OUTCOMES,
    fallback: 'any',
  });
  if (when === 'error' && saidBy !== 'tool')
    throw new BadRequestError('--when error needs --said-by tool', {
      saidBy,
      hint: 'only a tool result has an outcome; drop --when, or pass --said-by tool',
      hintRun:
        "rhx reflect.on.patterns --pattern 'hook error' --said-by tool --when error",
    });
  const countsIf = asOneOf({
    flag: 'counts-if',
    value: asValueOfFlag({ argv: input.argv, flag: 'counts-if' }),
    options: COUNT_RULES,
    fallback: 'any',
  });
  const custom = asValuesOfFlag({ argv: input.argv, flag: 'pattern' }).map(
    (source): OccurrencePattern => ({
      label: source,
      saidBy,
      when,
      countsIf,
      regex: asRegex({ source }),
      why: null,
      cure: null,
      answeredBy: null,
    }),
  );
  const patterns = [
    ...templates.flatMap((template) => asPatternsOfFile({ path: template })),
    ...custom,
  ];
  if (patterns.length === 0)
    throw new BadRequestError('naught to look for', {
      hint: 'pass --patterns <file> or --pattern <regex>',
      hintRun: "rhx reflect.on.patterns --pattern 'blocked on'",
    });
  return patterns;
};

/**
 * .what = the patterns one template file declares, or a halt that names the absent file
 */
const asPatternsOfFile = (input: { path: string }): OccurrencePattern[] => {
  const pathAbsolute = path.isAbsolute(input.path)
    ? input.path
    : path.join(process.cwd(), input.path);
  if (!fs.existsSync(pathAbsolute))
    throw new BadRequestError('--patterns file not found', {
      path: input.path,
      hint: 'pass the path to a yaml template, relative to the repo root',
    });
  return asOccurrencePatternsOfTemplate({
    text: fs.readFileSync(pathAbsolute, 'utf8'),
    path: input.path,
  });
};

/**
 * .what = a --pattern source compiled case-blind, or a halt that names it
 */
const asRegex = (input: { source: string }): RegExp => {
  try {
    return new RegExp(input.source, 'i');
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new BadRequestError('--pattern is not a valid regex', {
      pattern: input.source,
      why: error.message,
      hint: 'escape regex characters, or quote the pattern so the shell passes it whole',
    });
  }
};

/**
 * .what = the --in repo as org and name, or null when absent
 */
const asRepoFromArgv = (input: {
  argv: string[];
}): { org: string; name: string } | null => {
  const value = asValueOfFlag({ argv: input.argv, flag: 'in' });
  if (value === null) return null;
  const [org, name, ...rest] = value.split('/');
  if (!org || !name || rest.length > 0)
    throw new BadRequestError('--in takes <org>/<repo>', {
      value,
      hintRun:
        "rhx reflect.on.patterns --pattern 'blocked on' --in <org>/<repo>",
    });
  return { org, name };
};

/**
 * .what = cli entrypoint for reflect.on.patterns
 * .why = reports where a set of patterns occurs across transcripts, as a tree; exit 2 on a
 *        constraint, exit 1 on a malfunction, each with its cause on stderr
 */
export const reflectOnPatterns = async (): Promise<void> => {
  // a reader that closes the pipe early (`| head`) ends the run quietly
  process.stdout.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EPIPE') return;
    throw error;
  });
  const argv = process.argv;
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(USAGE);
    return;
  }

  try {
    // an unknown flag halts before any read
    const unknownFlags = asUnknownFlagsFromArgv({ argv });
    if (unknownFlags.length > 0)
      throw new BadRequestError('unrecognized flag(s)', {
        flags: unknownFlags,
        hint: 'see --help for every flag',
        hintRun: 'rhx reflect.on.patterns --help',
      });

    // what to look for, and where
    const patterns = asPatternsFromArgv({ argv });
    const repo = asRepoFromArgv({ argv });
    const tree = asValueOfFlag({ argv, flag: 'tree' });
    if (tree !== null && repo === null)
      throw new BadRequestError('--tree needs --in', {
        hint: 'a tree is a worktree of one repo; name the repo',
        hintRun: `rhx reflect.on.patterns --pattern 'blocked on' --in <org>/<repo> --tree '${tree}'`,
      });
    const selectors = asSelectorsFromArgv({ argv, repo });

    // a corpus read can run minutes; progress rides stderr, so stdout stays the one tree
    const home = process.env.HOME ?? os.homedir();
    const report = await getOneOccurrenceReport(
      {
        selectors,
        patterns,
        replies: asValuesOfFlag({ argv, flag: 'then-human' }).map((source) =>
          asRegex({ source }),
        ),
        repo,
        tree,
        cwd: process.cwd(),
        env: {
          CLAUDE_CONFIG_DIR: process.env.CLAUDE_CONFIG_DIR ?? null,
          CLAUDE_CODE_SESSION_ID: process.env.CLAUDE_CODE_SESSION_ID ?? null,
          HOME: home,
        },
      },
      { onProgress: genProgressWriter() },
    );
    process.stdout.write(
      formatOccurrenceTree({
        report,
        home,
        names: getAllHumanNamesOfGit({ cwd: process.cwd() }),
      }),
    );
  } catch (error) {
    // .note = the exit code is set, never forced, so a piped stderr drains whole
    if (error instanceof BadRequestError) {
      process.stderr.write(
        formatTokenSpendErrorTree({
          surface: 'reflect.on.patterns',
          header: '✋ ConstraintError',
          ...asErrorFacts({ error }),
        }),
      );
      process.exitCode = 2;
      return;
    }
    if (error instanceof UnexpectedCodePathError) {
      process.stderr.write(
        formatTokenSpendErrorTree({
          surface: 'reflect.on.patterns',
          header: '💥 MalfunctionError',
          ...asErrorFacts({ error }),
        }),
      );
      process.exitCode = 1;
      return;
    }
    throw error;
  }
};

/**
 * .what = a progress writer that prints one stderr line per 10% step of a corpus read
 * .why = a silent wait reads as a hang; a line per file would bury the terminal
 * .note = a corpus of one file prints naught; its wait is a blink
 */
const genProgressWriter = (): ((progress: {
  read: number;
  total: number;
}) => void) => {
  // .note = deliberate mutation: the last step printed is private to this writer
  const state = { stepLast: 0 };
  return ({ read, total }) => {
    if (total < 2) return;
    const step = Math.floor((read / total) * 10);
    if (step <= state.stepLast) return;
    state.stepLast = step;
    process.stderr.write(`   ⏳ read ${read}/${total} transcripts\n`);
  };
};
