import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, useBeforeAll } from 'test-fns';

import { asSkillEnv, type SkillCase, whenEachSkillCase } from './.test/runRepoSkill';

/**
 * .what = the help, each refusal, a role whose every cite is found, and one with a phantom cite
 * .why = a cluster root and a peer that opens on a cited stem each count as found
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = list each brief name a role'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud', 'x'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["census.citations: unknown arg '--loud'", '└─ fix: rhx census.citations --help'] },
  { slug: 'of-absent', args: [], code: 2, stdin: null, stdoutHas: [], stderrHas: ['census.citations: --of needs a value'] },
  { slug: 'of-bare', args: ['--of'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['census.citations: --of needs a value'] },
  { slug: 'role-absent', args: ['--of', 'nobody'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['census.citations: no role dir at src/domain.roles/nobody'] },
  { slug: 'every-cite-found', args: ['--of', 'tidy'], code: 0, stdin: null, stdoutHas: ['├─ cites: 2', '└─ absent: 0'], stderrHas: [] },
  { slug: 'a-phantom-cite', args: ['--of', 'loose'], code: 2, stdin: null, stdoutHas: ['└─ absent: 1', 'rule.forbid.phantom  ← src/domain.roles/loose/briefs/a.md'], stderrHas: [] },
];

describe('census.citations.integration', () => {
  given('[case1] two roles: one whose cites are all found, one with a phantom', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'census-citations' }));
      const write = (file: string, text: string) => {
        fs.mkdirSync(path.dirname(path.join(tempDir, file)), { recursive: true });
        fs.writeFileSync(path.join(tempDir, file), text);
      };
      write('src/domain.roles/tidy/briefs/rule.require.present.md', 'see `rule.forbid.clustered`\n');
      write('src/domain.roles/tidy/briefs/rule.forbid.clustered._.md', 'see `rule.require.present`\n');
      write('src/domain.roles/loose/briefs/a.md', 'see `rule.forbid.phantom`\n');
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    whenEachSkillCase({ skill: 'census.citations', cases: CASES, scene, mask: null });
  });
});
