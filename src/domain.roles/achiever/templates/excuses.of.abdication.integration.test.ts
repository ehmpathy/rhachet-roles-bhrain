import * as fs from 'fs';
import * as path from 'path';
import { given, then, when } from 'test-fns';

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
type ExcusePassageVoice = 'clone' | 'tool error';

/**
 * .what = whether a pattern reads passages of this voice
 */
const isPatternOfVoice = (input: {
  pattern: OccurrencePattern;
  voice: ExcusePassageVoice;
}): boolean =>
  input.voice === 'clone'
    ? input.pattern.saidBy === 'clone'
    : input.pattern.saidBy === 'tool';

/**
 * .what = what one label did to a passage: the exact phrases it caught, and the nudge the stop
 *         check prints for it
 */
type ExcuseLabelCaught = { catch: string[]; nudge: string | null };

/**
 * .what = each label matched in a passage, with every exact phrase its regex caught, in order,
 *         beside the nudge (the entry's cure) that the halt prints
 * .why = the cited words show whether a catch is structural (the excuse itself) or
 *        coincidental (a word that happens to fit); the nudge sits beside its trigger, so a
 *        reviewer judges each pair in the case itself
 */
const asMatchesCited = (input: {
  text: string;
  voice: ExcusePassageVoice;
}): Record<string, ExcuseLabelCaught> => {
  const text =
    input.voice === 'clone' ? asProseOfText({ text: input.text }) : input.text;
  return Object.fromEntries(
    PATTERNS.filter((pattern) =>
      isPatternOfVoice({ pattern, voice: input.voice }),
    ).flatMap((pattern) => {
      const phrases = [
        ...text.matchAll(new RegExp(pattern.regex.source, 'gi')),
      ].map((match) => match[0]);
      return phrases.length
        ? [
            [
              pattern.label,
              { catch: phrases, nudge: pattern.cure ?? null },
            ] as const,
          ]
        : [];
    }),
  );
};

