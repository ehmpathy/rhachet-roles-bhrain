import { ConstraintError } from 'helpful-errors';

import { asDidYouKnowLines } from '@src/domain.operations/asDidYouKnowLines';
import { getInvocationArgs } from '@src/domain.operations/cli/getInvocationArgs';
import { asInstinctNudgeEffective } from '@src/domain.operations/instinct/asInstinctNudgeEffective';
import {
  asInstinctOfCallFromArgv,
  INSTINCT_OF_FAULT_OF_ROLE_ABSENT,
  type InstinctOfCall,
} from '@src/domain.operations/instinct/asInstinctOfCallFromArgv';
import { asInstinctOfCallShown } from '@src/domain.operations/instinct/asInstinctOfCallShown';
import { asInstinctOfRoleAbsentHint } from '@src/domain.operations/instinct/asInstinctOfRoleAbsentHint';
import { asInstinctVoiceShown } from '@src/domain.operations/instinct/asInstinctVoiceShown';
import { asInstinctDaemonSessionKey } from '@src/domain.operations/instinct/daemon/asInstinctDaemonSessionKey';
import { getAllInstinctDaemonBreakersOpen } from '@src/domain.operations/instinct/daemon/getAllInstinctDaemonBreakersOpen';
import { getOneBhrainVersion } from '@src/domain.operations/instinct/daemon/getOneBhrainVersion';
import { isInstinctDaemonDoorbellDelivery } from '@src/domain.operations/instinct/daemon/isInstinctDaemonDoorbellDelivery';
import { setAllInstinctDaemonBreakersClosed } from '@src/domain.operations/instinct/daemon/setAllInstinctDaemonBreakersClosed';
import { setInstinctDaemonDoorbellPressed } from '@src/domain.operations/instinct/daemon/setInstinctDaemonDoorbellPressed';
import { getAllRolesOfInstincts } from '@src/domain.operations/instinct/getAllRolesOfInstincts';
import { getOneInstinctOfStatus } from '@src/domain.operations/instinct/getOneInstinctOfStatus';
import { asInstinctLastAskOfSlug } from '@src/domain.operations/instinct/meter/asInstinctLastAskOfSlug';
import { asInstinctLastAskShown } from '@src/domain.operations/instinct/meter/asInstinctLastAskShown';
import { getAllInstinctAskMeters } from '@src/domain.operations/instinct/meter/getAllInstinctAskMeters';
import { setInstinctOfToggle } from '@src/domain.operations/instinct/setInstinctOfToggle';
import { INSTINCT_BRAIN_DEFAULT } from '@src/domain.operations/instinct/stepInstinct';
import { stepInstinctsOfRole } from '@src/domain.operations/instinct/stepInstinctsOfRole';
import { isReviewSubprocess } from '@src/domain.operations/isReviewSubprocess';
import { getRouteBind } from '@src/domain.operations/route/bind/getRouteBind';
import { getRouteDriverCloneAddr } from '@src/domain.operations/route/reminder/getRouteDriverCloneAddr';
import { getOneInstinctBrainStackFault } from '@src/infra/brain/getOneInstinctBrainStackFault';

import { readFileSync } from 'node:fs';
import { asCliFaultOfError } from './asCliFaultOfError';
import { asCliParseRefusal } from './asCliParseRefusal';
import { asHookFaultNote } from './asHookFaultNote';
import { asInstinctOfRunTree } from './asInstinctOfRunTree';
import { asOnStopPayload } from './asOnStopPayload';
import { INSTINCT_DAEMON_CLI_ENTRY } from './INSTINCT_DAEMON_CLI_ENTRY';

/**
 * .what = the usage tree for `--help`
 * .why = a human learns the command from `--help` alone
 */
