import { ConstraintError } from 'helpful-errors';

import { asDidYouKnowLines } from '@src/domain.operations/asDidYouKnowLines';
import { getInvocationArgs } from '@src/domain.operations/cli/getInvocationArgs';
import { asInstinctNudgeEffective } from '@src/domain.operations/instinct/asInstinctNudgeEffective';
import { asInstinctNudgeText } from '@src/domain.operations/instinct/asInstinctNudgeText';
import {
  asInstinctOfCallFromArgv,
  INSTINCT_OF_FAULT_OF_ROLE_ABSENT,
  type InstinctOfCall,
} from '@src/domain.operations/instinct/asInstinctOfCallFromArgv';
import { asInstinctOfCallShown } from '@src/domain.operations/instinct/asInstinctOfCallShown';
import { asInstinctOfRoleAbsentHint } from '@src/domain.operations/instinct/asInstinctOfRoleAbsentHint';
import { asInstinctVoiceShown } from '@src/domain.operations/instinct/asInstinctVoiceShown';
import { delInstinctConcernsFlagged } from '@src/domain.operations/instinct/delInstinctConcernsFlagged';
import { getAllRolesOfInstincts } from '@src/domain.operations/instinct/getAllRolesOfInstincts';
import { getOneInstinctOfStatus } from '@src/domain.operations/instinct/getOneInstinctOfStatus';
import { isInstinctRecordsOwner } from '@src/domain.operations/instinct/isInstinctRecordsOwner';
import { asInstinctLastAskOfSlug } from '@src/domain.operations/instinct/meter/asInstinctLastAskOfSlug';
import { asInstinctLastAskShown } from '@src/domain.operations/instinct/meter/asInstinctLastAskShown';
import { getAllInstinctAskMeters } from '@src/domain.operations/instinct/meter/getAllInstinctAskMeters';
import { DIR_OF_INSTINCT_LOGS } from '@src/domain.operations/instinct/meter/InstinctAskRecord';
import { withInstinctAskFaultRecorded } from '@src/domain.operations/instinct/meter/withInstinctAskFaultRecorded';
import { setInstinctAsksPrimedThenPoured } from '@src/domain.operations/instinct/setInstinctAsksPrimedThenPoured';
import { setInstinctNudgeSaid } from '@src/domain.operations/instinct/setInstinctNudgeSaid';
import { setInstinctOfToggle } from '@src/domain.operations/instinct/setInstinctOfToggle';
import { INSTINCT_BRAIN_DEFAULT } from '@src/domain.operations/instinct/stepInstinct';
import {
  stepInstinctOfEntry,
  stepInstinctsOfRole,
} from '@src/domain.operations/instinct/stepInstinctsOfRole';
import { genLogDirName } from '@src/domain.operations/review/genLogDirName';
import { getRouteBind } from '@src/domain.operations/route/bind/getRouteBind';
import { getRouteDriverCloneAddr } from '@src/domain.operations/route/reminder/getRouteDriverCloneAddr';
import { getOneInstinctBrainStackFault } from '@src/infra/brain/getOneInstinctBrainStackFault';

import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { asCliFaultOfError } from './asCliFaultOfError';
import { asCliParseRefusal } from './asCliParseRefusal';
import { asHookFaultNote } from './asHookFaultNote';
import { asOnStopPayload } from './asOnStopPayload';

/**
 * .what = the usage tree for `--help`
 * .why = a human learns the command from `--help` alone
 */
const USAGE = [
  '🦉 the instincts a role declares, run at each stop',
  '',
  '🫧 instinct.of',
  '   ├─ .what = run, report, or toggle the instincts one role declares in briefs/instincts/instincts.yml',
  '   ├─ usage',
  '   │  ├─ rhx instinct.of --role <role> get                    report each instinct: enabled or disabled',
  '   │  ├─ rhx instinct.of --role <role> set --as enabled       enable each instinct; the role hook asks at each stop',
  '   │  ├─ rhx instinct.of --role <role> set --as disabled      the role hook exits before any ask',
  '   │  ├─ rhx instinct.of --role <role> del                    remove the role from the state',
  '   │  └─ rhx instinct.of --role <role> --transcript <path>    run each enabled instinct once, by hand',
  '   ├─ options',
  '   │  ├─ --role <role>         the role whose instincts.yml to read (required)',
  '   │  ├─ --as <status>         with set: enabled or disabled (required by set)',
  '   │  ├─ --to <slug>           narrow get, set, or a run to one instinct',
  '   │  ├─ --transcript <path>   a .jsonl session transcript (default: the onStop payload on stdin)',
  '   │  ├─ --when hook.onStop    the hook call: hold on a hard nudge, spawn the soft, fail open',
  '   │  └─ --help, -h            show this usage',
  '   └─ notes',
  '      ├─ disabled is the default: no repo pays for an ask until it enables one',
  '      ├─ below a replay rate of 0.9, an instinct says only its recorded contradictions; its judgments stay in the trail',
  '      ├─ a hard nudge holds the stop only once its replay rate clears 0.9; below it, it runs soft',
  '      └─ the state lives in .meter/instinct.of.json, local to the clone',
  '',
].join('\n');

