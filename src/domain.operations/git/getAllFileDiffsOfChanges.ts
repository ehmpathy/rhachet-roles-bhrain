import { execFileSync } from 'child_process';
import { UnexpectedCodePathError } from 'helpful-errors';

import type { FileChange } from './getAllFileChangesFromRange';
import type { FileDiff } from './getAllFileDiffsFromRange';
import { MAX_BYTES_OF_ONE_GIT_READ } from './MAX_BYTES_OF_ONE_GIT_READ';

/**
 * .what = how many tracked paths one batched `git diff` reads
 * .why = one git per batch, not one shell and one git per file; 200 paths keeps the argv
 *        far under any host's arg limit, and a 46-diff branch still reads in one call
 */
export const PATHS_PER_GIT_DIFF_BATCH = 200;

/**
 * .what = the options every git read here passes to `execFileSync`
 * .why = one home: utf-8 text, git's stderr piped into the error, the shared read limit
 */
const GIT_READ_OPTIONS = {
  encoding: 'utf-8',
  stdio: 'pipe',
  maxBuffer: MAX_BYTES_OF_ONE_GIT_READ,
} as const;

/**
 * .what = the UnexpectedCodePathError a failed patch read throws, with its command and context
 * .why = the guard catches exactly the classes `getOneGitOutput` declares, and turns each into
 *        a lane malfunction. a raw child_process error is a plain `Error`, which slips past that
 *        catch and ends the whole guard pass on a stack trace — so the patch reads throw the
 *        same class, with the same fields, as the selection's reads
 */
const asGitPatchReadError = (input: {
  args: string[];
  cwd: string;
  error: unknown;
}): Error =>
  new UnexpectedCodePathError('a git patch read failed', {
    cmd: ['git', ...input.args].join(' '),
    cwd: input.cwd,
    stderr: String((input.error as { stderr?: unknown }).stderr ?? ''),
    message: String(
      (input.error as { message?: unknown }).message ?? input.error,
    ),
  });

/**
 * .what = each change, with its patch read against the base that selected it
 * .why = named so the orchestrator reads as one act rather than a simulated loop
 *
 * .note = tracked plain paths read in batches of `PATHS_PER_GIT_DIFF_BATCH`, one `git diff`
 *         each, through `execFileSync` (no shell). a path git would quote, or a pathspec
 *         would read as a glob, an untracked file, and a batch past the read limit read one
 *         diff each. every diff is byte-identical to the per-file read
 *
 * .note = its own file (rule.require.single-responsibility), so a caller that selects
 *         first and reads patches only for the changes it keeps (`getAllFileDiffsOfTargets`)
 *         pays for the KEPT changes, never for every change the range has
 */
export const getAllFileDiffsOfChanges = (input: {
  changes: FileChange[];
  baseArgs: string;
  cwd: string;
}): FileDiff[] => {
  // read every batchable tracked path, a batch at a time
  const diffsBatchedByPath = getAllTrackedDiffsInBatches({
    paths: input.changes.filter(isChangeBatchable).map((change) => change.path),
    baseArgs: input.baseArgs,
    cwd: input.cwd,
  });

  // emit each change in input order, from its batch or its own read
  return input.changes.map((change) => ({
    path: change.path,
    changeKind: change.changeKind,
    diff: getOneFileDiffOfChange({
      change,
      diffsBatchedByPath,
      baseArgs: input.baseArgs,
      cwd: input.cwd,
    }),
  }));
};

/**
 * .what = whether a change may ride a batched `git diff`
 * .why = a batch splits back into files by its `diff --git a/<p> b/<p>` headers; only a
 *        path git prints verbatim, and that a pathspec reads literally, splits back with no doubt
 */
const isChangeBatchable = (change: FileChange): boolean =>
  change.tracked &&
  change.changeKind !== 'deleted' &&
  /^[A-Za-z0-9._/@+,=-]+$/.test(change.path);

/**
 * .what = the patch for one change: a deleted marker, its batch slice, or its own read
 * .why = a deleted file carries a marker only — no diff, no content (per vision) — and
 *        an untracked file has no base to diff against, so it diffs against /dev/null
 */
const getOneFileDiffOfChange = (input: {
  change: FileChange;
  diffsBatchedByPath: Record<string, string>;
  baseArgs: string;
  cwd: string;
}): string | null => {
  if (input.change.changeKind === 'deleted') return null;
  if (!input.change.tracked)
    return getOneUntrackedFileDiff({ path: input.change.path, cwd: input.cwd });
  const diffBatched = input.diffsBatchedByPath[input.change.path];
  if (diffBatched !== undefined) return diffBatched;
  return getOneTrackedFileDiff({
    baseArgs: input.baseArgs,
    path: input.change.path,
    cwd: input.cwd,
  });
};

/**
 * .what = the diff of every given tracked path, keyed by path, one `git diff` per batch
 * .why = item 21: one process per batch in place of a shell and a git per file
 * .note = a path with no diff output reads as '', as its own read would return
 * .note = a batch past the read limit (ENOBUFS) is left out, so each of its paths reads
 *         alone; one stderr line says so
 */
const getAllTrackedDiffsInBatches = (input: {
  paths: string[];
  baseArgs: string;
  cwd: string;
}): Record<string, string> => {
  const batches = asBatches({
    items: input.paths,
    size: PATHS_PER_GIT_DIFF_BATCH,
  });
  const entries = batches.flatMap((paths) =>
    getAllDiffEntriesOfBatch({
      paths,
      baseArgs: input.baseArgs,
      cwd: input.cwd,
    }),
  );
  return Object.fromEntries(entries);
};

