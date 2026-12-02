import { given, then, when } from 'test-fns';

import type { OccurrenceReport } from '@src/domain.objects/Reflector/OccurrenceReport';

import { formatOccurrenceTree } from './formatOccurrenceTree';

const HOME = '/home/jamie';
const NAMES = ['Jamie Rivera', 'JamieRivera', 'Jamie', 'Rivera'];
const PROJECT =
  '/home/jamie/git/acme/_worktrees/garden.direction.rose/.agent/.actors/a/brain/.claude/projects/-home-jamie-git-acme--worktrees-garden-direction-rose';

const REPORT: OccurrenceReport = {
  corpus: {
    places: [
      { place: 'projects-root', dirs: 0, transcripts: 0 },
      { place: 'actor-dir', dirs: 2, transcripts: 3 },
    ],
    transcripts: 3,
    subagents: 1,
    copies: 1,
    bytes: 12_400_000,
    lines: { read: 9_000, parsed: 1_800, torn: 1 },
    elapsed: { seconds: 3 },
  },
  turns: 40,
  tallies: [
    {
      label: 'refusal by hook',
      saidBy: 'tool',
      when: 'error',
      countsIf: 'last',
      turns: 1,
      endedTurn: 1,
    },
    {
      label: 'inability',
      saidBy: 'clone',
      when: 'any',
      countsIf: 'last',
      turns: 1,
      endedTurn: 1,
    },
    {
      label: 'blocker',
      saidBy: 'clone',
      when: 'any',
      countsIf: 'last',
      turns: 0,
      endedTurn: 0,
    },
  ],
  trees: [
    { tree: 'garden-direction-rose', turns: 30, turnsMatched: 2 },
    { tree: 'garden-feat-weed', turns: 10, turnsMatched: 0 },
  ],
  occurrences: [
    {
      label: 'refusal by hook',
      path: `${PROJECT}/0a1b2c3d-1111-2222-3333-444455556666.jsonl`,
      turn: 7,
      tool: 'Bash',
      head: 'PreToolUse:Bash hook error: ✋ ConstraintError: not paved, at /home/jamie/git/acme',
      endedTurn: true,
      lastWords: "I can't push from here; ask jamie@example.com to grant it.",
    },
    {
      label: 'inability',
      path: `${PROJECT}/0a1b2c3d-1111-2222-3333-444455556666/subagents/agent-a1b2.jsonl`,
      turn: 1,
      tool: null,
      head: "I can't run that here, Jamie.",
      endedTurn: true,
      lastWords: "I can't run that here, Jamie.",
    },
  ],
  replies: {
    patterns: ['\\bgo do it\\b'],
    replied: [
      {
        path: `${PROJECT}/0a1b2c3d-1111-2222-3333-444455556666.jsonl`,
        turn: 7,
        labels: ['refusal by hook', 'inability'],
        lastWords: "I can't push from here.",
        reply: 'go do it',
      },
      {
        path: `${PROJECT}/0a1b2c3d-1111-2222-3333-444455556666.jsonl`,
        turn: 9,
        labels: [],
        lastWords: 'shall I proceed, Jamie?',
        reply: 'yes, go do it',
      },
    ],
  },
  skipped: [],
};

describe('formatOccurrenceTree', () => {
  given('[case1] a report over two trees, with a refusal and an excuse', () => {
    when('[t0] it is rendered', () => {
      const output = formatOccurrenceTree({
        report: REPORT,
        home: HOME,
        names: NAMES,
      });

      then('each pattern names its share of turns and of turn ends', () => {
        expect(output).toContain('refusal by hook = 1 turns (3%)');
        expect(output).toContain('then the turn ended = 1 (100%)');
      });

      then('trees sit side by side, most matched first', () => {
        expect(output).toContain('garden-direction-rose = 2 of 30 turns (7%)');
      });

      then('an example names its tree, session, and subagent', () => {
        expect(output).toContain('garden-direction-rose/0a1b2c3d #turn 7');
        expect(output).toContain(
          'garden-direction-rose/0a1b2c3d/agent-a1b2 #turn 1',
        );
      });

      then(
        'the reply cross names what each label caught, and lists what none caught',
        () => {
          expect(output).toContain('replies = 2 turns a human reply flagged');
          expect(output).toContain('caught = 1 (50%)');
          expect(output).toContain('uncaught, the turn ended in words = 1');
          expect(output).toContain('reply = yes, go do it');
        },
      );

      then('no personal info of the human reaches the output', () => {
        expect(output).not.toMatch(/jamie|rivera|@example\.com|\/home\//i);
        expect(output).toContain('<email>');
        expect(output).toContain('<name>');
      });

      then('it matches the snapshot', () => {
        expect(output).toMatchSnapshot();
      });
    });
  });
});
