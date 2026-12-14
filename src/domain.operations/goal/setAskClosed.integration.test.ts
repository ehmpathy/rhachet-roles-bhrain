import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { given, then, useThen, when } from 'test-fns';

import { getTriageState } from './getTriageState';
import { setAsk } from './setAsk';
import { setAskClosed } from './setAskClosed';

const asScopeDir = (): Promise<string> =>
  fs.mkdtemp(path.join(os.tmpdir(), 'ask-closed-'));

describe('setAskClosed, a close with no goal', () => {
  given('[case1] an uncovered ask', () => {
    when('[t0] it is closed with a why', () => {
      const scene = useThen('the ask is set, then closed', async () => {
        const scopeDir = await asScopeDir();
        const { ask } = await setAsk({ content: 'what time is it?', scopeDir });
        const before = await getTriageState({ scopeDir });
        await setAskClosed({
          hashes: [ask.hash],
          why: 'a one-line answer was the whole work',
          scopeDir,
        });
        const state = await getTriageState({ scopeDir });
        return { ask, before, state };
      });

      then('the ask was uncovered before the close', () => {
        expect(scene.before.asksUncovered).toHaveLength(1);
      });

      then('the ask is covered, and no goal is owed', () => {
        expect(scene.state.asksUncovered).toHaveLength(0);
        expect(scene.state.goals).toHaveLength(0);
        expect(scene.state.coverage[0]).toMatchObject({
          hash: scene.ask.hash,
          goalSlug: null,
          closedWhy: 'a one-line answer was the whole work',
        });
      });
    });
  });

  given('[case2] an uncovered ask', () => {
    when('[t0] it is closed with a blank why', () => {
      const scene = useThen('the close is attempted', async () => {
        const scopeDir = await asScopeDir();
        const { ask } = await setAsk({ content: 'carry on', scopeDir });
        const attempt = await setAskClosed({
          hashes: [ask.hash],
          why: '  ',
          scopeDir,
        }).then(
          () => null,
          (error: Error) => error,
        );
        const state = await getTriageState({ scopeDir });
        return { attempt, state };
      });

      then('the close is refused', () => {
        expect(scene.attempt?.message).toContain('owes a why');
      });

      then('the ask stays uncovered', () => {
        expect(scene.state.asksUncovered).toHaveLength(1);
      });
    });
  });
});