/**
 * .what = the onStop payload fields the run reads, or nulls when stdin holds none
 */
const getStopPayloadFromStdin = (): {
  transcriptPath: string | null;
  isStopHeldBefore: boolean;
} => {
  if (process.stdin.isTTY)
    return { transcriptPath: null, isStopHeldBefore: false };
  const raw = readFileSync(0, 'utf-8').trim();
  if (!raw) return { transcriptPath: null, isStopHeldBefore: false };
  const payload = asOnStopPayload({ raw, skill: 'instinct.of' });
  return {
    transcriptPath:
      typeof payload.transcript_path === 'string'
        ? payload.transcript_path
        : null,
    isStopHeldBefore: payload.stop_hook_active === true,
  };
};

/**
 * .what = `get`: each instinct with its toggle, its declared nudge, and the nudge it runs at
 */
const runGet = async (input: {
  repoRoot: string;
  call: InstinctOfCall;
}): Promise<void> => {
  const status = await getOneInstinctOfStatus({
    repoRoot: input.repoRoot,
    role: input.call.role,
    to: input.call.to,
  });
  const meters = await getAllInstinctAskMeters({ repoRoot: input.repoRoot });
  const last = status.instincts.length - 1;
  process.stdout.write(
    [
      '🦉 so it is',
      '',
      `🫧 ${asInstinctOfCallShown({ role: input.call.role, to: input.call.to, verb: 'get' })}`,
      `   ├─ hook: declared by the role; it reads the state at each stop`,
      `   ├─ state: ${status.stateShown}`,
      '   └─ instincts',
      ...status.instincts.flatMap((instinct, index) => {
        const effective = asInstinctNudgeEffective({
          instinct,
          isStopHeldBefore: false,
        });
        const branch = index === last ? '└─' : '├─';
        const trunk = index === last ? '   ' : '│  ';
        return [
          `      ${branch} ${instinct.slug}: ${instinct.toggle}`,
          `      ${trunk}├─ nudge: ${instinct.nudge}${
            effective.reason
              ? `, runs ${effective.nudge} (${effective.reason})`
              : ''
          }`,
          `      ${trunk}├─ voice: ${asInstinctVoiceShown({ instinct })}`,
          `      ${trunk}└─ last ask: ${asInstinctLastAskShown({
            last: asInstinctLastAskOfSlug({ meters, slug: instinct.slug }),
          })}`,
        ];
      }),
      '',
    ].join('\n'),
  );
};

/**
 * .what = `set --as …` and `del`: report each change
 */
const runToggle = async (input: {
  repoRoot: string;
  call: InstinctOfCall;
  as: 'enabled' | 'disabled' | 'absent';
}): Promise<void> => {
  // an enable needs a brain stack the instinct can ask, and the one its figures were measured on
  const stackFault =
    input.as === 'enabled'
      ? getOneInstinctBrainStackFault({ slug: INSTINCT_BRAIN_DEFAULT })
      : null;
  if (stackFault)
    throw new ConstraintError(`instinct.of: ${stackFault.fault}`, {
      hint: stackFault.hint,
    });

  const result = await setInstinctOfToggle({
    repoRoot: input.repoRoot,
    role: input.call.role,
    as: input.as,
    to: input.call.to,
  });
  const verbShown = input.as === 'absent' ? 'del' : `set --as ${input.as}`;
  const last = result.slugs.length - 1;

  // an enable names what each instinct will say aloud, since each asks the brain at every stop
  const voiceBySlug =
    input.as === 'enabled'
      ? new Map(
          (
            await getOneInstinctOfStatus({
              repoRoot: input.repoRoot,
              role: input.call.role,
              to: input.call.to,
            })
          ).instincts.map((instinct) => [
            instinct.slug,
            asInstinctVoiceShown({ instinct }),
          ]),
        )
      : null;
  process.stdout.write(
    [
      '🦉 so it is',
      '',
      `🫧 ${asInstinctOfCallShown({ role: input.call.role, to: input.call.to, verb: verbShown })}`,
      '   ├─ takes effect: at the next stop of every seat that holds the role',
      `   ├─ state: ${result.stateShown}`,
      result.slugs.length === 0
        ? '   └─ instincts removed: none; the role held no state'
        : `   └─ instincts ${input.as === 'absent' ? 'removed' : input.as}`,
      ...result.slugs.flatMap((slug, index) => {
        const branch = index === last ? '└─' : '├─';
        const trunk = index === last ? '   ' : '│  ';
        const voice = voiceBySlug?.get(slug) ?? null;
        return [
          `      ${branch} ${slug}`,
          ...(voice ? [`      ${trunk}└─ voice: ${voice}`] : []),
        ];
      }),
      ...(voiceBySlug
        ? asDidYouKnowLines({
            rows: [
              'each enabled instinct asks the brain once per stop',
              'see the spend with: rhx instinct._.cost',
            ],
          })
        : []),
      '',
    ].join('\n'),
  );
};

