import { ConstraintError } from 'helpful-errors';

import { getInvocationArgs } from '@src/domain.operations/cli/getInvocationArgs';
import { asInstinctOptionsFromArgv } from '@src/domain.operations/instinct/asInstinctOptionsFromArgv';
import { formatInstinctResultTree } from '@src/domain.operations/instinct/formatInstinctResultTree';
import { stepInstinct } from '@src/domain.operations/instinct/stepInstinct';
import { getRouteBind } from '@src/domain.operations/route/bind/getRouteBind';
import { asSkepticismDir } from '@src/domain.operations/skepticism/asSkepticismDir';
import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import {
  accessSync,
  constants,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname } from 'node:path';
import { asCliFaultOfError } from './asCliFaultOfError';
import { asCliParseRefusal } from './asCliParseRefusal';
import { asOnStopPayload } from './asOnStopPayload';

/**
 * .what = the usage tree for `--help`
 * .why = a human learns the command from `--help` alone
 */
const USAGE = [
  '🦉 a quiet voice at the end of the turn',
  '',
  '🫧 instinct',
  '   ├─ .what = one instinct ask: judge what the seat said this turn against a set of rules',
  '   ├─ usage',
  '   │  └─ rhx instinct --rules <glob> [--refs <glob>] --transcript <path|@stdin> [--filter reply|exchange]',
  '   ├─ options',
  '   │  ├─ --rules <glob>        the judge rules; repeatable (required)',
  '   │  ├─ --refs <glob>         worked examples beside the rules; repeatable',
  '   │  ├─ --optional rules      no rule matched → skip with 0 concerns, exit 0',
  '   │  ├─ --transcript <path>   a .jsonl session transcript (required); @stdin reads it from a piped onStop payload',
  '   │  ├─ --filter <which>      which slice of the turn to judge',
  '   │  │  ├─ reply              the seat text since the last human prompt (default)',
  '   │  │  └─ exchange           that prompt too, then the reply',
  '   │  ├─ --brain <slug>        default: claude/code/haiku',
  '   │  ├─ --output <path>       also write the result tree to this path',
  '   │  ├─ --mode plan           show the text it would judge; call no brain',
  '   │  └─ --help, -h            show this usage',
  '   └─ examples',
  '      ├─ name the instincts dir once',
  '      │  └─ I=.agent/repo=bhrain/role=skeptic/briefs/instincts',
  '      ├─ plan one judge pass over a transcript, with no brain',
  '      │  └─ rhx instinct --rules "$I/judge/*.md" --transcript ./t.jsonl --mode plan',
  "      └─ ask with one instinct's rules and its worked cases",
  '         └─ rhx instinct --rules "$I/judge/*.md" --rules "$I/question-assumptions/rule.*.md" --refs "$I/question-assumptions/case=*.md" --transcript ./t.jsonl',
  '',
].join('\n');

/**
 * .what = the transcript path from an onStop payload on stdin, or null
 * .why = a hook hands the session's transcript as `transcript_path`; a hand run names it
 */
const getTranscriptPathFromStdin = (): string | null => {
  if (process.stdin.isTTY) return null;
  const raw = readFileSync(0, 'utf-8').trim();
  if (!raw) return null;
  const payload = asOnStopPayload({ raw, skill: 'instinct' });
  return typeof payload.transcript_path === 'string'
    ? payload.transcript_path
    : null;
};

/**
 * .what = the instinct's run, from a parsed call to a rendered tree
 * .why = one body the entrypoint wraps, so every fault it throws lands as one header
 */
