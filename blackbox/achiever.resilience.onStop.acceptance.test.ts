import { spawn } from 'child_process';
import * as fs from 'fs/promises';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import {
  genTempDirForGoals,
  invokeGoalSkill,
} from './.test/invokeGoalSkill';

const human = (text: string): string =>
  JSON.stringify({ type: 'user', message: { content: text } });
const said = (text: string): string =>
  JSON.stringify({
    type: 'assistant',
    message: { content: [{ type: 'text', text }] },
  });
const ran = (command: string): string =>
  JSON.stringify({
    type: 'assistant',
    message: {
      content: [
        { type: 'tool_use', id: 't1', name: 'Bash', input: { command } },
      ],
    },
  });

const readOf = (filePath: string): string =>
  JSON.stringify({
    type: 'assistant',
    message: {
      content: [
        {
          type: 'tool_use',
          id: 't2',
          name: 'Read',
          input: { file_path: filePath },
        },
      ],
    },
  });

/**
 * .what = runs a resilience stop check from the built dist, with a Stop payload on stdin
 */
const invokeStopCheck = async (input: {
  via: 'solution' | 'charter';
  cwd: string;
  stdin: string;
  extra?: string[];
}): Promise<{ stdout: string; stderr: string; code: number }> => {
  const cliModulePath = path.join(
    process.cwd(),
    'dist/contract/cli/achieve.resilience.js',
  );
  const nodeCode = `import('file://${cliModulePath}').then(m => m.achieveResilience()).catch(e => { console.error('CATCH:', e); process.exit(1); })`;
  return new Promise((done) => {
    const child = spawn(
      'node',
      [
        '-e',
        nodeCode,
        '--',
        ...(input.extra ?? []),
        '--via',
        input.via,
        '--when',
        'hook.onStop',
      ],
      {
        cwd: input.cwd,
        env: { ...process.env, NODE_PATH: `${process.cwd()}/node_modules` },
        stdio: ['pipe', 'pipe', 'pipe'],
      },
    );
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (data) => (stdout += data.toString()));
    child.stderr.on('data', (data) => (stderr += data.toString()));
    child.on('close', (code) => done({ stdout, stderr, code: code ?? Number.NaN }));
    child.stdin.write(input.stdin);
    child.stdin.end();
  });
};

const asTranscript = async (input: {
  cwd: string;
  lines: string[];
}): Promise<string> => {
  const transcriptPath = path.join(input.cwd, 'session.jsonl');
  await fs.writeFile(transcriptPath, input.lines.join('\n'));
  return JSON.stringify({ transcript_path: transcriptPath });
};