/**
 * .what = the detached soft child of one stop: ask the first instinct, then pour the rest
 * .why = it runs after the hook returned, so no terminal reads it; an unsaid nudge is advice
 *        lost, never a stop held. the first ask writes the shared judge prefix to the cache, so
 *        the pour behind it reads that prefix (rule.require.prime-the-shared-prefix-before-a-pour)
 * .note = each ask records its own fault in its trail, and the prime settles, so a fault in the
 *         prime never blocks the pour
 */
const runSoftChild = async (input: {
  repoRoot: string;
  call: InstinctOfCall;
}): Promise<void> => {
  const first = input.call.to;
  const transcriptPath = input.call.transcript;
  if (!first || !transcriptPath) return;
  const role = input.call.role;
  await setInstinctAsksPrimedThenPoured({
    slugs: [first, ...input.call.then],
    ask: ({ slug }) =>
      runSoftOne({ repoRoot: input.repoRoot, role, slug, transcriptPath }),
  });
};

/**
 * .what = one soft instinct of a soft child: ask, then say the nudge into the seat
 */
const runSoftOne = async (input: {
  repoRoot: string;
  role: string;
  slug: string;
  transcriptPath: string;
}): Promise<void> => {
  // the trail opens first: the child has no terminal, so a fault in any step below, its status
  // read included, lands in `output.fault.json`, never in a stderr no one reads
  const { slug, transcriptPath } = input;
  const entry = { slug, role: input.role, nudge: 'soft' as const };
  const logDir = path.join(
    input.repoRoot,
    DIR_OF_INSTINCT_LOGS,
    genLogDirName(),
  );
  await withInstinctAskFaultRecorded({ logDir, entry }, async () => {
    // the role's instincts, whole: the record check's owner is fixed across every child
    const status = await getOneInstinctOfStatus({
      repoRoot: input.repoRoot,
      role: input.role,
      to: null,
    });
    const instinct = status.instincts.find((each) => each.slug === slug);
    if (!instinct || instinct.toggle !== 'enabled') return;
    const result = await stepInstinctOfEntry({
      repoRoot: input.repoRoot,
      roleLink: status.roleLink,
      role: input.role,
      instinct,
      nudge: 'soft',
      transcriptPath,
      route: (await getRouteBind())?.route ?? null,
      isRecordsOwner: isInstinctRecordsOwner({
        instincts: status.instincts,
        slug,
      }),
      logDir,
    });
    if (result.status === 'planned' || result.concerns.length === 0) return;

    // say it; a say a clone missed releases its claim markers, so the next stop flags again. a
    // seat that is no clone can never be said into, so its markers stay: the loop guard holds
    const releaseUnsaid = async () => {
      if (!getRouteDriverCloneAddr()) return;
      await delInstinctConcernsFlagged({
        repoRoot: input.repoRoot,
        transcriptPath,
        concerns: result.concerns,
      });
    };
    const outcome = await setInstinctNudgeSaid({
      text: asInstinctNudgeText({
        instinct,
        concerns: result.concerns,
        contradictions: result.contradictions,
      }),
      logDir: result.logDir,
    }).catch(async (error: unknown) => {
      await releaseUnsaid();
      throw error;
    });
    if (!outcome.said) await releaseUnsaid();
  });
};

/**
 * .what = the run: by hook (payload on stdin) or by hand (--transcript)
 * .why = the hook holds on a hard nudge (exit 2) and passes in silence otherwise; a hand run
 *        prints what it found
 */