const USAGE = [
  '🦉 the instincts a role declares, judged in the background by the instinct daemon',
  '',
  '🫧 instinct.of',
  '   ├─ .what = run, report, or toggle the instincts one role declares in briefs/instincts/instincts.yml',
  '   ├─ usage',
  '   │  ├─ rhx instinct.of --role <role> get                    report each instinct: enabled or disabled',
  '   │  ├─ rhx instinct.of --role <role> set --as enabled       enable each instinct; the daemon judges each turn',
  '   │  ├─ rhx instinct.of --role <role> set --as disabled      no instinct of the role is asked',
  '   │  ├─ rhx instinct.of --role <role> del                    remove the role from the state',
  '   │  └─ rhx instinct.of --role <role> --transcript <path>    run each enabled instinct once, by hand',
  '   ├─ options',
  '   │  ├─ --role <role>         the role whose instincts.yml to read (required)',
  '   │  ├─ --as <status>         with set: enabled or disabled (required by set)',
  '   │  ├─ --to <slug>           narrow get, set, or a run to one instinct',
  '   │  ├─ --transcript <path>   with the hand run: a .jsonl session transcript',
  "   │  ├─ --when <hook>         hook.onBoot or hook.onStop: press the daemon's doorbell, fail open",
  '   │  └─ --help, -h            show this usage',
  '   └─ notes',
  '      ├─ only --when reads stdin: a hook cannot add a flag, so its payload rides stdin by the hook protocol',
  '      ├─ disabled is the default: no repo pays for an ask until it enables one',
  '      ├─ a turn is judged once it closes, or after ~3 min open; a verdict reaches the seat by say, else at its next stop',
  '      ├─ see what the daemon does: rhx instinct._.daemon get',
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
  sessionId: string | null;
  isStopHeldBefore: boolean;
} => {
  const none = {
    transcriptPath: null,
    sessionId: null,
    isStopHeldBefore: false,
  };
  if (process.stdin.isTTY) return none;
  const raw = readFileSync(0, 'utf-8').trim();
  if (!raw) return none;
  const payload = asOnStopPayload({ raw, skill: 'instinct.of' });
  return {
    transcriptPath:
      typeof payload.transcript_path === 'string'
        ? payload.transcript_path
        : null,
    sessionId:
      typeof payload.session_id === 'string' ? payload.session_id : null,
    isStopHeldBefore: payload.stop_hook_active === true,
  };
};

/**
 * .what = the hook: press the daemon's doorbell, and at a stop deliver what its outbox owes
 * .why = the hook never judges and never waits on a brain: the daemon judges past each cursor and
 *        wakes the seat by `rhx clone say`. a stop holds (exit 2) only to hand over verdicts a say
 *        could not land, or a hard verdict, which a stop always delivers
 *
 * .note = a doorbell fault fails open loud: the stop passes (exit 1) and the fault shows
 * .note = a review's child is silent here, as at `stepRouteDrive`: its final message IS the review,
 *         so a hold would empty it, and a say would speak into a session no human watches
 */
const runDoorbell = async (input: {
  repoRoot: string;
  call: InstinctOfCall;
}): Promise<void> => {
  // a review's child: no press, no hold, no say
  if (isReviewSubprocess({ env: process.env })) return;

  const payload = getStopPayloadFromStdin();
  const transcriptPath = payload.transcriptPath;
  if (!transcriptPath) return;
  const isStop = isInstinctDaemonDoorbellDelivery({
    when: input.call.when === 'hook.onBoot' ? 'hook.onBoot' : 'hook.onStop',
    isStopHeldBefore: payload.isStopHeldBefore,
  });

  try {
    const result = await setInstinctDaemonDoorbellPressed({
      home: null,
      now: new Date().toJSON(),
      isStop,
      entry: INSTINCT_DAEMON_CLI_ENTRY,
      press: {
        sessionKey: asInstinctDaemonSessionKey({
          sessionId: payload.sessionId,
          transcriptPath,
        }),
        transcriptPath,
        repoRoot: input.repoRoot,
        roles: [input.call.role],
        brainEnv: process.env.CLAUDE_CONFIG_DIR ?? null,
        cloneAddr: getRouteDriverCloneAddr()?.cloneAddr ?? null,
        route: (await getRouteBind())?.route ?? null,
        version: getOneBhrainVersion({ from: __dirname }),
      },
    });
    if (result.delivered.length === 0) return;
    process.stderr.write(`${result.delivered.join('\n\n')}\n`);
    process.exitCode = 2;
  } catch (error) {
    // one render for every hook fault, so the hint the error carries reaches the human
    process.stderr.write(
      asHookFaultNote({ scope: 'instinct daemon doorbell', error }),
    );
    process.exitCode = 1;
  }
};

/**
 * .what = the voice every instinct of the list shares, or null when two differ or the list is short
 * .why = the voice is the replay gate's word, and it reads the same under each instinct until one
 *        earns its replay; printed once, the one that differs is the one a human sees
 */
