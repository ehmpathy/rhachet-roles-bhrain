import { given, then, when } from 'test-fns';

import { formatCloneTranscriptsTree } from './formatCloneTranscriptsTree';
import type { CloneTranscript } from './getAllCloneTranscripts';

const FORKED: CloneTranscript = {
  actor: 'hash=affc8cb5',
  configDir: '/repo/.agent/.actors/actor.via.hash=affc8cb5/brain/.claude',
  slug: '-repo',
  session: '11111111-1111-4111-8111-111111111111',
  path: '/repo/.agent/.actors/actor.via.hash=affc8cb5/brain/.claude/projects/-repo/11111111-1111-4111-8111-111111111111.jsonl',
  bytes: 138_412_032,
  stats: {
    entries: 38_085,
    since: '2026-11-23',
    until: '2026-11-27',
    prompts: 122,
    promptLast: {
      at: '2026-11-26',
      text: 'pave a tool to transform timestamps\ninto a form a human can read, so the logs read at a glance in every pane',
    },
  },
  fault: null,
};

const TORN: CloneTranscript = {
  ...FORKED,
  actor: 'human',
  configDir: '/home/me/.claude',
  session: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
  bytes: 2048,
  stats: null,
  fault: 'EACCES: permission denied',
};

describe('formatCloneTranscriptsTree', () => {
  given(
    '[case1] a forked session and a transcript that could not be read',
    () => {
      when('[t0] rendered for this tree', () => {
        const tree = formatCloneTranscriptsTree({
          shown: [FORKED, TORN],
          hiddenBelowMinPrompts: 410,
          hiddenPastLimit: 6,
          scope: 'tree',
          minPrompts: 2,
          session: null,
        });
        then('the resume line names the actor config dir', () => {
          expect(tree).toContain(
            "resume: CLAUDE_CONFIG_DIR='/repo/.agent/.actors/actor.via.hash=affc8cb5/brain/.claude' claude --resume 11111111-1111-4111-8111-111111111111",
          );
        });
        then('the last prompt is one line, cut at 80 chars', () => {
          expect(tree).toContain(
            'prompt last: 2026-11-26 · "pave a tool to transform timestamps into a form a human can read, so the logs..."',
          );
        });
        then('the fault shows in place of stats', () => {
          expect(tree).toContain('fault: EACCES: permission denied');
        });
        then('the hidden counts are named', () => {
          expect(tree).toContain(
            'hidden: 410 under 2 prompts · 6 past the limit',
          );
        });
        then('it matches the snapshot', () => {
          expect(tree).toMatchSnapshot();
        });
      });
    },
  );

  given('[case2] no session left after the filters', () => {
    when('[t0] rendered', () => {
      const tree = formatCloneTranscriptsTree({
        shown: [],
        hiddenBelowMinPrompts: 3,
        hiddenPastLimit: 0,
        scope: 'tree',
        minPrompts: 2,
        session: null,
      });
      then('it names how to widen the search', () => {
        expect(tree).toContain('no session found');
        expect(tree).toContain('widen with --all, or lower --min-prompts');
      });
      then('it matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given(
    '[case2b] no session in this tree, none hidden, no session given',
    () => {
      when('[t0] rendered', () => {
        const tree = formatCloneTranscriptsTree({
          shown: [],
          hiddenBelowMinPrompts: 0,
          hiddenPastLimit: 0,
          scope: 'tree',
          minPrompts: 2,
          session: null,
        });
        then('the hint is the widen lever alone, as the last leaf', () => {
          expect(tree).toContain('      └─ widen with --all\n');
          expect(tree.trimEnd().endsWith('└─ widen with --all')).toEqual(true);
          expect(tree).not.toContain('--min-prompts');
          expect(tree).not.toContain('--session prefix');
        });
        then('it matches the snapshot', () => {
          expect(tree).toMatchSnapshot();
        });
      });
    },
  );

  given(
    '[case3] no session in any tree, and none under the prompt floor',
    () => {
      when('[t0] rendered with --all', () => {
        const tree = formatCloneTranscriptsTree({
          shown: [],
          hiddenBelowMinPrompts: 0,
          hiddenPastLimit: 0,
          scope: 'all',
          minPrompts: 2,
          session: null,
        });
        then('it names no lever that would reveal naught', () => {
          expect(tree).toContain('no clone of this repo has a transcript yet');
          expect(tree).not.toContain('--min-prompts');
          expect(tree).not.toContain('--all');
        });
        then('it matches the snapshot', () => {
          expect(tree).toMatchSnapshot();
        });
      });
    },
  );

  given('[case4] a session filter, which sets no prompt floor', () => {
    when('[t0] rendered with a floor of 0', () => {
      const tree = formatCloneTranscriptsTree({
        shown: [],
        hiddenBelowMinPrompts: 0,
        hiddenPastLimit: 0,
        scope: 'tree',
        minPrompts: 0,
        session: '11111111',
      });
      then('the hidden line names no floor of 0 prompts', () => {
        expect(tree).toContain('hidden: 0 past the limit');
        expect(tree).not.toContain('under 0 prompts');
      });
      then('the hint names the prefix first, then the widen lever', () => {
        expect(tree).toContain(
          '└─ check the --session prefix 11111111, or widen with --all',
        );
        expect(tree).not.toContain('--min-prompts');
      });
      then('it matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given(
    '[case5] a session prefix that matches no transcript, in every tree',
    () => {
      when('[t0] rendered with --all and a floor of 0', () => {
        const tree = formatCloneTranscriptsTree({
          shown: [],
          hiddenBelowMinPrompts: 0,
          hiddenPastLimit: 0,
          scope: 'all',
          minPrompts: 0,
          session: 'nope',
        });
        then('it names the prefix, never a false no-transcript-yet', () => {
          expect(tree).toContain('└─ check the --session prefix nope');
          expect(tree).not.toContain('has a transcript yet');
        });
        then('it matches the snapshot', () => {
          expect(tree).toMatchSnapshot();
        });
      });
    },
  );

  given('[case6] --all, and every session under the prompt floor', () => {
    when('[t0] rendered with the default floor of 2', () => {
      const tree = formatCloneTranscriptsTree({
        shown: [],
        hiddenBelowMinPrompts: 4,
        hiddenPastLimit: 0,
        scope: 'all',
        minPrompts: 2,
        session: null,
      });
      then('the floor is the one lever: no widen, no prefix', () => {
        expect(tree).toContain('lower --min-prompts');
        expect(tree).not.toContain('widen with --all');
        expect(tree).not.toContain('--session prefix');
      });
      then('it matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given(
    '[case7] a session prefix whose session sits under a given floor',
    () => {
      when('[t0] rendered with --min-prompts 5', () => {
        const tree = formatCloneTranscriptsTree({
          shown: [],
          hiddenBelowMinPrompts: 1,
          hiddenPastLimit: 0,
          scope: 'all',
          minPrompts: 5,
          session: '11111111',
        });
        then('it names both levers: the prefix, and the floor', () => {
          expect(tree).toContain(
            'check the --session prefix 11111111, or lower --min-prompts',
          );
        });
        then('it matches the snapshot', () => {
          expect(tree).toMatchSnapshot();
        });
      });
    },
  );

  given(
    '[case8] a sparse row and a short prompt, with --all and a session',
    () => {
      const sparse: CloneTranscript = {
        ...FORKED,
        slug: '-elsewhere',
        bytes: 2_500,
        stats: {
          entries: 3,
          since: null,
          until: null,
          prompts: 0,
          promptLast: null,
        },
      };
      const short: CloneTranscript = {
        ...FORKED,
        session: '22222222-2222-4222-8222-222222222222',
        bytes: 900,
        stats: {
          entries: 4,
          since: '2026-11-27',
          until: '2026-11-27',
          prompts: 1,
          promptLast: { at: '2026-11-27', text: 'ship it' },
        },
      };
      when('[t0] rendered', () => {
        const tree = formatCloneTranscriptsTree({
          shown: [short, sparse],
          hiddenBelowMinPrompts: 0,
          hiddenPastLimit: 0,
          scope: 'all',
          minPrompts: 0,
          session: '2222',
        });
        then('the scope names every tree and the session prefix', () => {
          expect(tree).toContain('scope: every tree, session 2222*');
        });
        then('each row names its tree', () => {
          expect(tree).toContain('tree: -elsewhere');
        });
        then('a short prompt is shown whole, never cut', () => {
          expect(tree).toContain('prompt last: 2026-11-27 · "ship it"');
        });
        then('a row with no prompt says so', () => {
          expect(tree).toContain('prompt last: none');
        });
        then('an unknown span reads as ?', () => {
          expect(tree).toContain('activity: ? → ?');
        });
        then('a small file is sized in KB, rounded up', () => {
          expect(tree).toContain('3 entries · 3KB');
          expect(tree).toContain('4 entries · 1KB');
        });
        then('it matches the snapshot', () => {
          expect(tree).toMatchSnapshot();
        });
      });
    },
  );
});
