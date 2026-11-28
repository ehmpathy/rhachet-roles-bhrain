import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { mkdirSync, writeFileSync } from 'node:fs';
import * as path from 'node:path';
import { getAllRolesOfInstincts } from './getAllRolesOfInstincts';

/**
 * .what = writes an instincts.yml under one role link of a temp repo
 */
const setInstinctsOfRole = (input: {
  repoRoot: string;
  repo: string;
  role: string;
}): void => {
  const dir = path.join(
    input.repoRoot,
    '.agent',
    `repo=${input.repo}`,
    `role=${input.role}`,
    'briefs',
    'instincts',
  );
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'instincts.yml'), 'instincts: []\n');
};

/**
 * .what = the roles of a repo, wrapped so `useBeforeAll` holds an object, never a bare array
 */
const getRolesOfScene = async (input: {
  repoRoot: string;
}): Promise<{ roles: string[] }> => ({
  roles: await getAllRolesOfInstincts({ repoRoot: input.repoRoot }),
});

describe('getAllRolesOfInstincts', () => {
  given(
    '[case1] a repo with two roles that declare instincts, and one that does not',
    () => {
      const scene = useBeforeAll(async () => {
        const repoRoot = genTempDir({ slug: 'roles-of-instincts-case1' });
        setInstinctsOfRole({ repoRoot, repo: 'bhrain', role: 'skeptic' });
        setInstinctsOfRole({ repoRoot, repo: 'demo', role: 'nurse' });
        mkdirSync(
          path.join(repoRoot, '.agent', 'repo=bhrain', 'role=driver', 'briefs'),
          { recursive: true },
        );
        return { repoRoot };
      });

      when('[t0] the roles are read', () => {
        const out = useBeforeAll(async () => getRolesOfScene(scene));

        then('it names each role that declares instincts, sorted', () => {
          expect(out.roles).toEqual(['nurse', 'skeptic']);
        });
      });
    },
  );

  given('[case2] one role declared under two repos', () => {
    const scene = useBeforeAll(async () => {
      const repoRoot = genTempDir({ slug: 'roles-of-instincts-case2' });
      setInstinctsOfRole({ repoRoot, repo: 'bhrain', role: 'skeptic' });
      setInstinctsOfRole({ repoRoot, repo: 'nheuron', role: 'skeptic' });
      return { repoRoot };
    });

    when('[t0] the roles are read', () => {
      const out = useBeforeAll(async () => getRolesOfScene(scene));

      then('the role is named once', () => {
        expect(out.roles).toEqual(['skeptic']);
      });
    });
  });

  given('[case3] a repo with no role link at all', () => {
    const scene = useBeforeAll(async () => ({
      repoRoot: genTempDir({ slug: 'roles-of-instincts-case3' }),
    }));

    when('[t0] the roles are read', () => {
      const out = useBeforeAll(async () => getRolesOfScene(scene));

      then('it names none', () => {
        expect(out.roles).toEqual([]);
      });
    });
  });
});
