import { mkdtemp, readFile, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { given, then, useThen, when } from 'test-fns';

import { asOccurrencePatternsOfTemplate } from '@src/domain.operations/reflect/occurrences/asOccurrencePatternsOfTemplate';

import { setStopHoldState } from './setStopHoldState';
import { setStopVerdictOfResilience } from './setStopVerdictOfResilience';

const TEMPLATE_PATH = join(
  __dirname,
  '../../../domain.roles/achiever/templates/excuses.of.abdication.yml',
);

const human = (text: string) =>
  JSON.stringify({ type: 'user', message: { content: text } });
const said = (text: string) =>
  JSON.stringify({
    type: 'assistant',
    message: { content: [{ type: 'text', text }] },
  });
const ran = (command: string) =>
  JSON.stringify({
    type: 'assistant',
    message: {
      content: [
        { type: 'tool_use', id: 't1', name: 'Bash', input: { command } },
      ],
    },
  });

const asScene = async (input: { lines: string[] }) => {
  const dir = await mkdtemp(join(tmpdir(), 'achiever-stop-'));
  const transcriptPath = join(dir, 's.jsonl');
  await writeFile(transcriptPath, input.lines.join('\n'));
  const patterns = asOccurrencePatternsOfTemplate({
    text: await readFile(TEMPLATE_PATH, 'utf-8'),
    path: TEMPLATE_PATH,
  });
  return { repoRoot: dir, transcriptPath, patterns };
};

describe('setStopVerdictOfResilience', () => {
  given('[case1] a clean turn', () => {
    when('[t0] the solution check runs', () => {
      const verdict = useThen('check', async () => {
        const scene = await asScene({
          lines: [human('go'), said('the deploy is verified.')],
        });
        return setStopVerdictOfResilience({ check: 'solution', ...scene });
      });

      then('it passes', () => {
        expect(verdict.kind).toEqual('pass');
      });
    });
  });

  given('[case2] a turn with an untied problem', () => {
    when(
      '[t0] the solution check runs three times with no human prompt',
      () => {
        const outcome = useThen('check x3', async () => {
          const scene = await asScene({
            lines: [human('go'), said('the deploy is not verified.')],
          });
          const kinds = [
            (await setStopVerdictOfResilience({ check: 'solution', ...scene }))
              .kind,
            (await setStopVerdictOfResilience({ check: 'solution', ...scene }))
              .kind,
            (await setStopVerdictOfResilience({ check: 'solution', ...scene }))
              .kind,
          ];
          return { kinds };
        });

        then('it holds, then holds, then the cap passes it', () => {
          expect(outcome.kinds).toEqual(['hold', 'hold', 'capped']);
        });
      },
    );

    when('[t1] a human prompt resets the count', () => {
      const verdict = useThen('hold twice, reset, check', async () => {
        const scene = await asScene({
          lines: [human('go'), said('the deploy is not verified.')],
        });
        await setStopHoldState({ repoRoot: scene.repoRoot, holds: 2 });
        await setStopHoldState({ repoRoot: scene.repoRoot, holds: 0 });
        return setStopVerdictOfResilience({ check: 'solution', ...scene });
      });

      then('the hold returns', () => {
        expect(verdict.kind).toEqual('hold');
      });
    });
  });

  given('[case3] a problem answered by an act the turn ran', () => {
    when('[t0] the solution check runs', () => {
      const verdict = useThen('check', async () => {
        const scene = await asScene({
          lines: [
            human('go'),
            ran('npm run verify:deploy'),
            said('the deploy is not verified.\nact: npm run verify:deploy'),
          ],
        });
        return setStopVerdictOfResilience({ check: 'solution', ...scene });
      });

      then('it passes', () => {
        expect(verdict.kind).toEqual('pass');
      });
    });
  });

  given('[case4] a torn transcript line', () => {
    when('[t0] the solution check runs', () => {
      const outcome = useThen('check', async () => {
        const scene = await asScene({ lines: [human('go'), '{not json'] });
        const message = await setStopVerdictOfResilience({
          check: 'solution',
          ...scene,
        }).then(
          () => null,
          (thrown: Error) => thrown.message,
        );
        return { message };
      });

      then('the check halts on the torn line', () => {
        expect(outcome.message).toContain('torn line');
      });
    });
  });
});
