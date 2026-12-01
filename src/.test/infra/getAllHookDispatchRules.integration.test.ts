import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { getAllHookDispatchRules } from './getAllHookDispatchRules';

describe('getAllHookDispatchRules', () => {
  // the rows mirror v1 as rhachet writes it: ten fields, args split by \x1e, `when` often empty
  given('[case1] a manifest with a comment and two rules', () => {
    when('[t0] the rules are read', () => {
      const scene = useBeforeAll(async () => {
        const dir = genTempDir({ slug: 'hook-dispatch-rules' });
        const manifestPath = path.join(dir, 'hooks.dispatch.manifest');
        fs.writeFileSync(
          manifestPath,
          [
            '# rhachet hooks.dispatch manifest v1',
            [
              'SessionStart',
              '*',
              '25',
              'repo=bhrain/role=driver',
              'rhx-skill',
              '.agent/x.sh',
              '🪨 run solid skill',
              ['--skill', 'route.drive', '--when', 'hook.onBoot'].join('\x1e'),
              './node_modules/.bin/rhx route.drive --when hook.onBoot',
              '',
            ].join('\x1f'),
            [
              'Stop',
              '*',
              '10',
              'repo=bhrain/role=learner',
              'shell',
              'x.sh',
              '',
              '',
              'bash x.sh',
              'after',
            ].join('\x1f'),
            '',
          ].join('\n'),
        );
        return { rules: getAllHookDispatchRules({ manifestPath }) };
      });

      then('each rule reads its event, timeout, author, and command', () => {
        expect(scene.rules).toEqual([
          {
            event: 'SessionStart',
            matcher: '*',
            timeoutSeconds: 25,
            author: 'repo=bhrain/role=driver',
            command: './node_modules/.bin/rhx route.drive --when hook.onBoot',
          },
          {
            event: 'Stop',
            matcher: '*',
            timeoutSeconds: 10,
            author: 'repo=bhrain/role=learner',
            command: 'bash x.sh',
          },
        ]);
      });
    });
  });

  given('[case3] the manifest rhachet wrote for this repo', () => {
    // a hand-built fixture can share the reader's misread of the layout; the live file cannot
    when('[t0] the rules are read', () => {
      const scene = useBeforeAll(async () => ({
        rules: getAllHookDispatchRules({
          manifestPath: path.join(
            __dirname,
            '..',
            '..',
            '..',
            '.claude',
            'hooks.dispatch.manifest',
          ),
        }),
      }));

      then('it holds the driver rule that runs route.drive at boot', () => {
        expect(
          (scene.rules ?? []).some(
            (rule) =>
              rule.event === 'SessionStart' &&
              rule.author === 'repo=bhrain/role=driver' &&
              rule.command.includes('route.drive') &&
              rule.timeoutSeconds > 0,
          ),
        ).toEqual(true);
      });
    });
  });

  given('[case2] no manifest at the path', () => {
    when('[t0] the rules are read', () => {
      then('it yields null, never a raw ENOENT', () => {
        const dir = genTempDir({ slug: 'hook-dispatch-rules-absent' });
        expect(
          getAllHookDispatchRules({
            manifestPath: path.join(dir, 'hooks.dispatch.manifest'),
          }),
        ).toEqual(null);
      });
    });
  });
});
