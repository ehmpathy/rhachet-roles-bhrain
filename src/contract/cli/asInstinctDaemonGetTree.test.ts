import { given, then, when } from 'test-fns';

import { asInstinctDaemonGetTree } from './asInstinctDaemonGetTree';

type Status = Parameters<typeof asInstinctDaemonGetTree>[0]['status'];

const DIR = '/home/human/.rhachet/storage/repo=bhrain/role=subconscious/daemon';

const STATUS_EMPTY: Status = {
  dir: DIR,
  owners: [],
  sessions: [],
  breakers: [],
  respawns: { thisHour: 0, perHour: 6 },
  logTail: [],
};

const STATUS_POPULATED: Status = {
  dir: DIR,
  owners: [
    {
      schema: 1,
      version: '0.90.0',
      pid: 4101,
      heartbeatAt: '2026-11-29T10:00:00.000Z',
      generation: 2,
      isLive: true,
    },
    {
      schema: 1,
      version: '0.89.3',
      pid: 3907,
      heartbeatAt: '2026-11-29T08:12:00.000Z',
      generation: 1,
      isLive: false,
    },
  ],
  sessions: [
    {
      schema: 1,
      sessionKey: 'seat-a',
      transcriptPath: '/home/human/.claude/projects/seat-a.jsonl',
      repoRoot: '/home/human/git/repo-a',
      roles: ['skeptic'],
      brainEnv: null,
      cloneAddr: 'clone://seat-a',
      version: '0.90.0',
      generation: 2,
      outbox: 1,
      cursor: 'byte 220,640,640 (caught up)',
      instinctsEnabled: 5,
    },
    {
      schema: 1,
      sessionKey: 'seat-b',
      transcriptPath: '/home/human/.claude/projects/seat-b.jsonl',
      repoRoot: '/home/human/git/repo-b',
      roles: ['skeptic', 'learner'],
      brainEnv: '/home/human/.claude-b',
      cloneAddr: null,
      version: '0.90.0',
      generation: 2,
      outbox: 0,
      cursor: 'byte 4,000 (behind by 6,000 bytes)',
      instinctsEnabled: 2,
    },
  ],
  breakers: [
    {
      envKey: 'default',
      schema: 1,
      faults: 0,
      open: false,
      faultedAt: null,
      noticed: [],
    },
    {
      envKey: 'claude-b',
      schema: 1,
      faults: 5,
      open: true,
      faultedAt: '2026-11-29T10:00:00.000Z',
      noticed: ['sess-1'],
    },
  ],
  respawns: { thisHour: 2, perHour: 6 },
  logTail: [
    // the shape the daemon writes, as snapped in runInstinctDaemon.integration.test.ts [case4]
    '2026-11-29T09:59:58.000Z asked sess-1 skeptic.question-assumptions 0-4120, 4120 chars, verdict queued [v0.90.0 pid 4242]',
    '2026-11-29T09:59:59.000Z say.said sess-1 skeptic.question-assumptions.0-4120.json soft [v0.90.0 pid 4242]',
  ],
};

/**
 * .what = hides each full iso stamp, so the snap holds no clock time
 * .note = each test asserts the real stamp renders, so the mask hides no defect
 */
const maskStamps = (text: string): string =>
  text.replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/g, '[timestamp]');

describe('asInstinctDaemonGetTree', () => {
  given('[case1] a machine where no daemon has run', () => {
    when('[t0] get renders', () => {
      const tree = asInstinctDaemonGetTree({
        status: STATUS_EMPTY,
        version: '0.90.0',
      });

      then('every section reads zero, and the log tail is empty', () => {
        expect(tree).toContain('owners (0)');
        expect(tree).toContain('sessions (0)');
        expect(tree).toContain('breakers (0)');
        expect(tree).toContain('└─ log tail (0)');
      });

      then(
        'it says no seat is registered, so the next stop starts one; it names no set --as alive, which would start none',
        () => {
          expect(tree).toContain(
            'daemon: none; no seat is registered, so the next stop of a seat registers it and starts the daemon',
          );
          expect(tree).not.toContain('set --as alive');
        },
      );

      then('the tree matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given(
    '[case2] a machine with a live and a stale owner, two seats, an open breaker',
    () => {
      when('[t0] get renders', () => {
        const tree = asInstinctDaemonGetTree({
          status: STATUS_POPULATED,
          version: '0.90.0',
        });

        then('each owner reads live or stale, the last under └─', () => {
          expect(tree).toContain('├─ v0.90.0 pid 4101 live');
          expect(tree).toContain('└─ v0.89.3 pid 3907 stale');
        });

        then('each session names its roles, outbox, and clone or none', () => {
          expect(tree).toContain('├─ version: v0.90.0, roles skeptic');
          expect(tree).toContain('├─ outbox: 1');
          expect(tree).toContain('└─ clone: clone://seat-a');
          expect(tree).toContain('├─ version: v0.90.0, roles skeptic, learner');
          expect(tree).toContain('└─ clone: none');
        });

        then('each session shows its read position and enabled count', () => {
          expect(tree).toContain('├─ cursor: byte 220,640,640 (caught up)');
          expect(tree).toContain('├─ instincts: 5 enabled');
          expect(tree).toContain(
            '├─ cursor: byte 4,000 (behind by 6,000 bytes)',
          );
          expect(tree).toContain('├─ instincts: 2 enabled');
        });

        then('an open breaker reads open with its fault count', () => {
          expect(tree).toContain('└─ claude-b open, 5 faults');
        });

        then('the respawn budget reads used of allowed', () => {
          expect(tree).toContain('respawns this hour: 2 of 6');
        });

        then('a live owner of this tree reads as the daemon', () => {
          expect(tree).toContain('├─ daemon: live');
        });

        then('each owner shows its real beat stamp', () => {
          expect(tree).toContain(
            '├─ v0.90.0 pid 4101 live, beat 2026-11-29T10:00:00.000Z',
          );
          expect(tree).toContain(
            '└─ v0.89.3 pid 3907 stale, beat 2026-11-29T08:12:00.000Z',
          );
        });

        then('each log tail line shows its real stamp first', () => {
          expect(tree).toContain(
            '├─ 2026-11-29T09:59:58.000Z asked sess-1 skeptic.question-assumptions',
          );
          expect(tree).toContain('└─ 2026-11-29T09:59:59.000Z say.said sess-1');
        });

        then('the tree matches the snapshot, stamps masked', () => {
          expect(maskStamps(tree)).toMatchSnapshot();
        });
      });
    },
  );

  given(
    '[case3] seats are registered, but no live owner serves this tree',
    () => {
      when('[t0] get renders for a version no owner holds', () => {
        const tree = asInstinctDaemonGetTree({
          status: STATUS_POPULATED,
          version: '0.91.0',
        });

        then('it names set --as alive, which can start one for them', () => {
          expect(tree).toContain(
            'daemon: none; the next stop of a seat starts the daemon, or run: rhx instinct._.daemon set --as alive',
          );
        });

        then(
          'the tree shows the real stamps of its owners and log tail',
          () => {
            expect(tree).toContain('live, beat 2026-11-29T10:00:00.000Z');
            expect(tree).toContain('stale, beat 2026-11-29T08:12:00.000Z');
            expect(tree).toContain('├─ 2026-11-29T09:59:58.000Z asked sess-1');
          },
        );

        then('the tree matches the snapshot, stamps masked', () => {
          expect(maskStamps(tree)).toMatchSnapshot();
        });
      });
    },
  );
});
