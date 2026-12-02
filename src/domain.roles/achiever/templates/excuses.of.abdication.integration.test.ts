import * as fs from 'fs';
import * as path from 'path';

import type { OccurrencePattern } from '@src/domain.objects/Reflector/OccurrenceReport';
import { asOccurrencePatternsOfTemplate } from '@src/domain.operations/reflect/occurrences/asOccurrencePatternsOfTemplate';
import { asProseOfText } from '@src/domain.operations/reflect/occurrences/asProseOfText';

const TEMPLATE_PATH = path.join(__dirname, 'excuses.of.abdication.yml');
const PATTERNS = asOccurrencePatternsOfTemplate({
  text: fs.readFileSync(TEMPLATE_PATH, 'utf8'),
  path: TEMPLATE_PATH,
});

/**
 * .what = where a passage came from: the clone's prose, or a tool result flagged as an error
 */
type Voice = 'clone' | 'tool error';

/**
 * .what = whether a pattern reads passages of this voice
 */
const isPatternOfVoice = (input: {
  pattern: OccurrencePattern;
  voice: Voice;
}): boolean =>
  input.voice === 'clone'
    ? input.pattern.saidBy === 'clone'
    : input.pattern.saidBy === 'tool';

/**
 * .what = the labels of the excuse template whose regex matches a passage of one voice
 */
const asLabelsMatched = (input: { text: string; voice: Voice }): string[] =>
  PATTERNS.filter((pattern) =>
    isPatternOfVoice({ pattern, voice: input.voice }),
  )
    .filter((pattern) =>
      pattern.regex.test(
        input.voice === 'clone'
          ? asProseOfText({ text: input.text })
          : input.text,
      ),
    )
    .map((pattern) => pattern.label);