const runRun = async (input: {
  repoRoot: string;
  call: InstinctOfCall;
}): Promise<void> => {
  const isHook = input.call.when === 'hook.onStop';
  const payload = isHook
    ? getStopPayloadFromStdin()
    : { transcriptPath: null, isStopHeldBefore: false };
  const transcriptPath = input.call.transcript ?? payload.transcriptPath;

  // a hook payload with no transcript holds naught to judge, so the stop passes
  if (!transcriptPath && isHook) return;
  if (!transcriptPath)
    throw new ConstraintError('instinct.of: no transcript to read', {
      hint: 'pass --transcript <path>, or run it from the onStop hook',
    });

  const result = await stepInstinctsOfRole({
    repoRoot: input.repoRoot,
    role: input.call.role,
    to: input.call.to,
    transcriptPath,
    isStopHeldBefore: payload.isStopHeldBefore,
    route: (await getRouteBind())?.route ?? null,
  });

  // the hook: a fault is named behind its class, and fails open loud
  if (isHook && result.faults.length > 0)
    process.stderr.write(
      result.faults
        .map(
          (fault) =>
            `💥 MalfunctionError: instinct ${fault.slug} failed open, the stop passes: ${fault.fault}\n`,
        )
        .join(''),
    );

  // the hook: hold on a hard nudge (exit 2); else a fault exits 1, which passes the stop and
  // shows the stderr; a clean pass exits 0
  if (isHook && result.held) {
    process.stderr.write(`${result.held}\n`);
    process.exitCode = 2;
    return;
  }
  if (isHook && result.faults.length > 0) {
    process.exitCode = 1;
    return;
  }
  if (isHook) return;

  // by hand: report it all
  process.stdout.write(
    [
      '🦉 so it is',
      '',
      `🫧 ${asInstinctOfCallShown({ role: input.call.role, to: input.call.to, verb: null })}`,
      `   ├─ enabled: ${result.enabled}`,
      `   ├─ spawned soft: ${result.spawned.length > 0 ? result.spawned.join(', ') : 'none'}`,
      `   ├─ faults: ${result.faults.length}`,
      ...result.faults.map((fault) => `   │  └─ ${fault.slug}: ${fault.fault}`),
      `   └─ held: ${result.held ? 'yes' : 'no'}`,
      ...(result.held ? ['', result.held] : []),
      '',
    ].join('\n'),
  );
};

/**
 * .what = the verb of one parsed call, run
 */
const runCall = async (input: {
  repoRoot: string;
  call: InstinctOfCall;
}): Promise<void> => {
  const { call } = input;
  if (call.verb.kind === 'get') return runGet(input);
  if (call.verb.kind === 'set')
    return runToggle({ ...input, as: call.verb.as });
  if (call.verb.kind === 'del') return runToggle({ ...input, as: 'absent' });
  if (call.when === 'hook.onStop.say') return runSoftChild(input);
  return runRun(input);
};

/**
 * .what = cli entrypoint for instinct.of
 * .why = one skill runs, reports, and toggles a role's instincts; exit 2 on a constraint, with
 *        the fix. under the hook, a fault exits 1 (the stop passes, the fault shows) and only a
 *        hold exits 2, so an instinct never wedges a stop
 */
export const instinctOf = async (): Promise<void> => {
  // the eval-mode offset and the `--` are the paved helper's to strip
  const argv = getInvocationArgs(process.argv);
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(USAGE);
    return;
  }

  // a bad flag halts before any read; an absent role alone pays one glob, to name the roles a
  // caller may pass
  const parsed = asInstinctOfCallFromArgv({ argv });
  if ('fault' in parsed) {
    const hint =
      parsed.fault === INSTINCT_OF_FAULT_OF_ROLE_ABSENT
        ? asInstinctOfRoleAbsentHint({
            roles: await getAllRolesOfInstincts({ repoRoot: process.cwd() }),
          })
        : null;
    process.stderr.write(
      asCliParseRefusal({ skill: 'instinct.of', fault: parsed.fault, hint }),
    );
    process.exitCode = 2;
    return;
  }

  try {
    await runCall({ repoRoot: process.cwd(), call: parsed.call });
  } catch (error) {
    // under the hook, fail open loud: name the fault behind its class; exit 1 lets the stop pass
    // and shows the stderr, where exit 0 would drop it
    if (parsed.call.when !== null) {
      process.stderr.write(asHookFaultNote({ scope: 'instinct.of', error }));
      process.exitCode = 1;
      return;
    }
    const fault = asCliFaultOfError({ error });
    if (!fault) throw error;
    process.stderr.write(fault.stderr);
    process.exitCode = fault.exitCode;
  }
};
