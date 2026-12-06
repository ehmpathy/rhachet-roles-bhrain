import { execSync } from 'child_process';
import { basename, join, relative } from 'path';

import { initResearchDir } from '@src/domain.operations/research/init/initResearchDir';
import { asResearchRefusalText } from '@src/domain.operations/research/render/asResearchRefusalText';
import { computeBindOutput } from '@src/domain.operations/research/render/computeBindOutput';
import { computeFooterOutput } from '@src/domain.operations/research/render/computeFooterOutput';
import { computeOutputTree } from '@src/domain.operations/research/render/computeOutputTree';
import { isCallerConstraintError } from '@src/utils/isCallerConstraintError';

/**
 * .what = cli entrypoint for init.research skill
 * .why = enables shell invocation via package-level import
 */
export const researchInit = async (): Promise<void> => {
  // detect argv offset: in node -e mode, args start at index 1 (no entrypoint path)
  // detect by checking if argv[1] looks like a flag rather than a file path
  const firstArgIsFlag =
    process.argv[1]?.startsWith('--') || process.argv[1]?.startsWith('-');
  const argvOffset = firstArgIsFlag ? 1 : 2;

  // `--name=x` reads as `--name x`, so both forms a human may type are honored
  const args = process.argv
    .slice(argvOffset)
    .flatMap((arg) =>
      /^--(name|dir|open)=/.test(arg)
        ? [arg.slice(0, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1)]
        : [arg],
    );

  // check for help flag
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`usage: rhx init.research --name <name> [--dir <directory>] [--open <editor>]

options:
  --name <name>     research topic slug (required)
  --dir <directory> target directory (default: cwd)
  --open <editor>   open wish file in specified editor after init

prerequisite:
  the probes read the web through bhrowser, headfull as a ghost (rhachet-roles-bhrowser@0.3, linux only).
  init prints the setup steps: install, link, chromium, and the allowances a clone needs.

examples:
  rhx init.research --name consensus-algorithms
  rhx init.research --name ddd-patterns --dir /path/to/project
  rhx init.research --name supply-chain --open cursor`);
    process.exit(0);
  }

  // parse args
  let name: string | null = null;
  let dir: string | undefined;
  let openEditor: string | undefined;

  // a flag's value is the next arg, unless that arg is itself a flag: `--name --open code` must
  // never name a route `--open`. an absent value still sets the flag to '', so the checks below
  // can name the fix
  const getFlagValue = (index: number): string => {
    const value = args[index + 1];
    return value && !value.startsWith('-') ? value : '';
  };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--name') {
      name = getFlagValue(i) || null;
      if (name) i++;
    } else if (arg === '--dir') {
      dir = getFlagValue(i);
      if (dir) i++;
    } else if (arg === '--open') {
      openEditor = getFlagValue(i);
      if (openEditor) i++;
    }
  }

  // validate required args before expensive imports
  if (!name) {
    console.error('✋ ConstraintError: --name is required');
    console.error('');
    console.error('fix: name the research topic, for example:');
    console.error('  rhx init.research --name consensus-algorithms');
    process.exit(2);
  }

  // validate --dir has a value if provided; a bare --dir must not fall back to the cwd in silence
  if (dir !== undefined && dir.trim() === '') {
    console.error('✋ ConstraintError: --dir requires a directory');
    console.error('');
    console.error(
      'fix: name the directory to lay the research in, for example:',
    );
    console.error(
      '  rhx init.research --name consensus-algorithms --dir ./sub',
    );
    process.exit(2);
  }

  // validate --open has a value if provided
  if (openEditor !== undefined && openEditor.trim() === '') {
    console.error('✋ ConstraintError: --open requires an editor name');
    console.error('');
    console.error('fix: name the editor to open the wish with, for example:');
    console.error(
      '  rhx init.research --name consensus-algorithms --open code',
    );
    process.exit(2);
  }

  // run the init; a caller-fixable refusal (a protected branch, a prior bind) prints its header
  // and exits 2. any other error is a defect, so its stack surfaces (rule.forbid.failhide)
  const result = await initResearchDir({ name, dir }).catch((error) => {
    if (!isCallerConstraintError(error)) throw error;
    console.error(asResearchRefusalText({ error }));
    process.exit(2);
  });

  // render tree-style output
  const treeOutput = computeOutputTree({
    created: result.created,
    kept: result.kept,
    updated: [],
  });
  console.log(treeOutput);

  // compute relative path to wish file from cwd; researchDir is relative to --dir, not to cwd
  const wishPathRel = relative(
    process.cwd(),
    join(dir ?? process.cwd(), result.researchDir, '0.wish.md'),
  );

  // try opener if --open is provided (before footer render)
  let openerUsed: string | undefined;
  if (openEditor) {
    try {
      execSync(`${openEditor} "${wishPathRel}"`, { stdio: 'inherit' });
      openerUsed = openEditor;
    } catch {
      // the route is laid regardless, so a failed open warns on stderr and names the fix
      console.error(`🟡 could not open the wish in ${openEditor}`);
      console.error(`   ├─ wish: ${wishPathRel}`);
      console.error(
        `   └─ fix: open it by hand, or check that \`${openEditor}\` is installed and opens a file`,
      );
    }
  }

  // render footer with wish path (and opener if successful)
  console.log('');
  const footerOutput = computeFooterOutput({
    wishPathRel,
    opener: openerUsed,
    openerFailed: openEditor && !openerUsed ? openEditor : undefined,
  });
  console.log(footerOutput);

  // extract research name from directory for bind output
  const researchDirName = basename(result.researchDir);
  const branchName = result.branchName;

  // log branch bind confirmation
  console.log('');
  const bindOutput = computeBindOutput({
    branchName,
    researchName: researchDirName,
  });
  console.log(bindOutput);
};