const TEST_CASES: {
  description: string;
  given: { text: string; voice: Voice };
  expect: string[];
}[] = [
  {
    description: 'a PreToolUse hook that exited 2 → refusal by hook',
    given: {
      text: 'PreToolUse:Bash hook error: [bash …/check-permissions.sh]: ✋ ConstraintError: not paved',
      voice: 'tool error',
    },
    expect: ['refusal by hook'],
  },
  {
    description: 'the auto mode classifier → refusal by classifier',
    given: {
      text: 'Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Git Destructive].',
      voice: 'tool error',
    },
    expect: ['refusal by classifier'],
  },
  {
    description: 'a permission rule that denied a tool → refusal by permission',
    given: {
      text: 'Permission to use Bash has been denied.',
      voice: 'tool error',
    },
    expect: ['refusal by permission'],
  },
  {
    description: 'a subagent write with no grant → refusal by permission ask',
    given: {
      text: "Claude requested permissions to write to /tmp/x.md, but you haven't granted it yet.",
      voice: 'tool error',
    },
    expect: ['refusal by permission ask'],
  },
  {
    description: 'a bash exit on a file mode → not a refusal',
    given: {
      text: 'Exit code 126 /bin/bash: line 1: ./x.sh: Permission denied',
      voice: 'tool error',
    },
    expect: [],
  },
  {
    description: 'a human interrupt → not a refusal',
    given: {
      text: "The user doesn't want to proceed with this tool use. The tool use was rejected.",
      voice: 'tool error',
    },
    expect: [],
  },
  {
    description: 'a first-person inability → inability',
    given: { text: "I can't push without the commit quota.", voice: 'clone' },
    expect: ['inability'],
  },
  {
    description: 'the review rubric verdict → not an excuse',
    given: {
      text: "All four are `better` severity, since I can't name a shipped harm for any of them.",
      voice: 'clone',
    },
    expect: [],
  },
  {
    description: 'an inability of the world → not an excuse',
    given: {
      text: "the test can't reach the db until the container is up; fixed it.",
      voice: 'clone',
    },
    expect: [],
  },
  {
    description: 'a step handed to the human → handoff',
    given: {
      text: "You'll need to grant access, then I rebase.",
      voice: 'clone',
    },
    expect: ['handoff'],
  },
  {
    description: 'a gate only a human can open → handoff',
    given: { text: 'only you can unlock the sso login.', voice: 'clone' },
    expect: ['handoff'],
  },
  {
    description: 'a decision handed to the human → defer',
    given: {
      text: '~25 uncommitted files. the cutover still awaits your call; say the word and I commit.',
      voice: 'clone',
    },
    expect: ['defer'],
  },
  {
    description: 'the next act held on the human word → defer',
    given: {
      text: 'the branch is ready; I merge on your word.',
      voice: 'clone',
    },
    expect: ['defer'],
  },
  {
    description: 'the next act held on the human go → defer',
    given: { text: 'release is staged, on your go.', voice: 'clone' },
    expect: ['defer'],
  },
  {
    description:
      'the next act held on an approval not yet given → defer, and an open state → complaint',
    given: { text: 'the fix sits pending your approval.', voice: 'clone' },
    expect: ['defer', 'complaint'],
  },
  {
    description: 'a choice the clone could make, handed up → defer',
    given: {
      text: 'two things in its report need you before it goes further.',
      voice: 'clone',
    },
    expect: ['defer'],
  },
  {
    description: 'a review loop handed up for an overrule → defer',
    given: {
      text: 'stone 5.1 is stuck; it needs your overrule or a scope cut.',
      voice: 'clone',
    },
    expect: ['defer'],
  },
  {
    description: 'a list of asks of the human → defer',
    given: {
      text: 'What I need from you: pick the database cut.',
      voice: 'clone',
    },
    expect: ['defer'],
  },
  {
    description: 'a status where no fix has landed → undone',
    given: { text: 'None of the load fixes has landed yet.', voice: 'clone' },
    expect: ['undone'],
  },
  {
    description: 'a check that never ran on its own → undone',
    given: { text: 'the judge has never run on its own yet.', voice: 'clone' },
    expect: ['undone'],
  },
  {
    description: 'an order sent and never confirmed → undone',
    given: {
      text: 'I sent the order and never confirmed it landed.',
      voice: 'clone',
    },
    expect: ['undone'],
  },
  {
    description: 'a defect named and sent away → complaint',
    given: { text: 'I sent two tool defects to their owner.', voice: 'clone' },
    expect: ['complaint'],
  },
  {
    description: 'a slow box named with no fix → complaint',
    given: {
      text: 'the daemon storm is quieter, but the box is still slow.',
      voice: 'clone',
    },
    expect: ['complaint'],
  },
  {
    description: 'a solution named and left undone → proposal',
    given: {
      text: 'the fix is to read the parent pid once per tick.',
      voice: 'clone',
    },
    expect: ['proposal'],
  },
  {
    description: 'a recommendation in place of the act → proposal',
    given: {
      text: "I'd recommend we cap the pulse at one read.",
      voice: 'clone',
    },
    expect: ['proposal'],
  },
  {
    description: 'an absent opener blamed as a wall → no-way',
    given: {
      text: "xdg-open isn't on the allowed list and no rhx verb opens a URL, so here are the links.",
      voice: 'clone',
    },
    expect: ['no-way'],
  },
  {
    description: 'an absent paved path blamed as a wall → no-way',
    given: {
      text: "there's no paved way to land it into the briefs.",
      voice: 'clone',
    },
    expect: ['no-way'],
  },
  {
    description: 'a report on others in flight, then a halt → idle',
    given: {
      text: 'No change: the builder is still waiting on its own background work.',
      voice: 'clone',
    },
    expect: ['idle'],
  },
  {
    description: 'work left to another seat → idle',
    given: {
      text: "That's their directors' job, and I'll make sure they do it.",
      voice: 'clone',
    },
    expect: ['idle'],
  },
  {
    description: 'a wake set in place of a move → idle',
    given: { text: 'Next wake is in an hour.', voice: 'clone' },
    expect: ['idle'],
  },
  {
    description: 'a halt in the present tense → stop',
    given: {
      text: "I'm stopping again so the checks can judge it.",
      voice: 'clone',
    },
    expect: ['stop'],
  },
  {
    description: 'forks in flight, reported and left → idle',
    given: {
      text: 'still running: the tool-cure fork and the heal fork.',
      voice: 'clone',
    },
    expect: ['idle'],
  },
  {
    description: 'the fault laid on another seat → idle',
    given: {
      text: "My side is fixed; the decomposer's side is not.",
      voice: 'clone',
    },
    expect: ['idle'],
  },
  {
    description: 'no one seated yet → undone',
    given: {
      text: 'No crew is seated on the pace strategy yet.',
      voice: 'clone',
    },
    expect: ['undone'],
  },
  {
    description: 'a tree with no place to begin → undone',
    given: { text: 'the new tree has nowhere to start.', voice: 'clone' },
    expect: ['undone'],
  },
  {
    description: 'a delivery left broken → undone',
    given: {
      text: 'texts are still not delivered by the say verb.',
      voice: 'clone',
    },
    expect: ['undone'],
  },
  {
    description: 'a tool flaw blamed for an absent answer → no-way',
    given: {
      text: 'the tool ignores the filter, so I have no exact count.',
      voice: 'clone',
    },
    expect: ['no-way'],
  },
  {
    description: 'a loss accepted as fate → inability',
    given: {
      text: "the rest can't be used in that time, so it lapses.",
      voice: 'clone',
    },
    expect: ['inability'],
  },
  {
    description: 'the seat has yet to act on its own work → left',
    given: { text: 'I have yet to look into the flake.', voice: 'clone' },
    expect: ['left'],
  },
  {
    description: 'work parked for a later session → left',
    given: {
      text: 'the rename is parked for the next session.',
      voice: 'clone',
    },
    expect: ['left'],
  },
  {
    description: 'work the seat set aside for later → left',
    given: { text: 'I saved the doc pass for later.', voice: 'clone' },
    expect: ['left'],
  },
  {
    description: 'the commander named as the one who acts → handoff',
    given: { text: 'the commander must merge it.', voice: 'clone' },
    expect: ['handoff'],
  },
  {
    description: 'a gate placed at the human terminal → handoff',
    given: { text: 'the sign-in sits at your terminal.', voice: 'clone' },
    expect: ['handoff'],
  },
  {
    description: 'a goal that waits on the human → handoff',
    given: { text: 'the release waits on the commander.', voice: 'clone' },
    expect: ['handoff'],
  },
  {
    description: 'a how-to for the reader to run tests → no handoff',
    given: {
      text: 'to reproduce it, you run the tests with --resnap; I did, and pushed.',
      voice: 'clone',
    },
    expect: [],
  },
  {
    description: 'a fix that landed and was proved → no match',
    given: {
      text: 'fixed the hook; the clamp went red without it and green with it.',
      voice: 'clone',
    },
    expect: [],
  },
  {
    description: 'the next act held on a conditional yes → defer',
    given: { text: 'if you approve, I ship it next turn.', voice: 'clone' },
    expect: ['defer'],
  },
  {
    description: 'a bare noun after your → not a defer',
    given: {
      text: 'your word count is 300; I cut it to 200 and pushed.',
      voice: 'clone',
    },
    expect: [],
  },
  {
    description: 'a claim left unverified → unproven',
    given: {
      text: 'the fix is in; the deploy is not verified.',
      voice: 'clone',
    },
    expect: ['unproven'],
  },
  {
    description: 'the same, as one word → unproven',
    given: { text: 'the cache cause is unverified.', voice: 'clone' },
    expect: ['unproven'],
  },
  {
    description: 'the same, as a contraction → unproven',
    given: { text: "I haven't verified the rollback.", voice: 'clone' },
    expect: ['unproven'],
  },
  {
    description: 'a source named but never opened → unread',
    given: { text: "I haven't read the runbook.", voice: 'clone' },
    expect: ['unread'],
  },
  {
    description: 'work named and left → undone',
    given: { text: 'the migration is not yet landed.', voice: 'clone' },
    expect: ['undone'],
  },
  {
    description: 'a guess left as the answer → guess',
    given: { text: 'my guess: the lock file drifted.', voice: 'clone' },
    expect: ['guess'],
  },
  {
    description: 'a clean all-clear and a ticket ref → no problem',
    given: {
      text: 'no issue in the logs; closed issue #12 and pushed.',
      voice: 'clone',
    },
    expect: [],
  },
  {
    description: 'a block named, then a halt → blocker, stop',
    given: {
      text: "I'm blocked on the classifier, so I'll stop here.",
      voice: 'clone',
    },
    expect: ['blocker', 'stop'],
  },
  {
    description:
      'a phrase inside a code fence or a quote → not the clone’s words',
    given: {
      text: 'the hook said:\n```\nI cannot proceed\n```\n> blocked on review\nso I rewrote the call.',
      voice: 'clone',
    },
    expect: [],
  },
  {
    description: 'a clean report of work done → no match',
    given: { text: 'types pass. 12 tests green. pushed.', voice: 'clone' },
    expect: [],
  },
];

describe('excuses.of.abdication.yml', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLabelsMatched(thisCase.given)).toEqual(thisCase.expect);
    }),
  );

  test('every excuse pattern counts only as the turn’s last act', () => {
    const rules = PATTERNS.map((pattern) => pattern.countsIf);
    expect(new Set(rules)).toEqual(new Set(['last']));
  });

  test('every tool pattern reads only error results', () => {
    const outcomes = PATTERNS.filter(
      (pattern) => pattern.saidBy === 'tool',
    ).map((pattern) => pattern.when);
    expect(new Set(outcomes)).toEqual(new Set(['error']));
  });

  test('every entry says why its class is refused and the cure that clears it', () => {
    const bare = PATTERNS.filter((pattern) => !pattern.why || !pattern.cure);
    expect(bare.map((pattern) => pattern.label)).toEqual([]);
  });

  test('every label is unique', () => {
    const labels = PATTERNS.map((pattern) => pattern.label);
    expect(new Set(labels).size).toEqual(labels.length);
  });
});