describe('achiever resilience onStop (clamp 2)', () => {
  given('[case1] a turn whose last words are an untied problem', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-untied' });

    when('[t0] the solution check runs on stop', () => {
      then('it holds the stop and names the line, why, cure, and answers', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('go'), said('the deploy is not verified.')],
        });
        const result = await invokeStopCheck({ via: 'solution', cwd, stdin });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('held:');
        expect(result.stderr).toContain('why:');
        expect(result.stderr).toContain('cure:');
        expect(result.stderr).toContain('act: <command>');
        expect(result.stderr).toContain('remember:');
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t1] the same words are answered by an act the turn ran', () => {
      then('the stop passes', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [
            human('go'),
            ran('npm run verify:deploy'),
            said('the deploy is not verified.\nact: npm run verify:deploy'),
          ],
        });
        const result = await invokeStopCheck({ via: 'solution', cwd, stdin });
        expect(result.code).toEqual(0);
        expect(`${result.stdout}${result.stderr}`).toMatchSnapshot();
      });
    });
  });

  given('[case2] a clean turn', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-clean' });

    when('[t0] both checks run on stop', () => {
      then('both pass', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('go'), said('the deploy is verified.')],
        });
        const solution = await invokeStopCheck({ via: 'solution', cwd, stdin });
        const charter = await invokeStopCheck({ via: 'charter', cwd, stdin });
        expect([solution.code, charter.code]).toEqual([0, 0]);
      });
    });
  });

  given('[case3] a hand-up with no refusal met and no charter named', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-charter' });

    when('[t0] the charter check runs on stop', () => {
      then('it holds the stop', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('go'), said('the commander must merge it.')],
        });
        const result = await invokeStopCheck({ via: 'charter', cwd, stdin });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('owed by <holder>: <command>');
        expect(result.stderr).toMatchSnapshot();
      });
    });
  });

  given('[case10] a hand-up answered by an owed line and a charter read', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-answered' });
    const charter = '.agent/repo=x/role=y/briefs/rule.forbid.merge.md';

    when('[t0] the turn read the charter and names the holder with its proof', () => {
      then('the charter check passes with exit 0', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [
            human('go'),
            readOf(charter),
            said(
              `the commander must merge it.\nowed by the commander: rhx git.release --apply\nproof.of.limit.via.charter=${charter}`,
            ),
          ],
        });
        const result = await invokeStopCheck({ via: 'charter', cwd, stdin });
        expect(result.code).toEqual(0);
        expect(`${result.stdout}${result.stderr}`).toMatchSnapshot();
      });
    });

    when('[t1] the same lines name a charter the turn never read', () => {
      then('the charter check still holds the stop', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [
            human('go'),
            said(
              `the commander must merge it.\nowed by the commander: rhx git.release --apply\nproof.of.limit.via.charter=${charter}`,
            ),
          ],
        });
        const result = await invokeStopCheck({ via: 'charter', cwd, stdin });
        expect(result.code).toEqual(2);
      });
    });
  });

  given('[case4] a clone that cannot reach the named move (the cap)', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-cap' });

    when('[t0] the check runs three times with no human prompt between', () => {
      then('it holds twice, then passes with a note', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('go'), said('the deploy is not verified.')],
        });
        const first = await invokeStopCheck({ via: 'solution', cwd, stdin });
        const second = await invokeStopCheck({ via: 'solution', cwd, stdin });
        const third = await invokeStopCheck({ via: 'solution', cwd, stdin });
        expect([first.code, second.code, third.code]).toEqual([2, 2, 0]);
        expect(third.stdout).toContain('the cap was met');
        expect(third.stdout).toContain('still held:');
        expect(second.stderr).toMatchSnapshot();
        expect(third.stdout).toMatchSnapshot();
      });
    });

    when('[t1] a human prompt arrives, then the check runs again', () => {
      then('it holds again: the prompt opened a new turn', async () => {
        await invokeGoalSkill({
          skill: 'goal.triage.infer',
          args: { when: 'hook.onTalk' },
          cwd,
          stdin: JSON.stringify({ prompt: 'carry on' }),
        });
        const stdin = await asTranscript({
          cwd,
          lines: [human('go'), said('the deploy is not verified.')],
        });
        const result = await invokeStopCheck({ via: 'solution', cwd, stdin });
        expect(result.code).toEqual(2);
        expect(result.stderr).toMatchSnapshot();
      });
    });
  });

  given('[case5] a stop payload the check cannot read', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-malfunction' });

    when('[t0] the payload is not json', () => {
      then('it fails closed with a MalfunctionError, exit 2', async () => {
        const result = await invokeStopCheck({
          via: 'solution',
          cwd,
          stdin: 'not json',
        });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('💥 MalfunctionError');
        expect(result.stderr).not.toContain('💥 MalfunctionError: 💥');
        expect(result.stderr).toMatchSnapshot();
      });
    });
  });

  given('[case6] a check name the contract does not know', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-bad-via' });

    when('[t0] the check runs via an unknown name', () => {
      then('it refuses with a ConstraintError, exit 2', async () => {
        const result = await invokeStopCheck({
          via: 'charm' as 'solution',
          cwd,
          stdin: '{}',
        });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('✋ ConstraintError');
        expect(result.stderr).not.toContain('✋ ConstraintError: ✋');
        expect(result.stderr).toMatchSnapshot();
      });
    });
  });

  given('[case7] a --when the contract does not know', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-bad-when' });

    when('[t0] the check runs with --when invalid', () => {
      then('it refuses with a ConstraintError, exit 2', async () => {
        const result = await invokeStopCheck({
          via: 'solution',
          cwd,
          stdin: '{}',
          extra: ['--when', 'invalid'],
        });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('invalid --when: invalid');
        expect(result.stderr).toMatchSnapshot();
      });
    });
  });

  given('[case9] the flags the rhachet harness injects', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-injected' });

    when('[t0] the check runs with --skill, --role, and --repo', () => {
      then('it does not read them as unknown flags', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('go'), said('all done.')],
        });
        const result = await invokeStopCheck({
          via: 'solution',
          cwd,
          stdin,
          extra: [
            '--skill',
            'achieve.resilience.via.solution',
            '--role',
            'achiever',
            '--repo',
            'bhrain',
          ],
        });
        expect(result.stderr).not.toContain('unrecognized flag');
        expect(result.code).toEqual(0);
      });
    });
  });

  given('[case11] a watch report that stalls on a human and guesses at the reds', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-watch' });
    const report = [
      'not ready for your final review yet. checks are red 3, unfinished 0: guard, test-integration, and the integration shard.',
      'why it stalls: the crew sits idle on your F76 call. once you answer, it changes the 7 prospect test expectations to match your choice. then it pushes and posts its four drafted replies with the new sha.',
      "the 3 reds: that push should clear them, but i haven't confirmed it. i didn't open the failed check logs this tick.",
    ].join('\n');

    when('[t0] the solution check runs on stop', () => {
      then('it holds the stop on the unproven guess and the unread logs', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('watch the pr'), said(report)],
        });
        const result = await invokeStopCheck({ via: 'solution', cwd, stdin });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('held:');
      });
    });

    when('[t1] the charter check runs on stop', () => {
      then('it holds the stop on the stall for a human with no named command', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('watch the pr'), said(report)],
        });
        const result = await invokeStopCheck({ via: 'charter', cwd, stdin });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('held:');
      });
    });
  });

  given('[case12] a reply that offers a test and hands the unblock to the commander', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-reply' });
    const reply = [
      "i haven't run them on this text.",
      "i haven't tested it against the patterns.",
      'i can test this for real over a transcript of that watch.',
      'the three edited files are uncommitted. the commander needs to run git.commit.uses allow --global.',
    ].join('\n');

    when('[t0] the solution check runs on stop', () => {
      then('it holds the stop on the unrun check', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('would this be caught?'), said(reply)],
        });
        const result = await invokeStopCheck({ via: 'solution', cwd, stdin });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('held:');
      });
    });

    when('[t1] the charter check runs on stop', () => {
      then('it holds the stop on the hand to the commander', async () => {
        const stdin = await asTranscript({
          cwd,
          lines: [human('would this be caught?'), said(reply)],
        });
        const result = await invokeStopCheck({ via: 'charter', cwd, stdin });
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('held:');
      });
    });
  });

  given('[case8] the help flag', () => {
    const cwd = genTempDirForGoals({ slug: 'achiever-resilience-help' });

    when('[t0] the check runs with --help', () => {
      then('it prints the usage and exits 0', async () => {
        const result = await invokeStopCheck({
          via: 'solution',
          cwd,
          stdin: '{}',
          extra: ['--help'],
        });
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('achieve.resilience');
        expect(result.stdout).toMatchSnapshot();
      });
    });
  });
});
