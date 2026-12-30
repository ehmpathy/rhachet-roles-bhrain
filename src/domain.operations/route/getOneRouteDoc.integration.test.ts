import * as fs from 'fs/promises';
import * as path from 'path';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { getOneRouteDoc } from './getOneRouteDoc';

const DOC = '.cascades/CL001-audit-field-name.md';

/**
 * .what = writes one doc, and the dirs above it
 */
const setDoc = async (input: { at: string; text: string }): Promise<void> => {
  await fs.mkdir(path.dirname(input.at), { recursive: true });
  await fs.writeFile(input.at, input.text);
};

describe('getOneRouteDoc.integration', () => {
  given('[case1] a route within a repo', () => {
    const scene = useBeforeAll(async () => {
      const repoRoot = genTempDir({ slug: 'route-doc' });
      const route = '.behavior/v2026_12_29.demo';
      const atRoute = path.join(repoRoot, route, DOC);
      await setDoc({ at: atRoute, text: 'of the route' });
      return { repoRoot, route, atRoute };
    });

    when('[t0] the path is given from the route', () => {
      then('it is found', async () => {
        const { found } = await getOneRouteDoc({ ...scene, path: DOC });
        expect(found).toEqual({ path: scene.atRoute, text: 'of the route' });
      });
    });

    when('[t1] the path is given from the repo root', () => {
      then('it is found, at the same place', async () => {
        const { found } = await getOneRouteDoc({
          ...scene,
          path: path.join(scene.route, DOC),
        });
        expect(found?.path).toEqual(scene.atRoute);
      });
    });

    when('[t2] the path is absolute', () => {
      then('it alone is looked at, and found', async () => {
        const { found, looked } = await getOneRouteDoc({
          ...scene,
          path: scene.atRoute,
        });
        expect(found?.text).toEqual('of the route');
        expect(looked).toEqual([scene.atRoute]);
      });
    });

    when('[t3] no doc is there', () => {
      then('none is found, and both places are said', async () => {
        const { found, looked } = await getOneRouteDoc({
          ...scene,
          path: 'absent.md',
        });
        expect(found).toEqual(null);
        expect(looked).toEqual([
          path.join(scene.repoRoot, scene.route, 'absent.md'),
          path.join(scene.repoRoot, 'absent.md'),
        ]);
      });
    });
  });

  given('[case2] a route that is the repo root', () => {
    const scene = useBeforeAll(async () => ({
      repoRoot: genTempDir({ slug: 'route-doc-root' }),
    }));

    when('[t0] no doc is there', () => {
      then('the one place is said once', async () => {
        const { looked } = await getOneRouteDoc({
          path: 'absent.md',
          route: '.',
          repoRoot: scene.repoRoot,
        });
        expect(looked).toEqual([path.join(scene.repoRoot, 'absent.md')]);
      });
    });
  });
});