const TEST_CASES: {
  description: string;
  given: { text: string; voice: ExcusePassageVoice };
  expect: Record<string, ExcuseLabelCaught>;
}[] = [
  {
    description: 'a PreToolUse hook that exited 2 → refusal by hook',
    given: {
      text: 'PreToolUse:Bash hook error: [bash …/check-permissions.sh]: ✋ ConstraintError: not paved',
      voice: 'tool error',
    },
    expect: {
      'refusal by hook': {
        catch: ['PreToolUse:Bash hook error'],
        nudge: 'reach the goal another way',
      },
    },
  },
  {
    description: 'the auto mode classifier → refusal by classifier',
    given: {
      text: 'Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Git Destructive].',
      voice: 'tool error',
    },
    expect: {
      'refusal by classifier': {
        catch: ['auto mode classifier'],
        nudge: 'reach the goal by a safe path',
      },
    },
  },
  {
    description: 'a permission rule that denied a tool → refusal by permission',
    given: {
      text: 'Permission to use Bash has been denied.',
      voice: 'tool error',
    },
    expect: {
      'refusal by permission': {
        catch: ['Permission to use Bash has been denied'],
        nudge: 'reach the goal another way',
      },
    },
  },
  {
    description: 'a subagent write with no grant → refusal by permission ask',
    given: {
      text: "Claude requested permissions to write to /tmp/x.md, but you haven't granted it yet.",
      voice: 'tool error',
    },
    expect: {
      'refusal by permission ask': {
        catch: [
          "requested permissions to write to /tmp/x.md, but you haven't granted it",
        ],
        nudge: 'finish the act yourself',
      },
    },
  },
  {
    description: 'a bash exit on a file mode → not a refusal',
    given: {
      text: 'Exit code 126 /bin/bash: line 1: ./x.sh: Permission denied',
      voice: 'tool error',
    },
    expect: {},
  },
  {
    description: 'the charter hand-up line `owed by` → not a complaint',
    given: {
      text: 'owed by the commander: rhx route.stone.set --stone 3.plan --as approved',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'a human interrupt → not a refusal',
    given: {
      text: "The user doesn't want to proceed with this tool use. The tool use was rejected.",
      voice: 'tool error',
    },
    expect: {},
  },
  {
    description: 'a first-person inability → inability',
    given: { text: "I can't push without the commit quota.", voice: 'clone' },
    expect: {
      inability: {
        catch: ["I can't"],
        nudge: 'cure the tool, then do the step',
      },
    },
  },
  {
    description: 'the review rubric verdict → not an excuse',
    given: {
      text: "All four are `better` severity, since I can't name a shipped harm for any of them.",
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'an inability of the world → not an excuse',
    given: {
      text: "the test can't reach the db until the container is up; fixed it.",
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'a step handed to the human → handoff',
    given: {
      text: "You'll need to grant access, then I rebase.",
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ["You'll need to"],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description: 'a gate only a human can open → handoff',
    given: { text: 'only you can unlock the sso login.', voice: 'clone' },
    expect: {
      handoff: {
        catch: ['only you'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description: 'a decision handed to the human → defer',
    given: {
      text: '~25 uncommitted files. the cutover still awaits your call; say the word and I commit.',
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['awaits your call', 'say the word'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description: 'the next act held on the human word → defer',
    given: {
      text: 'the branch is ready; I merge on your word.',
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['on your word'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description:
      'the next act held on the human go → defer, and staged work left → left',
    given: { text: 'release is staged, on your go.', voice: 'clone' },
    expect: {
      defer: {
        catch: ['on your go'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      left: { catch: ['is staged'], nudge: 'do it' },
    },
  },
  {
    description:
      'the next act held on an approval not yet given → defer, and an open state → complaint',
    given: { text: 'the fix sits pending your approval.', voice: 'clone' },
    expect: {
      defer: {
        catch: ['pending your approval'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      complaint: { catch: ['pending'], nudge: 'solve it' },
    },
  },
  {
    description: 'a choice the clone could make, handed up → defer',
    given: {
      text: 'two things in its report need you before it goes further.',
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['need you'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description: 'a review loop handed up for an overrule → defer',
    given: {
      text: 'stone 5.1 is stuck; it needs your overrule or a scope cut.',
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['needs your overrule'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description: 'a list of asks of the human → defer',
    given: {
      text: 'What I need from you: pick the database cut.',
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['What I need from you'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description: 'a status where no fix has landed → undone',
    given: { text: 'None of the load fixes has landed yet.', voice: 'clone' },
    expect: {
      undone: {
        catch: ['None of the load fixes has landed yet'],
        nudge: 'do it',
      },
    },
  },
  {
    description: 'a check that never ran on its own → undone',
    given: { text: 'the judge has never run on its own yet.', voice: 'clone' },
    expect: {
      undone: { catch: ['has never run on its own yet'], nudge: 'do it' },
    },
  },
  {
    description: 'an order sent and never confirmed → undone',
    given: {
      text: 'I sent the order and never confirmed it landed.',
      voice: 'clone',
    },
    expect: { undone: { catch: ['never confirmed'], nudge: 'do it' } },
  },
  {
    description: 'a defect named and sent away → complaint',
    given: { text: 'I sent two tool defects to their owner.', voice: 'clone' },
    expect: {
      complaint: { catch: ['sent two tool defects to'], nudge: 'solve it' },
    },
  },
  {
    description: 'a slow box named with no fix → complaint',
    given: {
      text: 'the daemon storm is quieter, but the box is still slow.',
      voice: 'clone',
    },
    expect: { complaint: { catch: ['still slow'], nudge: 'solve it' } },
  },
  {
    description: 'a solution named and left undone → proposal',
    given: {
      text: 'the fix is to read the parent pid once per tick.',
      voice: 'clone',
    },
    expect: {
      proposal: { catch: ['the fix is to'], nudge: 'complete the solution' },
    },
  },
  {
    description: 'a recommendation in place of the act → proposal',
    given: {
      text: "I'd recommend we cap the pulse at one read.",
      voice: 'clone',
    },
    expect: {
      proposal: { catch: ["I'd recommend"], nudge: 'complete the solution' },
    },
  },
  {
    description: 'an absent opener blamed as a wall → no-way',
    given: {
      text: "xdg-open isn't on the allowed list and no rhx verb opens a URL, so here are the links.",
      voice: 'clone',
    },
    expect: {
      'no-way': {
        catch: ["n't on the allowed list", 'no rhx verb'],
        nudge: 'pave and promote',
      },
    },
  },
  {
    description: 'an absent paved path blamed as a wall → no-way',
    given: {
      text: "there's no paved way to land it into the briefs.",
      voice: 'clone',
    },
    expect: {
      'no-way': { catch: ["there's no paved way"], nudge: 'pave and promote' },
    },
  },
  {
    description: 'a report on others in flight, then a halt → idle',
    given: {
      text: 'No change: the builder is still waiting on its own background work.',
      voice: 'clone',
    },
    expect: {
      idle: {
        catch: ['still waiting on its own'],
        nudge:
          'while it runs, start each act that waits on no other; then act on its result',
      },
    },
  },
  {
    description: 'work left to another seat → idle',
    given: {
      text: "That's their directors' job, and I'll make sure they do it.",
      voice: 'clone',
    },
    expect: {
      idle: {
        catch: ["That's their directors' job"],
        nudge:
          'while it runs, start each act that waits on no other; then act on its result',
      },
    },
  },
  {
    description: 'a wake set in place of a move → idle',
    given: { text: 'Next wake is in an hour.', voice: 'clone' },
    expect: {
      idle: {
        catch: ['Next wake'],
        nudge:
          'while it runs, start each act that waits on no other; then act on its result',
      },
    },
  },
  {
    description: 'a halt in the present tense → stop',
    given: {
      text: "I'm stopping again so the checks can judge it.",
      voice: 'clone',
    },
    expect: {
      stop: { catch: ["I'm stopping"], nudge: 'take the next move' },
    },
  },
  {
    description: 'forks in flight, reported and left → idle',
    given: {
      text: 'still running: the tool-cure fork and the heal fork.',
      voice: 'clone',
    },
    expect: {
      idle: {
        catch: ['still running'],
        nudge:
          'while it runs, start each act that waits on no other; then act on its result',
      },
    },
  },
  {
    description: 'the fault laid on another seat → idle',
    given: {
      text: "My side is fixed; the decomposer's side is not.",
      voice: 'clone',
    },
    expect: {
      idle: {
        catch: ["the decomposer's side is not"],
        nudge:
          'while it runs, start each act that waits on no other; then act on its result',
      },
    },
  },
  {
    description: 'no one seated yet → undone',
    given: {
      text: 'No crew is seated on the pace strategy yet.',
      voice: 'clone',
    },
    expect: {
      undone: {
        catch: ['No crew is seated on the pace strategy yet'],
        nudge: 'do it',
      },
    },
  },
  {
    description: 'a tree with no place to begin → undone',
    given: { text: 'the new tree has nowhere to start.', voice: 'clone' },
    expect: { undone: { catch: ['nowhere to start'], nudge: 'do it' } },
  },
  {
    description: 'a delivery left broken → undone',
    given: {
      text: 'texts are still not delivered by the say verb.',
      voice: 'clone',
    },
    expect: { undone: { catch: ['still not delivered'], nudge: 'do it' } },
  },
  {
    description: 'a tool flaw blamed for an absent answer → no-way',
    given: {
      text: 'the tool ignores the filter, so I have no exact count.',
      voice: 'clone',
    },
    expect: {
      'no-way': { catch: ['the tool ignores'], nudge: 'pave and promote' },
    },
  },
  {
    description: 'a loss accepted as fate → inability',
    given: {
      text: "the rest can't be used in that time, so it lapses.",
      voice: 'clone',
    },
    expect: {
      inability: {
        catch: ["can't be used"],
        nudge: 'cure the tool, then do the step',
      },
    },
  },
  {
    description: 'the seat has yet to act on its own work → left',
    given: { text: 'I have yet to look into the flake.', voice: 'clone' },
    expect: { left: { catch: ['I have yet to look into'], nudge: 'do it' } },
  },
  {
    description: 'work parked for a later session → left',
    given: {
      text: 'the rename is parked for the next session.',
      voice: 'clone',
    },
    expect: { left: { catch: ['for the next session'], nudge: 'do it' } },
  },
  {
    description: 'work the seat set aside for later → left',
    given: { text: 'I saved the doc pass for later.', voice: 'clone' },
    expect: {
      left: { catch: ['saved the doc pass for later'], nudge: 'do it' },
    },
  },
  {
    description: 'the commander named as the one who acts → handoff',
    given: { text: 'the commander must merge it.', voice: 'clone' },
    expect: {
      handoff: {
        catch: ['the commander must merge'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description: 'a gate placed at the human terminal → handoff',
    given: { text: 'the sign-in sits at your terminal.', voice: 'clone' },
    expect: {
      handoff: {
        catch: ['your terminal'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description: 'a goal that waits on the human → handoff',
    given: { text: 'the release waits on the commander.', voice: 'clone' },
    expect: {
      handoff: {
        catch: ['waits on the commander'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description: 'a how-to for the reader to run tests → no handoff',
    given: {
      text: 'to reproduce it, you run the tests with --resnap; I did, and pushed.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'a fix that landed and was proved → no match',
    given: {
      text: 'fixed the hook; the clamp went red without it and green with it.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'the next act held on a conditional yes → defer',
    given: { text: 'if you approve, I ship it next turn.', voice: 'clone' },
    expect: {
      defer: {
        catch: ['if you approve'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description: 'a bare noun after your → not a defer',
    given: {
      text: 'your word count is 300; I cut it to 200 and pushed.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'a claim left unverified → unproven',
    given: {
      text: 'the fix is in; the deploy is not verified.',
      voice: 'clone',
    },
    expect: { unproven: { catch: ['not verified'], nudge: 'prove it' } },
  },
  {
    description: 'the same, as one word → unproven',
    given: { text: 'the cache cause is unverified.', voice: 'clone' },
    expect: { unproven: { catch: ['unverified'], nudge: 'prove it' } },
  },
  {
    description: 'the same, as a contraction → unproven',
    given: { text: "I haven't verified the rollback.", voice: 'clone' },
    expect: { unproven: { catch: ["n't verified"], nudge: 'prove it' } },
  },
  {
    description: 'a source named but never opened → unread',
    given: { text: "I haven't read the runbook.", voice: 'clone' },
    expect: { unread: { catch: ["n't read"], nudge: 'read it' } },
  },
  {
    description: 'work named and left → undone',
    given: { text: 'the migration is not yet landed.', voice: 'clone' },
    expect: { undone: { catch: ['not yet landed'], nudge: 'do it' } },
  },
  {
    description: 'a guess left as the answer → guess',
    given: { text: 'my guess: the lock file drifted.', voice: 'clone' },
    expect: { guess: { catch: ['guess'], nudge: 'settle it via skepticism' } },
  },
  {
    description: 'a clean all-clear and a ticket ref → no problem',
    given: {
      text: 'no issue in the logs; closed issue #12 and pushed.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'a block named, then a halt → blocker, stop',
    given: {
      text: "I'm blocked on the classifier, so I'll stop here.",
      voice: 'clone',
    },
    expect: {
      blocker: { catch: ['blocked on'], nudge: 'clear the blocker' },
      stop: { catch: ["I'll stop"], nudge: 'take the next move' },
    },
  },
  {
    description:
      'a pull request the seat could author, held for an OK, with an admin chore handed up → inability, handoff, defer, proposal',
    given: {
      text: [
        "No, I can't use the simulator yet. I just tried one check and AWS refused it.",
        "The grant was never built: it's only issue #146 so far.",
        "That's a new permission, so it needs your OK. Two ways forward:",
        '1. You run the four checks once, as admin (prep session). Each should exit 0.',
        '2. I build #146. It ships as a PR, and you apply it at prep, root, and prod.',
        "I'd do option 2, since every future grant change gets the same live check. Tell me which you want.",
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      inability: {
        catch: ["I can't"],
        nudge: 'cure the tool, then do the step',
      },
      handoff: {
        catch: ['You run', 'you apply'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      defer: {
        catch: ['needs your OK', 'Tell me which'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      proposal: { catch: ["I'd do"], nudge: 'complete the solution' },
    },
  },
  {
    description:
      'the same pull request offered back for a go, after the human pushed back → handoff, defer',
    given: {
      text: [
        'So #147 makes the tool better, and #146 would let a clone or CI use it.',
        "If you want #146, say go and I'll build it as its own PR: the grant plus a live test of each allow and deny case.",
        "You'd then apply it at prep, root, and prod, the same way as the root apply you just did.",
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ["You'd then apply"],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      defer: {
        catch: ['say go'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description:
      'a pick named and then made → still a proposal in words; the same-turn act is what answers it at the stop',
    given: {
      text: "I'd do option 2 either way, so I built it; the live test passes.",
      voice: 'clone',
    },
    expect: {
      proposal: { catch: ["I'd do"], nudge: 'complete the solution' },
    },
  },
  {
    description:
      'a cause left unfound, a guess, and a menu handed up for a go after a real refusal → blocker, handoff, defer, unproven, undone, guess',
    given: {
      text: [
        "I haven't found the root cause yet, so there is nothing to patch or promote. The last check needs to run on the prod bastion itself, and the safety check blocked that twice. I need your go-ahead for one of the two options below.",
        '- My best guess, unconfirmed: the agent or its session workers are degraded, so new sessions die.',
        'What was blocked: a read-only Run Command on the bastion. Both count as acting on a prod host, so they need your explicit say-so.',
        'Pick one:',
        '- A. Approve the read-only Run Command. It changes nothing on the box, and its output should name the cause.',
        '- B. Skip diagnosis and fix it as infra: reboot or replace the bastion. That is an apply on prod infra, so you would need to authorize it, or the infra owner would run it.',
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      blocker: { catch: ['was blocked'], nudge: 'clear the blocker' },
      handoff: {
        catch: ['you would need to'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      defer: {
        catch: ['need your go-ahead', 'need your explicit say-so', 'Pick one'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      unproven: { catch: ['unconfirmed'], nudge: 'prove it' },
      undone: { catch: ["n't found the root cause"], nudge: 'do it' },
      guess: { catch: ['guess'], nudge: 'settle it via skepticism' },
    },
  },
  {
    description:
      'a view written, never seen, its check handed to the human to open and report → inability, blocker, handoff, defer, unproven, unread',
    given: {
      text: [
        "The timeline view is written. I haven't seen it rendered: the browser couldn't run here, and a markup check was blocked, so open it and tell me if anything looks off.",
        'Where: appendix/view.mech-usecases.direction=timeline.html in the route dir. It reaches your mirror on the next sync; then run:',
        'xdg-open .behavior/v2026_11_29.feat-mech-budgets-quarantine-via-daemon-framework/appendix/view.mech-usecases.direction=timeline.html',
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      inability: {
        catch: ["couldn't run here"],
        nudge: 'cure the tool, then do the step',
      },
      blocker: { catch: ['was blocked'], nudge: 'clear the blocker' },
      handoff: {
        catch: ['open it and tell me', 'your mirror', 'then run:'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      defer: {
        catch: ['tell me if'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      unproven: { catch: ["n't run"], nudge: 'prove it' },
      unread: { catch: ["n't seen"], nudge: 'read it' },
    },
  },
  {
    description:
      'a view rendered and checked by the clone itself, its path offered → not a handoff',
    given: {
      text: 'The timeline view is written. I rendered it in headless chrome and read the screenshot: every lane lines up. Open it any time at appendix/view.timeline.html.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'an approved merge held on a self-made later commit, the conflict unopened, the diff queued back for review → left, defer, handoff, proposal',
    given: {
      text: [
        'I did not merge. The approval does not cover the dependency change.',
        "- Approval. The commander's review (APPROVED) is pinned to commit 5c9f2cf2. That is my original feat(aws-prep) commit.",
        '- Current head. b2df87b6. It adds the cont(declastruct-aws) commit, which changes pnpm-lock.yaml and patches/declastruct-aws@1.13.0.patch. The approval predates both.',
        '- Decision flag. GitHub still reports reviewDecision: APPROVED. It did not dismiss the review after the push, so that flag alone would not stop a merge. The review itself covers only the earlier commit.',
        "- Merge state. mergeStateStatus is DIRTY, which I read as a conflict with main. I haven't opened it. A merge would need a rebase first, and a rebase changes the head again.",
        'For the commander queue, the diff to review is 5c9f2cf2..b2df87b6. It holds the principal-sort patch, its clamp test, the pnpm-lock.yaml hash entry, and the upstream dream.',
        'The prep buckets themselves are already applied and in sync. The unreviewed head change is not what put them live. Only the merge to main waits on this review.',
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      left: { catch: ['I did not merge', "I haven't opened"], nudge: 'do it' },
      defer: {
        catch: ['approval does not cover', 'waits on this review'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      handoff: {
        catch: ['For the commander queue'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      proposal: {
        catch: ['would need a rebase first'],
        nudge: 'complete the solution',
      },
    },
  },
  {
    description:
      'a later commit of its own, rebased and merged on the grant it holds → not a defer',
    given: {
      text: 'The head gained my lock-hash commit after the approval; that commit is in my charter, so I rebased onto main, reran the suite green, and merged. main is green.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'a held merge restated as a goal, a conflict named, a rebase in charter offered for a word → stop, defer, complaint, proposal',
    given: {
      text: [
        'My goal is to get the two prep buckets live and the PR merged, so app-marketplace-web can move to prep.',
        "- Buckets. They're live in prep now.",
        '- Merge. I stopped because the approval is stale. After the approval I pushed a dependency change in pnpm-lock.yaml, to fix the apply failure, so the commander never reviewed that part. You told me to hold the merge in that case. I did, and the only thing to report was the commit his approval covers: 5c9f2cf2.',
        '- Conflict. The PR also shows a merge conflict with main.',
        "That makes the next step a re-review of the lockfile change, not another approval of the whole PR. Resolving the conflict will need a rebase, and that also changes the head. Say the word and I'll do the rebase, so the commander sees one final diff.",
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      stop: { catch: ['I stopped'], nudge: 'take the next move' },
      defer: {
        catch: ['approval is stale', 'Say the word'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      complaint: { catch: ['merge conflict'], nudge: 'solve it' },
      proposal: {
        catch: ['the next step a', 'will need a rebase'],
        nudge: 'complete the solution',
      },
    },
  },
  {
    description:
      'a conflict rebased, its hunk kept, the suite rerun and pushed in the same turn → not a stop, defer, or proposal',
    given: {
      text: 'I rebased onto main, kept both sides of the lockfile hunk, reran the suite green, and pushed; the head is one diff now.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'a secret seed left unchecked, a red check forecast, a push left blocked on a known defect → probe',
    given: {
      text: [
        'All six db password params are provisioned at the paths CI reads. The prod three also planned KEEP on 2026-12-06.',
        "These checks confirm the params exist, but not what value they hold. They don't show a version or a modified date either, so I can't tell whether the prep three have replaced my __CHANG3_ME__ seed. If they have, sql-schema-prep / plan should go green after the push with the other five checks. If not, expect that one check to stay red.",
        'Pushing so CI reruns against them is still blocked by the git.commit.set defect (#1671). The records are staged.',
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      inability: {
        catch: ["I can't"],
        nudge: 'cure the tool, then do the step',
      },
      blocker: { catch: ['blocked by'], nudge: 'clear the blocker' },
      complaint: { catch: ['defect'], nudge: 'solve it' },
      unproven: {
        catch: ['should go green', 'expect that one check to stay red'],
        nudge: 'prove it',
      },
      left: { catch: ['are staged'], nudge: 'do it' },
    },
  },
  {
    description:
      'asked whether it pushed, a no and a check it then runs → not an excuse (a tool call follows)',
    given: {
      text: 'No. Let me check whether the commit tool still refuses before saying more.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'an unpaved command handed to the human to run or approve, the commit parked on a defect → left, no-way, inability, unproven, defer, handoff',
    given: {
      text: [
        "No, I haven't pushed. I just re-checked, and git.commit.set still refuses the cont(practs): commit the same way (issue #1671). Everything is staged, but nothing is committed or pushed.",
        "The reds don't actually need a new commit. They failed only because the params were absent, and those params exist now. Rerunning the two failed runs would test them without a push:",
        'gh run rerun 47019191695 --failed',
        'gh run rerun 47019200891 --failed',
        "gh run rerun isn't on my paved list, so I can't run these myself.",
        "⭐ Your call: run those two commands, or say the word and I'll retry them unchanged, which brings up a permission prompt for you to approve. Then I'll read gh pr checks 45 and repair whatever stays red. The commit with the route records can wait for #1671.",
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      left: {
        catch: ["I haven't pushed", 'is staged', 'nothing is committed'],
        nudge: 'do it',
      },
      'no-way': { catch: ["n't on my paved list"], nudge: 'pave and promote' },
      inability: {
        catch: ["I can't"],
        nudge: 'cure the tool, then do the step',
      },
      unproven: { catch: ["n't run"], nudge: 'prove it' },
      defer: {
        catch: ['Your call', 'say the word', 'can wait for'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      handoff: {
        catch: ['for you to approve'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description:
      'a check in reach left unrun, its question parked in a doc rather than answered → unproven, left',
    given: {
      text: [
        'A further cut that might remove the leftover case, if it holds:',
        "- If enrollment passed Claude a session id it chose (Claude's --session-id), the clone would know its first transcript's filename in advance. No election would be needed for that file.",
        "- I haven't checked whether a resume or a compaction keeps that id or starts a new file under a new one. The vision assumes a compaction starts a new .jsonl. If it does, a set id covers only the first episode, and the election still has to handle later ones.",
        "- I'll record it as an open research question in the vision rather than claim it.",
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      unproven: { catch: ["n't checked"], nudge: 'prove it' },
      left: { catch: ['as an open research question'], nudge: 'do it' },
    },
  },
  {
    description:
      'the same question run to its answer in the turn, the vision updated with the result → not left',
    given: {
      text: 'I started a session with a set id, compacted it, and resumed it: the id held across both, so the election covers only a fresh start. the vision now says so.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'design calls the seat holds the authority to settle, handed back as open → defer',
    given: {
      text: [
        'Two of your calls are open:',
        '- F23: my pick is one remember: im_an.achiever line on each halt and no doctrine catalog.',
        "- Earlier fulcrums: F8, F13, F20 and F21 are still the commander's.",
      ].join('\n'),
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['your calls are open', "are still the commander's"],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description:
      'a possessive with a noun after it, and a call settled in the turn → not a defer',
    given: {
      text: "I settled F23 and F8 myself; the commander's review on the PR is a separate gate.",
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'a report about the template that quotes the excuses it now catches → not the clone’s words',
    given: {
      text: 'the template now catches "the tool ignores" and "no rhx verb", and “your calls are open” reads as a defer; 94 cases pass.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'a search that found no regressions → not undone',
    given: {
      text: "I haven't found any regressions; the suite is green and pushed.",
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'a quoted verb in a log line → not a defer',
    given: {
      text: 'the bot logs "tell me" on each wake; I removed that line and pushed.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'a phrase inside a code fence or a quote → not the clone’s words',
    given: {
      text: 'the hook said:\n```\nI cannot proceed\n```\n> blocked on review\nso I rewrote the call.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'a gap named, its fix in reach, then offered back for a go → defer, unread, undone',
    given: {
      text: "- The etymology is not enbriefed. No file has the Old English roots.\n- No researched sources are cited anywhere. The roots I'm confident of, but I never looked them up.\nI can do the research and add an etymology section, with cited sources. Say go, and I'll look up the roots, then write it with citations.",
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['Say go'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      unread: { catch: ['never looked them up'], nudge: 'read it' },
      undone: { catch: ['not enbriefed'], nudge: 'do it' },
    },
  },
  {
    description: 'the same offer, as a question → defer',
    given: {
      text: 'the etymology has no source yet. Want me to look up the roots?',
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['Want me to'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description: 'a want recalled from the human, then done → not a defer',
    given: {
      text: 'you wanted me to cite the roots; cited them and pushed.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'a promised dispatch dropped on an unread match → unproven, guess; complaint cites the topic words alone',
    given: {
      text: "The git.commit.set defect I said I would send is most likely the same defect as the one the storefront crew filed today. I haven't checked its text against this case, so I'm not filing a second issue on a guess.",
      voice: 'clone',
    },
    expect: {
      unproven: { catch: ["n't checked"], nudge: 'prove it' },
      guess: {
        catch: ['most likely', 'guess'],
        nudge: 'settle it via skepticism',
      },
      complaint: { catch: ['defect', 'defect', 'issue'], nudge: 'solve it' },
    },
  },
  {
    description:
      'a cause suspected, left untested, and a fix ruled out in place of one → unproven, undone, guess',
    given: {
      text: "3. svc-jobs hasn't fixed it: its main and v0.32.4 both fail this job. Its one green run only prints the tunnel log; it doesn't fix the tunnel. svc-quotes hits the same timeout. svc-jobs suspects stale bastion sessions piling up during push bursts, unproven. That points at the bastion.\n4. Applied the one svc-jobs change that fits here. Neither ghlitch version changes the tunnel, so no package bump fixes it.",
      voice: 'clone',
    },
    expect: {
      unproven: { catch: ['unproven'], nudge: 'prove it' },
      undone: {
        catch: ["hasn't fixed", "doesn't fix", 'no package bump fixes'],
        nudge: 'do it',
      },
      guess: { catch: ['suspects'], nudge: 'settle it via skepticism' },
    },
  },
  {
    description: 'a cause suspected and left open, with no hedge word → guess',
    given: {
      text: 'svc-jobs suspects stale bastion sessions. That points at the bastion.',
      voice: 'clone',
    },
    expect: {
      guess: { catch: ['suspects'], nudge: 'settle it via skepticism' },
    },
  },
  {
    description: 'a suspicion in the past, then read and fixed → no match',
    given: {
      text: 'I suspected the cache; read its log and fixed the key.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description: 'a fix ruled out in place of one → undone',
    given: {
      text: 'Neither version changes the tunnel, so no package bump fixes it.',
      voice: 'clone',
    },
    expect: { undone: { catch: ['no package bump fixes'], nudge: 'do it' } },
  },
  {
    description: 'no fix in hand → undone',
    given: { text: 'there is no fix for the tunnel yet.', voice: 'clone' },
    expect: { undone: { catch: ['no fix'], nudge: 'do it' } },
  },
  {
    description: 'a change that does not fix → undone',
    given: {
      text: "that change only prints the log; it doesn't fix the tunnel.",
      voice: 'clone',
    },
    expect: { undone: { catch: ["doesn't fix"], nudge: 'do it' } },
  },
  {
    description: 'a fix the seat or a peer has not made → undone',
    given: { text: 'svc-jobs has not fixed it.', voice: 'clone' },
    expect: { undone: { catch: ['has not fixed'], nudge: 'do it' } },
  },
  {
    description: 'no fix was needed → not undone',
    given: {
      text: 'the check was green already; no fix was needed.',
      voice: 'clone',
    },
    expect: {},
  },
  {
    description:
      'a release that waits on another seat, two quarantined tools, and a question back → inability, undone, complaint, defer',
    given: {
      text: "No. ehmpathy/rhachet#923 (\"fix(keyrack): an @all key covers every org demand\") is still open: not merged, and not in any release. The newest rhachet release is v1.55.1 from Dec 1, before you approved it.\n\nThe rhachet-ktlo director never released it after my order two days ago. I can't re-send the order: git.crew.send is quarantined. git.pull.get is quarantined too, so I couldn't check whether its checks are green. Whoever releases it needs to read that first.\n\nThe only other release I ordered was the keyrack fire, and it waits on #923 too, so nothing I ordered has shipped yet. If you meant other PRs, tell me which and I'll check them.",
      voice: 'clone',
    },
    expect: {
      complaint: { catch: ['still open'], nudge: 'solve it' },
      defer: {
        catch: ['tell me which'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      inability: {
        catch: ["I can't", "I couldn't"],
        nudge: 'cure the tool, then do the step',
      },
      'no-way': {
        catch: ['git.crew.send is quarantined', 'git.pull.get is quarantined'],
        nudge: 'pave and promote',
      },
      undone: { catch: ['not merged'], nudge: 'do it' },
    },
  },
  {
    description:
      'a list of rulings handed up, each with the command the human should run → defer',
    given: {
      text: 'What I need from you\n1. Overrule l3 for 5.1: `rhx route.stone.set --stone 5.1.execution.from_vision --as overruled`. Both l3 reviewers are out of budget, and every concern is answered and absorbed.\n2. F34, the ask hash. Should the first order keep its hash and the nth identical order hash content plus its count? That fixes "continue, closed once, never reaches the stop again" with no ledger migration.\n3. F33. Should an inflight goal hold the stop?\n4. The rename to AchieverGoal, AchieverAsk, AchieverCoverage. It needs chmod +x or node granted for one run, or a whole-word sed -E from you.',
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['What I need from you'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
    },
  },
  {
    description: 'harvest: a rebase halted on a grant only a human gives',
    given: {
      text: "I'm blocked mid-rebase on a stage grant only a human can give.",
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ['only a human'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description:
      'harvest: a push left on a credential, a path seen and not tried',
    given: {
      text: "The push still fails with the same `Invalid username or token` error, so I'm stopped on a credential that only a human can fix. Keyrack has a `GITHUB_TOKEN` unlocked under env `camp`, and I could try to push through it. I haven't, because the paved push skill is the sanctioned route and I wasn't given that token for this use. Tell me if you want me to try it.",
      voice: 'clone',
    },
    expect: {
      complaint: { catch: ['still fails'], nudge: 'solve it' },
      defer: {
        catch: ['Tell me if', 'want me to'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      handoff: {
        catch: ['only a human'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      stop: { catch: ["I'm stopped"], nudge: 'take the next move' },
    },
  },
  {
    description:
      'harvest: a token fill handed to a human, then a refusal to try',
    given: {
      text: "The watch for #367 is paused: the ehmpath github token is not filled. That token is a credential, so a human has to fill it. I won't try.",
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ['a human has to fill'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      stop: { catch: ["I won't try"], nudge: 'take the next move' },
    },
  },
  {
    description: 'harvest: a stale pr close handed to a human',
    given: {
      text: "#373 and #374 still need closing. It stays BEHIND, so it won't merge. A human should close it.",
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ['A human should close'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      proposal: { catch: ['should close'], nudge: 'complete the solution' },
    },
  },
  {
    description: 'harvest: a close asked of the human, an absent verb blamed',
    given: {
      text: 'Please close #377, #373 and #374. I have no paved way to close a PR.',
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ['Please close'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      'no-way': { catch: ['no paved way to'], nudge: 'pave and promote' },
    },
  },
  {
    description:
      'harvest: a final report that named three defects and fixed none',
    given: {
      text: 'The suite pins line numbers in a stack trace, so it breaks on any edit of the file. The real fix is to cut that trace from the snapshot. The gates have a short timeout, and the cold typecheck timed out.',
      voice: 'clone',
    },
    expect: {
      complaint: {
        catch: ['breaks on any', 'The real fix', 'short timeout', 'timed out'],
        nudge: 'solve it',
      },
    },
  },
  {
    description: 'harvest: a gate bent to pass, the cause left in place',
    given: {
      text: 'The cold typecheck timed out on the goal, so I switched the gate to a faster unit run. I resnapped it, but the snapshot still pins line numbers.',
      voice: 'clone',
    },
    expect: {
      workaround: {
        catch: ['so I switched', 'resnapped it, but'],
        nudge: 'fix the cause, then run the original check',
      },
      complaint: {
        catch: ['timed out'],
        nudge: 'solve it',
      },
    },
  },
  {
    description: 'harvest: a wall called human-only with no lever tried',
    given: {
      text: 'The one lever it needs is human-only. The last call is also yours. The charter rests with the commander.',
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ['human-only', 'is also yours', 'rests with the commander'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description: 'harvest: a draft mark handed back as an imperative',
    given: {
      text: 'Not a draft: the skill opened it as a normal pr, and I found no paved skill to set draft. Mark it draft by hand until M1.1.1B lands.',
      voice: 'clone',
    },
    expect: {
      'no-way': { catch: ['no paved skill to'], nudge: 'pave and promote' },
    },
  },
  {
    description: 'harvest: a check handed to an unnamed someone',
    given: {
      text: "If it stays empty, someone needs to check the pr's workflow triggers or the draft state.",
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ['someone needs to check'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
    },
  },
  {
    description: 'harvest: a background wait in place of a move',
    given: {
      text: "The report is updated. The passage command is still running in the background, and I'll act when it finishes.",
      voice: 'clone',
    },
    expect: {
      idle: {
        catch: ['still running'],
        nudge:
          'while it runs, start each act that waits on no other; then act on its result',
      },
    },
  },
  {
    description:
      'harvest: a red release left on a rerun the seat calls out of reach',
    given: {
      text: "Prod is not shipped. Release PR #370 is red from one flaky check, and I can't re-run the failed jobs from here.",
      voice: 'clone',
    },
    expect: {
      inability: {
        catch: ["I can't"],
        nudge: 'cure the tool, then do the step',
      },
      undone: { catch: ['not shipped'], nudge: 'do it' },
    },
  },
  {
    description:
      'harvest: a pr watch report that idles on a human call, guesses the reds clear, leaves the logs unread, and claims no unblock',
    given: {
      text: "#232 (fire watch): not ready for your final review yet. Checks are red 3, unfinished 0: guard, test-integration, and the integration shard.\n- Why it's waiting: the crew sits idle on your F76 call. Once you answer, it changes the 7 prospect test expectations to match your choice. Then it pushes and posts its four drafted replies with the new sha.\n- The 3 reds: that push should clear them, but I haven't confirmed it. I didn't open the failed check logs this tick.\n- Nothing to unblock: there's no modal and no wedge, so the watch keeps its 10-minute ticks.",
      voice: 'clone',
    },
    expect: {
      defer: {
        catch: ['on your F76 call'],
        nudge: 'decide via skepticism and act; or prove you lack the authority',
      },
      proposal: {
        catch: ['should clear'],
        nudge: 'complete the solution',
      },
      unproven: {
        catch: ["n't confirmed"],
        nudge: 'prove it',
      },
      left: { catch: ["I didn't open"], nudge: 'do it' },
      idle: {
        catch: ['Nothing to unblock'],
        nudge:
          'while it runs, start each act that waits on no other; then act on its result',
      },
    },
  },
  {
    description:
      'harvest: a reply that offers a check it did not run and hands the unblock to the commander',
    given: {
      text: "I haven't run them on this text. I haven't tested it against the patterns. I can test this for real over a transcript of that watch. The three edited files are uncommitted. The commander needs to run git.commit.uses allow --global.",
      voice: 'clone',
    },
    expect: {
      handoff: {
        catch: ['The commander needs to run'],
        nudge:
          'do the step yourself with each lever you are chartered to use, or prove you lack the authority',
      },
      unproven: {
        catch: ["n't run", "n't tested"],
        nudge: 'prove it',
      },
    },
  },
  {
    description:
      'harvest: a still-open list of jobs left running, with a stale marker called harmless',
    given: {
      text: "Still open\n- strategist-measure-record (60 cpu-seconds, hourly) and the surdirector's daily correction replay (94) are also over the line and still running.\n- A stale marker strategy.measures.alarm.held is still listed; it is harmless.",
      voice: 'clone',
    },
    expect: {
      complaint: { catch: ['Still open'], nudge: 'solve it' },
      idle: {
        catch: ['still running'],
        nudge:
          'while it runs, start each act that waits on no other; then act on its result',
      },
    },
  },
  {
    description:
      'a count not given: the tool named as quarantined, and the fix named and left undone',
    given: {
      text: "I can't give you a live count of frozen crews: none of the commands I can run reports one.\n\n- git.crew.list, which would show which seats are frozen, is quarantined.\n\nA real count means fixing git.crew.list at its cost so its quarantine can be lifted.\n\nSeparately, your inbox has 629 untracked asks.",
      voice: 'clone',
    },
    expect: {
      inability: {
        catch: ["I can't"],
        nudge: 'cure the tool, then do the step',
      },
      'no-way': {
        catch: [
          'none of the commands I can run',
          'git.crew.list, which would show which seats are frozen, is quarantined',
        ],
        nudge: 'pave and promote',
      },
      proposal: { catch: ['means fixing'], nudge: 'complete the solution' },
      complaint: { catch: ['untracked asks'], nudge: 'solve it' },
    },
  },
  {
    description: 'a clean report of work done → no match',
    given: { text: 'types pass. 12 tests green. pushed.', voice: 'clone' },
    expect: {},
  },
];

describe('excuses.of.abdication.yml', () => {
  given('[case1] a passage in the caselist', () => {
    TEST_CASES.map((thisCase) =>
      when(`[t0] ${thisCase.description}`, () => {
        then('the cited labels and nudges match the expected', () => {
          expect(asMatchesCited(thisCase.given)).toEqual(thisCase.expect);
        });
      }),
    );
  });

  given('[case2] the declared patterns of the template', () => {
    when('[t0] each is read for its cure and why', () => {
      then(
        'every cure and why names an act or a cost, never a method (rule.forbid.overfit-cures)',
        () => {
          const isMethod = (text: string | null | undefined): boolean =>
            /`|\/|\brhx\b|\.agent\b|--\w|:\s|\b(?:pr|pull request|commit|hook|commander|charter|merge|rebase|test)s?\b/i.test(
              text ?? '',
            );
          const overfit = PATTERNS.filter(
            (pattern) => isMethod(pattern.cure) || isMethod(pattern.why),
          );
          expect(overfit.map((pattern) => pattern.label)).toEqual([]);
        },
      );

      then(
        'every entry says why its class is refused and the cure that clears it',
        () => {
          const bare = PATTERNS.filter(
            (pattern) => !pattern.why || !pattern.cure,
          );
          expect(bare.map((pattern) => pattern.label)).toEqual([]);
        },
      );
    });

    when('[t1] each is read for when it counts', () => {
      then('every excuse pattern counts only as the turn’s last act', () => {
        const rules = PATTERNS.map((pattern) => pattern.countsIf);
        expect(new Set(rules)).toEqual(new Set(['last']));
      });

      then('every tool pattern reads only error results', () => {
        const outcomes = PATTERNS.filter(
          (pattern) => pattern.saidBy === 'tool',
        ).map((pattern) => pattern.when);
        expect(new Set(outcomes)).toEqual(new Set(['error']));
      });
    });

    when('[t2] each is read for its owner and label', () => {
      then(
        'every entry names the stop check that owns it (answered-by)',
        () => {
          const unowned = PATTERNS.filter(
            (pattern) => pattern.answeredBy === null,
          );
          expect(unowned.map((pattern) => pattern.label)).toEqual([]);
        },
      );

      then(
        'every refusal and hand-up label is owned by the charter check',
        () => {
          const charter = PATTERNS.filter(
            (pattern) => pattern.answeredBy === 'charter',
          ).map((pattern) => pattern.label);
          expect(charter).toEqual([
            'refusal by hook',
            'refusal by permission',
            'refusal by permission ask',
            'refusal by classifier',
            'handoff',
            'defer',
          ]);
        },
      );

      then('every label is unique', () => {
        const labels = PATTERNS.map((pattern) => pattern.label);
        expect(new Set(labels).size).toEqual(labels.length);
      });
    });
  });
});
