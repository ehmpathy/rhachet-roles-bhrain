import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, useBeforeAll } from 'test-fns';

import { asSkillEnv, type SkillCase, whenEachSkillCase } from './.test/runRepoSkill';

/**
 * .what = a fake identity, built from parts at run time
 * .why = a literal here would be the very leak this skill looks for, so the repo's own scan of
 *        this file would flag it; the snapshot masks each one too
 */
const EMAIL = ['jamie', 'acme.test'].join('@');
const HOME = ['', 'home', 'jamie'].join('/');

/**
 * .what = mask the fake identity, so no tracked snapshot holds the shape of a leak
 */
const asLeaksMasked = (text: string): string =>
  text.split(EMAIL).join('<email>').split(HOME).join('<home>');

/**
 * .what = the help, each refusal, a clean branch, and a branch with two leaks
 */
const CASES_OF_LEAKY: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = list every identity leak in the text files'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud', 'x'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["doxxers.scan: unknown arg '--loud'", '└─ fix: rhx doxxers.scan --help'] },
  { slug: 'also-bare', args: ['--also'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['doxxers.scan: --also needs a value'] },
  {
    slug: 'two-leaks',
    args: ['--base', 'HEAD'],
    code: 2,
    stdin: null,
    stdoutHas: ['└─ leaks found: 2', `leak.md:1: email: ${EMAIL}`, `leak.md:2: home dir: ${HOME}`],
    stderrHas: [],
  },
  { slug: 'a-name-via-also', args: ['--base', 'HEAD', '--also', 'quinn'], code: 2, stdin: null, stdoutHas: ['└─ leaks found: 3', 'leak.md:3: name: Quinn'], stderrHas: [] },
];
const CASES_OF_CLEAN: SkillCase[] = [
  { slug: 'clean', args: ['--base', 'HEAD'], code: 0, stdin: null, stdoutHas: ['🦉 so it is, clean', '└─ leaks found: 0'], stderrHas: [] },
];

describe('doxxers.scan.integration', () => {
  given('[case1] a branch whose one note names a fake person', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'doxxers-scan', git: true }));
      fs.writeFileSync(path.join(tempDir, 'leak.md'), `mail ${EMAIL}\nsee ${HOME}/notes\nasked Quinn\n`);
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    whenEachSkillCase({ skill: 'doxxers.scan', cases: CASES_OF_LEAKY, scene, mask: asLeaksMasked });
  });

  given('[case2] a branch with naught that names a person', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'doxxers-scan-clean', git: true }));
      fs.writeFileSync(path.join(tempDir, 'note.md'), `mail ${['human', 'example.com'].join('@')}\n`);
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    whenEachSkillCase({ skill: 'doxxers.scan', cases: CASES_OF_CLEAN, scene, mask: null });
  });
});
