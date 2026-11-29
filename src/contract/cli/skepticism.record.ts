import { asDidYouKnowLines } from '@src/domain.operations/asDidYouKnowLines';
import { getInvocationArgs } from '@src/domain.operations/cli/getInvocationArgs';
import { getRouteBind } from '@src/domain.operations/route/bind/getRouteBind';
import { asSkepticismDir } from '@src/domain.operations/skepticism/asSkepticismDir';
import {
  asSkepticismRecordCallFromArgv,
  type SkepticismRecordCall,
} from '@src/domain.operations/skepticism/asSkepticismRecordCallFromArgv';
import { asSkepticismRecordRows } from '@src/domain.operations/skepticism/asSkepticismRecordRows';
import { getAllSkepticismRecordVerdicts } from '@src/domain.operations/skepticism/getAllSkepticismRecordVerdicts';
import { setSkepticismRecord } from '@src/domain.operations/skepticism/setSkepticismRecord';

import * as path from 'node:path';
import { asCliFaultOfError } from './asCliFaultOfError';
import { asCliParseRefusal } from './asCliParseRefusal';

/**
 * .what = the usage tree for `--help`
 * .why = a human learns the command from `--help` alone
 */
const USAGE = [
  '🦉 the durable record of skepticism',
  '',
  '⚗️ skepticism.record',
  '   ├─ .what = write one record of a skepticized claim, or read each with whether it still holds',
  '   ├─ usage',
  "   │  ├─ rhx skepticism.record set --slug stage-is-prep --claim '<claim>' --read '<the read>' --source-path serverless.yml",
  "   │  ├─ rhx skepticism.record set --slug tests-pass --claim '<claim>' --read '<the read>' --source-command '<cmd>' --source-exit 0",
  '   │  └─ rhx skepticism.record get [--slug <slug>]',
  '   ├─ options',
  '   │  ├─ --slug <slug>             the claim, kebab-case; a reply cites it as (record: <slug>)',
  '   │  ├─ --claim <text>            the claim, one line',
  '   │  ├─ --read <text>             the read that backs it, one line',
  '   │  ├─ --source-path <file>      the file it read, from the repo root; hashed now',
  '   │  ├─ --source-command <cmd>    or the command it ran, in place of --source-path',
  '   │  ├─ --source-exit <code>      the exit code that command returned; required with --source-command',
  '   │  └─ --help, -h                show this usage',
  '   └─ notes',
  '      ├─ the records live in .skepticism/ of the bound route, or of the repo where none is bound',
  '      ├─ a file record goes stale the moment its source changes; the instinct flags a stale citation',
  '      └─ a command record is never re-run, so its staleness goes unchecked',
  '',
].join('\n');

/**
 * .what = `set`: write the record, then name what was written
 */
const runSet = async (input: {
  repoRoot: string;
  dir: string;
  call: Extract<SkepticismRecordCall, { verb: 'set' }>;
}): Promise<void> => {
  const result = await setSkepticismRecord({
    dir: input.dir,
    cwd: input.repoRoot,
    slug: input.call.slug,
    claim: input.call.claim,
    read: input.call.read,
    source: input.call.source,
  });
  const sourceShown =
    result.record.source.kind === 'path'
      ? `${result.record.source.path} (sha256 ${result.record.source.sha256.slice(0, 12)})`
      : `${result.record.source.command} → exit ${result.record.source.exit}`;
  process.stdout.write(
    [
      '🦉 so it is',
      '',
      `⚗️ skepticism.record set --slug ${result.record.slug}`,
      `   ├─ case: ${path.relative(input.repoRoot, result.caseFile)}`,
      `   ├─ index: ${path.relative(input.repoRoot, result.indexFile)}`,
      `   ├─ source: ${sourceShown}`,
      `   └─ cite it as: (record: ${result.record.slug})`,
      '',
    ].join('\n'),
  );
};

/**
 * .what = `get`: each record with whether it still holds, and each case that does not parse
 */
const runGet = async (input: {
  repoRoot: string;
  dir: string;
  call: Extract<SkepticismRecordCall, { verb: 'get' }>;
}): Promise<void> => {
  const found = await getAllSkepticismRecordVerdicts({
    dir: input.dir,
    cwd: input.repoRoot,
    slug: input.call.slug,
  });
  const rows = asSkepticismRecordRows(found);

  // a case that does not parse carries its fix, as the `--slug` refusal for it does
  const hints =
    found.faults.length > 0
      ? [
          'repair the case file, or write it again with: rhx skepticism.record set',
        ]
      : [];
  process.stdout.write(
    [
      '🦉 so it is',
      '',
      input.call.slug
        ? `⚗️ skepticism.record get --slug ${input.call.slug}`
        : '⚗️ skepticism.record get',
      `   ├─ dir: ${path.relative(input.repoRoot, input.dir) || '.'}`,
      `   └─ records: ${rows.length}`,
      ...rows.map(
        (row, index) =>
          `      ${index === rows.length - 1 ? '└─' : '├─'} ${row}`,
      ),
      ...asDidYouKnowLines({ rows: hints }),
      '',
    ].join('\n'),
  );
};

/**
 * .what = cli entrypoint for skepticism.record
 * .why = the one writer of `.skepticism/`, so a case and its index row land together; exit 2 on a
 *        constraint, with the fix
 */
export const skepticismRecord = async (): Promise<void> => {
  const argv = getInvocationArgs(process.argv);
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(USAGE);
    return;
  }

  // a bad flag halts before any read
  const parsed = asSkepticismRecordCallFromArgv({ argv });
  if ('fault' in parsed) {
    process.stderr.write(
      asCliParseRefusal({
        skill: 'skepticism.record',
        fault: parsed.fault,
        hint: null,
      }),
    );
    process.exitCode = 2;
    return;
  }

  try {
    const repoRoot = process.cwd();
    const dir = asSkepticismDir({
      repoRoot,
      route: (await getRouteBind())?.route ?? null,
    });
    if (parsed.call.verb === 'set')
      await runSet({ repoRoot, dir, call: parsed.call });
    if (parsed.call.verb === 'get')
      await runGet({ repoRoot, dir, call: parsed.call });
  } catch (error) {
    const fault = asCliFaultOfError({ error, skill: 'skepticism.record' });
    if (!fault) throw error;
    process.stderr.write(fault.stderr);
    process.exitCode = fault.exitCode;
  }
};