/**
 * .what = the items, cut into consecutive batches of at most `size`
 * .why = named so the batch loop reads as one act
 */
const asBatches = <T>(input: { items: T[]; size: number }): T[][] =>
  Array.from(
    { length: Math.ceil(input.items.length / input.size) },
    (_, index) =>
      input.items.slice(index * input.size, (index + 1) * input.size),
  );

/**
 * .what = the [path, diff] entries of one batch, or none if the batch overflowed the read
 * .why = one `git diff --no-renames <base> -- <paths>`, split back into files
 * .note = `--no-renames` matches the per-file read, where a single pathspec can never pair
 *         a rename's two sides
 */
const getAllDiffEntriesOfBatch = (input: {
  paths: string[];
  baseArgs: string;
  cwd: string;
}): Array<[string, string]> => {
  const args = [
    'diff',
    '--no-renames',
    ...asGitArgsOfBase({ baseArgs: input.baseArgs }),
    '--',
    ...input.paths,
  ];
  const stdout = getOneGitOutputOrOverflow({ args, cwd: input.cwd });

  // an overflowed batch reads per file instead
  if (stdout === null) {
    process.stderr.write(
      `[review.diff] batch of ${input.paths.length} paths overflowed the pipe buffer; read per file instead\n`,
    );
    return [];
  }

  // split the batch back into files, by header
  const diffsByPath = asDiffsByPathFromBatch({ stdout });
  return input.paths.map((path) => [path, diffsByPath[path] ?? '']);
};

/**
 * .what = a batch's stdout, split into one diff per `diff --git a/<p> b/<p>` header
 * .why = the batch prints each file's patch after its header; a header names its path twice
 */
const asDiffsByPathFromBatch = (input: {
  stdout: string;
}): Record<string, string> => {
  const chunks = input.stdout
    .split(/^(?=diff --git )/m)
    .filter((chunk) => chunk.length > 0);
  return Object.fromEntries(
    chunks.map((chunk) => [asPathOfDiffChunk({ chunk }), chunk]),
  );
};

/**
 * .what = the path a diff chunk's header names
 * .why = the header is `diff --git a/<p> b/<p>`; for a verbatim path the two halves are equal,
 *        so the path is the first half of what follows `a/`
 */
const asPathOfDiffChunk = (input: { chunk: string }): string => {
  const header = input.chunk.slice(0, input.chunk.indexOf('\n'));
  const rest = header.slice('diff --git a/'.length);
  return rest.slice(0, (rest.length - ' b/'.length) / 2);
};

/**
 * .what = the base, as git argv
 * .why = the base arrives as one token (a sha, `HEAD`, `--staged`); argv carries it with no shell
 */
const asGitArgsOfBase = (input: { baseArgs: string }): string[] =>
  input.baseArgs.split(/\s+/).filter((arg) => arg.length > 0);

/**
 * .what = git's stdout, or null when the read overflowed the read limit
 * .why = an overflow is the one fault a per-file read can cure; every other fault throws
 */
const getOneGitOutputOrOverflow = (input: {
  args: string[];
  cwd: string;
}): string | null => {
  try {
    return execFileSync('git', input.args, {
      cwd: input.cwd,
      ...GIT_READ_OPTIONS,
    });
  } catch (error) {
    if ((error as { code?: unknown }).code === 'ENOBUFS') return null;
    throw asGitPatchReadError({ args: input.args, cwd: input.cwd, error });
  }
};

/**
 * .what = derives the patch text for a single tracked file within a range
 * .why = supplies the diff hunks for a path that cannot ride a batch
 * .note = argv, no shell: a path's `$`, backtick, or quote reaches git verbatim
 * .note = a failed read throws only `UnexpectedCodePathError` (`asGitPatchReadError`), the
 *         class the guard catches, per `getOneGitOutput`; stdio is piped so git's stderr
 *         rides inside the error
 */
const getOneTrackedFileDiff = (input: {
  baseArgs: string;
  path: string;
  cwd: string;
}): string => {
  const args = [
    'diff',
    ...asGitArgsOfBase({ baseArgs: input.baseArgs }),
    '--',
    input.path,
  ];
  try {
    return execFileSync('git', args, { cwd: input.cwd, ...GIT_READ_OPTIONS });
  } catch (error) {
    throw asGitPatchReadError({ args, cwd: input.cwd, error });
  }
};

/**
 * .what = derives the patch text for a single untracked new file
 * .why = untracked files never appear in git diff <base>, so we diff against
 *        /dev/null to render a new-file patch (all lines added)
 * .note = git diff --no-index exits non-zero (code 1) when files differ, yet
 *         still prints a valid patch — we capture stdout and do not throw on it
 * .note = every other failure throws only `UnexpectedCodePathError`, as the tracked read does
 */
const getOneUntrackedFileDiff = (input: {
  path: string;
  cwd: string;
}): string => {
  const args = ['diff', '--no-index', '--', '/dev/null', input.path];
  try {
    return execFileSync('git', args, { cwd: input.cwd, ...GIT_READ_OPTIONS });
  } catch (error) {
    // allowlist only git diff --no-index's exit code 1 (the "files differ"
    // signal), which prints a valid patch on stdout. any other status (real
    // failure: bad usage, permission denied, gone path) is wrapped with context.
    const status = (error as { status?: number }).status;
    const stdout = (error as { stdout?: string | Buffer }).stdout;
    if (status === 1 && stdout !== undefined) return stdout.toString();
    throw asGitPatchReadError({ args, cwd: input.cwd, error });
  }
};
