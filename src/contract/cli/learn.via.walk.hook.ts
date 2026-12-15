/**
 * .what = cli entrypoint for the learner learn.via.walk.hook skill
 * .why = the walk hooks act on their own: they serve a walk to any seat idle 10+ minutes after
 *        3h. that is a charge a short session never asked for, so they ship off, and a tree
 *        whose seat runs long turns them on here. isolated on its own cli subpath
 *        (rule.require.isolated-cli-subpath-exports)
 *
 * verbs:
 *   get      → whether the walk hooks are on in this tree
 *   set on   → turn them on
 *   set off  → turn them off
 *   del      → an alias of set off
 */
import { ConstraintError } from 'helpful-errors';

import { getOwnInvocationArgs } from '@src/domain.operations/cli/getOwnInvocationArgs';
import { asLearnerRefusal } from '@src/domain.operations/learn/asLearnerRefusal';
import { asLearnPathShown } from '@src/domain.operations/learn/asLearnPathShown';
import { emitLearnerHeader } from '@src/domain.operations/learn/emitLearnerHeader';
import { emitLearnerRefusal } from '@src/domain.operations/learn/emitLearnerRefusal';
import { getOneLearnerSkillCacheDir } from '@src/domain.operations/learn/getOneLearnerSkillCacheDir';
import { asWalkAgo } from '@src/domain.operations/learn/walk/asWalkAgo';
import { asWalkHookToggleOutcome } from '@src/domain.operations/learn/walk/asWalkHookToggleOutcome';
import { daoWalk } from '@src/domain.operations/learn/walk/daoWalk';
import { WALK_RULES } from '@src/domain.operations/learn/walk/WALK_RULES';

const SKILL = 'learn.via.walk.hook';

/**
 * .what = throw a refusal the caller must fix, exit 2
 * .why = every refusal here is a bad verb or flag, so each names `--help` as its fix
 */
const refuse = (input: { reason: string }): never => {
  throw asLearnerRefusal({
    skill: SKILL,
    reason: input.reason,
    leaves: [],
    fix: `rhx ${SKILL} --help`,
  });
};

/**
 * .what = the verb as one of the four this skill reads
 * .why = help is checked first, as in the peer learner clis, so a caller who typed a bad flag
 *        and reached for `--help` still gets the usage; any other flag is refused, never ignored
 */
const asVerb = (input: { args: string[] }): 'get' | 'on' | 'off' | 'help' => {
  // help wins over any other arg, so a caller who asks for usage always gets it
  if (input.args.includes('--help') || input.args.includes('-h')) return 'help';
  const unknownFlag = input.args.find((arg) => arg.startsWith('-'));
  if (unknownFlag) refuse({ reason: `unknown flag '${unknownFlag}'` });
  const joined = input.args.join(' ');
  if (joined === 'get') return 'get';
  if (joined === 'set on') return 'on';
  if (joined === 'set off' || joined === 'del') return 'off';
  if (!joined)
    return refuse({
      reason: 'a verb is required: get | set on | set off | del',
    });
  return refuse({
    reason: `unknown verb '${joined}': get | set on | set off | del`,
  });
};

/**
 * .what = emit the --help usage to stdout
 * .why = every user-faced op explains itself on demand (rule.require.help-on-demand); the
 *        default, the scope, and the price when off are stated, since they decide the toggle
 */
const emitHelp = (): void => {
  emitLearnerHeader({ vibe: 'tend the walk', command: SKILL });
  [
    '   ├─ what = turn the learn.via.walk hooks on or off for this tree',
    `   ├─ usage = rhx ${SKILL} <verb>`,
    '   ├─ verbs',
    '   │  ├─ get      report whether the walk hooks are on in this tree',
    '   │  ├─ set on   turn them on',
    '   │  ├─ set off  turn them off',
    '   │  └─ del      turn them off (an alias of set off)',
    '   ├─ default = off; no seat pays for a walk until its tree asks',
    '   ├─ scope = this tree only: the marker sits in the gitignored learner cache, never committed',
    `   ├─ effect when on = after ${asWalkAgo({ mins: WALK_RULES.everyMinsDefault })}, at the first stop once the seat woke from more than ${WALK_RULES.idleMinsDefault} minutes idle, the Stop hook serves a walk of ${WALK_RULES.stops.length} stops`,
    '   ├─ price when off = each walk hook exits in bash before node: one file test per stop and per prompt',
    '   ├─ examples',
    `   │  ├─ rhx ${SKILL} get       # is it on here?`,
    `   │  └─ rhx ${SKILL} set on    # turn it on for this long-run seat`,
    '   └─ exit = 0 done · 1 malfunction · 2 refused, with its fix',
  ].forEach((line) => console.log(line));
};

/**
 * .what = cli entrypoint for the learn.via.walk.hook skill
 *
 * exits 0 on success, a no-op, or --help · 2 on a refusal the caller must fix
 */
export const learnViaWalkHook = async (): Promise<void> => {
  try {
    const args = getOwnInvocationArgs(process.argv);
    const verb = asVerb({ args });
    if (verb === 'help') return emitHelp();
    const { repoRoot, dir } = getOneLearnerSkillCacheDir({
      cwd: process.cwd(),
      skill: 'learn.via.walk',
    });
    const marker = asLearnPathShown({ repoRoot, dir, name: '.on' });
    const isOnBefore = daoWalk.getOneIsOn({ dir });

    // get: report, change naught
    if (verb === 'get') {
      emitLearnerHeader({ vibe: 'the pond reflects', command: `${SKILL} get` });
      console.log(`   ├─ status = ${isOnBefore ? 'on' : 'off'}`);
      if (isOnBefore) {
        console.log(`   ├─ marker = ${marker}`);
        return console.log(`   └─ turn off = rhx ${SKILL} set off`);
      }
      return console.log(`   └─ turn on = rhx ${SKILL} set on`);
    }

    // set on | set off: converge, and name whether aught changed
    const isOn = verb === 'on';
    if (isOn !== isOnBefore) daoWalk.setIsOn({ dir, isOn });
    const outcome = asWalkHookToggleOutcome({ isOn, isOnBefore });
    // the header names the verb as typed, so a `del` reads back as `del` (as learn.terms.hook does)
    emitLearnerHeader({
      vibe: 'so it is',
      command: `${SKILL} ${args.join(' ')}`,
    });
    console.log(`   ├─ status = ${outcome}`);
    console.log(
      isOn
        ? `   └─ marker = ${marker} (this tree only, gitignored)`
        : `   └─ marker = ${marker} (absent)`,
    );
  } catch (error) {
    if (!(error instanceof ConstraintError)) throw error;
    emitLearnerRefusal({ skill: SKILL, error });
    process.exitCode = 2; // not process.exit, so a piped stderr drains whole
  }
};