const runInstinct = async (input: {
  options: Extract<
    ReturnType<typeof asInstinctOptionsFromArgv>,
    { options: unknown }
  >['options'];
}): Promise<void> => {
  // the transcript: a path, or `@stdin` to read it from a piped onStop payload; stdin is read
  // only when the caller declared it (rule.require.explicit-stdin-flags)
  const transcriptPath =
    input.options.transcript === '@stdin'
      ? getTranscriptPathFromStdin()
      : input.options.transcript;
  if (!transcriptPath)
    throw new ConstraintError('instinct: no transcript to read', {
      hint:
        input.options.transcript === '@stdin'
          ? 'pipe an onStop payload that holds transcript_path'
          : 'pass --transcript <path>, or --transcript @stdin with an onStop payload piped',
    });

  // a path that cannot be written is refused before the brain is paid
  const { output, ...options } = input.options;
  if (output) getOutputFileProbed({ output });

  // ask
  const result = await stepInstinct({
    ...options,
    transcriptPath,
    cwd: process.cwd(),
    entry: null,
    requires: null,
    entries: null,
    cites: [],
    recordsDir: asSkepticismDir({
      repoRoot: process.cwd(),
      route: (await getRouteBind())?.route ?? null,
    }),
    logDir: null,
  });

  // render
  const tree = formatInstinctResultTree({ result });
  process.stdout.write(tree);

  // keep the render where the caller asked, as review's --output does; a path that cannot be
  // written is the caller's to fix
  if (output) setOutputFile({ output, tree });
};

/**
 * .what = run one write act on the --output path; a path the caller cannot write lands as a constraint
 * .why = one errno map, for the probe before the ask and the write after it
 */
const withOutputConstraint = (input: {
  output: string;
  act: () => void;
}): void => {
  try {
    input.act();
  } catch (error) {
    const why = Object.entries(CAUSE_OF_OUTPUT_ERRNO).find(([code]) =>
      isErrnoOfCode({ error, code }),
    )?.[1];
    if (!why) throw error;
    throw new ConstraintError('instinct: --output cannot be written', {
      output: input.output,
      why,
      hint: 'name a path you can write',
    });
  }
};

/**
 * .what = the cause a caller reads, per errno an --output path can meet
 */
const CAUSE_OF_OUTPUT_ERRNO: Record<string, string> = {
  EACCES: 'no write access to the path',
  EISDIR: 'the path is a dir',
  ENOTDIR: 'a part of the path is a file',
  EROFS: 'the filesystem is read-only',
};

/**
 * .what = probe the --output path before the ask
 * .why = an unwritable path found after the ask throws away a paid verdict
 */
const getOutputFileProbed = (input: { output: string }): void =>
  withOutputConstraint({
    output: input.output,
    act: () => {
      mkdirSync(dirname(input.output), { recursive: true });
      const found = statSync(input.output, { throwIfNoEntry: false });
      if (found?.isDirectory())
        throw Object.assign(new Error('output is a dir'), { code: 'EISDIR' });
      accessSync(found ? input.output : dirname(input.output), constants.W_OK);
    },
  });

/**
 * .what = write the render to the caller's --output path
 * .why = an absent dir is made; a path the caller cannot write lands as a constraint
 */
const setOutputFile = (input: { output: string; tree: string }): void =>
  withOutputConstraint({
    output: input.output,
    act: () => {
      mkdirSync(dirname(input.output), { recursive: true });
      writeFileSync(input.output, input.tree);
    },
  });

/**
 * .what = cli entrypoint for instinct
 * .why = the primitive every role's instinct composes; exit 2 on a bad flag, with the fix
 */
export const instinct = async (): Promise<void> => {
  // the eval-mode offset and the `--` are the paved helper's to strip
  const argv = getInvocationArgs(process.argv);
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(USAGE);
    return;
  }

  // a bad flag halts before any read
  const parsed = asInstinctOptionsFromArgv({ argv });
  if ('fault' in parsed) {
    process.stderr.write(
      asCliParseRefusal({
        skill: 'instinct',
        fault: parsed.fault,
        hint: null,
      }),
    );
    process.exitCode = 2;
    return;
  }

  // run; a constraint lands as ✋ at exit 2, a malfunction as 💥 at exit 1, never a stack. an
  // error of no known class is a defect, and rethrows
  try {
    await runInstinct({ options: parsed.options });
  } catch (error) {
    const fault = asCliFaultOfError({ error, skill: 'instinct' });
    if (!fault) throw error;
    process.stderr.write(fault.stderr);
    process.exitCode = fault.exitCode;
  }
};