const asVoiceShared = (input: {
  instincts: Parameters<typeof asInstinctVoiceShown>[0]['instinct'][];
}): string | null => {
  if (input.instincts.length < 2) return null;
  const voices = new Set(
    input.instincts.map((instinct) => asInstinctVoiceShown({ instinct })),
  );
  return voices.size === 1 ? [...voices][0]! : null;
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
  // one voice for every instinct reads once, above the list, not under each
  const voiceShared = asVoiceShared({ instincts: status.instincts });
  process.stdout.write(
    [
      '🦉 so it is',
      '',
      `🫧 ${asInstinctOfCallShown({ role: input.call.role, to: input.call.to, verb: 'get' })}`,
      `   ├─ hook: declared by the role; it presses the daemon at each stop`,
      `   ├─ state: ${status.stateShown}`,
      ...(voiceShared
        ? [`   ├─ voice: ${voiceShared}, for each instinct`]
        : []),
      '   └─ instincts',
      ...status.instincts.flatMap((instinct, index) => {
        const effective = asInstinctNudgeEffective({ instinct });
        const branch = index === last ? '└─' : '├─';
        const trunk = index === last ? '   ' : '│  ';
        return [
          `      ${branch} ${instinct.slug}: ${instinct.toggle}`,
          `      ${trunk}├─ nudge: ${instinct.nudge}${
            effective.reason
              ? `, runs ${effective.nudge} (${effective.reason})`
              : ''
          }`,
          ...(voiceShared
            ? []
            : [
                `      ${trunk}├─ voice: ${asInstinctVoiceShown({ instinct })}`,
              ]),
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

  // a re-enable is a human's word that the login works again, so it closes each open breaker
  // (vision dimensions: only `set --as alive` or a toggle re-enable closes one); a clone's
  // re-enable closes none, since only a human may reset a breaker
  const isCloneEnable =
    input.as === 'enabled' && getRouteDriverCloneAddr() !== null;
  const breakers =
    input.as === 'enabled' && !isCloneEnable
      ? await setAllInstinctDaemonBreakersClosed({ home: null })
      : { closed: [] };

  // a clone's enable says so, when a breaker stands open, so no one reads it as a reset
  const breakersLeftOpen = isCloneEnable
    ? await getAllInstinctDaemonBreakersOpen({ home: null })
    : [];

  // an enable names what each instinct will say aloud, since each asks the brain once per turn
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
  const voiceValues = voiceBySlug ? [...voiceBySlug.values()] : [];
  const voiceShared =
    voiceValues.length > 1 && new Set(voiceValues).size === 1
      ? voiceValues[0]!
      : null;
  process.stdout.write(
    [
      '🦉 so it is',
      '',
      `🫧 ${asInstinctOfCallShown({ role: input.call.role, to: input.call.to, verb: verbShown })}`,
      '   ├─ takes effect: at the next turn the daemon judges, for every seat that holds the role',
      `   ├─ state: ${result.stateShown}`,
      ...(breakers.closed.length > 0
        ? [
            `   ├─ breakers closed (${breakers.closed.length}): ${breakers.closed.join(', ')}`,
          ]
        : []),
      ...(breakersLeftOpen.length > 0
        ? [
            `   ├─ breakers left open: ${breakersLeftOpen.length}; a human closes them at their own terminal: rhx instinct._.daemon set --as alive`,
          ]
        : []),
      ...(voiceShared
        ? [`   ├─ voice: ${voiceShared}, for each instinct`]
        : []),
      result.slugs.length === 0
        ? '   └─ instincts removed: none; the role held no state'
        : `   └─ instincts ${input.as === 'absent' ? 'removed' : input.as}`,
      ...result.slugs.flatMap((slug, index) => {
        const branch = index === last ? '└─' : '├─';
        const trunk = index === last ? '   ' : '│  ';
        const voice = voiceShared ? null : (voiceBySlug?.get(slug) ?? null);
        return [
          `      ${branch} ${slug}`,
          ...(voice ? [`      ${trunk}└─ voice: ${voice}`] : []),
        ];
      }),
      ...(voiceBySlug
        ? asDidYouKnowLines({
            rows: [
              'each enabled instinct asks the brain once per turn, in the background',
              'see the spend with: rhx instinct._.cost',
              'see the daemon with: rhx instinct._.daemon get',
            ],
          })
        : []),
      '',
    ].join('\n'),
  );
};

/**
 * .what = the hand run (--transcript): judge the last turn now, and print what it found
 * .why = a human who runs an instinct by hand wants its verdict at once, so this path stays
 *        synchronous; the hooks press the daemon's doorbell instead (`runDoorbell`)
 */
const runRun = async (input: {
  repoRoot: string;
  call: InstinctOfCall;
}): Promise<void> => {
  const transcriptPath = input.call.transcript;
  if (!transcriptPath)
    throw new ConstraintError('instinct.of: no transcript to read', {
      hint: 'pass --transcript <path>: a .jsonl session transcript',
    });

  const result = await stepInstinctsOfRole({
    repoRoot: input.repoRoot,
    role: input.call.role,
    to: input.call.to,
    transcriptPath,
    route: (await getRouteBind())?.route ?? null,
  });

  // report it all
  process.stdout.write(
    asInstinctOfRunTree({
      shown: asInstinctOfCallShown({
        role: input.call.role,
        to: input.call.to,
        verb: null,
      }),
      role: input.call.role,
      result,
    }),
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
  if (call.when === 'hook.onStop' || call.when === 'hook.onBoot')
    return runDoorbell(input);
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
    const fault = asCliFaultOfError({ error, skill: 'instinct.of' });
    if (!fault) throw error;
    process.stderr.write(fault.stderr);
    process.exitCode = fault.exitCode;
  }
};
