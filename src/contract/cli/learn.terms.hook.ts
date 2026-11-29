/**
 * .what = cli entrypoint for the learner learn.terms.hook skill
 * .why = a clone that wants the onStop term-distill nudge turns it on; every other clone pays
 *        one shell test per stop. isolated on its own cli subpath so the toggle loads minimal
 *        modules (rule.require.isolated-cli-subpath-exports)
 *
 * verbs:
 *   get     → report whether this clone's stops run the term hook (never writes)
 *   set on  → write the opt-in state the learner's own Stop hook reads
 *   set off → remove it
 *   del     → an alias of `set off`
 *
 * .note = the learner declares the Stop hook on its role (fulcrum F063), so every write here
 *         also removes any legacy settings entry an older toggle wrote, lest the hook run twice
 */
import { ConstraintError } from 'helpful-errors';

import { asConstraintErrorHeadline } from '@src/contract/cli/asConstraintErrorHeadline';
import { asHelpfulMessageParts } from '@src/contract/cli/asHelpfulMessageParts';
import { asTermsHookAlsoRemovedLeaf } from '@src/contract/cli/asTermsHookAlsoRemovedLeaf';
import { asTermsHookDriftLeaf } from '@src/contract/cli/asTermsHookDriftLeaf';
import { asTermsHookReachLeaves } from '@src/contract/cli/asTermsHookReachLeaves';
import { asHookAuthors } from '@src/domain.operations/claude/settingsHook/asHookAuthors';
import { getOneClaudeSettings } from '@src/domain.operations/claude/settingsHook/getOneClaudeSettings';
import { getOneClaudeSettingsTarget } from '@src/domain.operations/claude/settingsHook/getOneClaudeSettingsTarget';
import { getOneHookDeclaredState } from '@src/domain.operations/claude/settingsHook/getOneHookDeclaredState';
import { setHookDeclaredToggle } from '@src/domain.operations/claude/settingsHook/setHookDeclaredToggle';
import { getOwnInvocationArgs } from '@src/domain.operations/cli/getOwnInvocationArgs';
import { SWEEP_STALENESS_THRESHOLD_MS } from '@src/domain.operations/learn/isSweepStale';
import {
  getOneTermsHookState,
  TERMS_HOOK_STATE_PATH_SHOWN,
} from '@src/domain.operations/learn/termsHook/getOneTermsHookState';
import { setTermsHookState } from '@src/domain.operations/learn/termsHook/setTermsHookState';
import { TERMS_HOOK_DECLARED } from '@src/domain.operations/learn/termsHook/TERMS_HOOK_DECLARED';

/**
 * .what = the name every refusal of the shared settings machinery shows for this command
 */
const SKILL = 'learn.terms.hook';

/**
 * .what = the verbs, each with its one-line sense and the state it sets
 * .why = one list feeds the refusal, the help, and the parse, so they never disagree. the
 *        verbs are the get/set/del of every rhachet toggle; `del` reads as `set off`
 */
const VERBS = [
  {
    verb: 'get',
    sense: 'report whether the term hook is on in this clone',
    mode: null,
  },
  { verb: 'set on', sense: 'turn the onStop term hook on', mode: 'on' },
  { verb: 'set off', sense: 'turn it off', mode: 'off' },
  { verb: 'del', sense: 'turn it off (an alias of set off)', mode: 'off' },
] as const;
type Verb = (typeof VERBS)[number];

/**
 * .what = the shared tree of the verbs
 * .why = the bad-verb refusal and the help render the same list
 */
const asVerbTreeLines = (input: { indent: string }): string[] =>
  VERBS.map((item, index) => {
    const glyph = index === VERBS.length - 1 ? '└─' : '├─';
    return `${input.indent}${glyph} ${item.verb.padEnd(8)} ${item.sense}`;
  });

/**
 * .what = the one-line reason a set of args names no verb
 */
const asVerbRefusalReason = (input: { args: string[] }): string => {
  if (input.args.length === 0) return 'no verb given';
  if (input.args[0] === 'set' && input.args.length === 1)
    return '`set` needs a value: on or off';
  if (input.args[0] === 'set' && input.args.length === 2)
    return `unknown value \`${input.args[1]}\` for set; use on or off`;
  if (input.args.length > 1)
    return `unexpected arg(s): ${input.args.join(' ')}`;
  return `unknown verb \`${input.args[0]}\``;
};

/**
 * .what = parse argv into a verb, a help request, or a refusal
 * .why = a bare call or an unknown token never defaults to a write; it refuses and names the
 *        verbs (case=7)
 */
const asVerbOrHelp = (input: { argv: string[] }): Verb | 'help' => {
  const args = getOwnInvocationArgs(input.argv);
  if (args.some((arg) => arg === '--help' || arg === '-h')) return 'help';
  const verbFound = VERBS.find((item) => item.verb === args.join(' '));
  if (verbFound) return verbFound;
  throw new ConstraintError(asVerbRefusalReason({ args }), { args });
};

/**
 * .what = the reason line of a refusal headline: its first line
 * .why = a helpful-errors headline may carry the metadata bag on the lines after the reason;
 *        the qualified header shows only the reason
 */
const asRefusalReasonLine = (input: { headline: string }): string =>
  input.headline.split('\n')[0] ?? input.headline;

/**
 * .what = emit the two-line header: the vibe, then the scroll and the command
 * .why = every face of the learner opens the same way (`learn.ts` emitHeader)
 */
const emitHeader = (input: { vibe: string; command: string }): void => {
  console.log(`🦉 ${input.vibe}`);
  console.log('');
  console.log(`📜 ${input.command}`);
};

/**
 * .what = what the hook costs a session, in plain words
 * .why = the hold at the stop is why the nudge was withdrawn, so a caller learns it before
 *        and after they turn it on. the window is read from the face's own threshold
 * .note = the face holds a stop whenever no fresh distill is on file, so a session that never
 *         distills is held at every stop; the window only bounds how long a fresh one lasts
 */
const EFFECT_TEXT = `a session's stop is held until it distills its terms; a fresh distill quiets it for ${SWEEP_STALENESS_THRESHOLD_MS / 60000} min`;

/**
 * .what = when a write reaches a session
 * .why = the hook reads the state at each stop, so a write takes hold at once, with no restart
 */
const TAKES_EFFECT_LEAF =
  '   ├─ takes effect = at the next stop of every seat in this clone that holds the learner';

/**
 * .what = the last leaf of a write: the state is this clone's own
 * .why = `.meter/` is gitignored, so a write never lands in a pr; a team that wants the nudge
 *        everywhere has each clone opt in (fulcrum F065)
 */
const SCOPE_LEAF =
  '   └─ scope = this clone only; .meter is gitignored, so each clone opts itself in';

/**
 * .what = the leaves that name the hook, its cost, and whose stops it reaches
 * .why = `get` and `enable` both show them, so the caller learns which seats are held, and
 *        that a plain session on the split layout is not
 */
const asHookLeaves = (input: { layout: 'split' | 'old' }): string[] => [
  `   ├─ hook = ${TERMS_HOOK_DECLARED.event} → ${TERMS_HOOK_DECLARED.fragment}, declared by the learner role`,
  `   ├─ effect = ${EFFECT_TEXT}`,
  ...asTermsHookReachLeaves({ layout: input.layout }),
];

/**
 * .what = the status leaf text of one toggle outcome
 * .why = each outcome reads one way: a write names what changed, a no-op says so
 */
const STATUS_OF_OUTCOME: Record<
  'added' | 'removed' | 'already-enabled' | 'already-disabled',
  string
> = {
  added: 'enabled (added)',
  removed: 'disabled (removed)',
  'already-enabled': 'already enabled',
  'already-disabled': 'already disabled',
};

/**
 * .what = the `state =` text: the path, marked when no file sits there
 * .why = a path with no file reads as a file to open; the mark says it is off
 */
const asStateShownText = (input: {
  pathShown: string;
  isFound: boolean;
}): string => (input.isFound ? input.pathShown : `${input.pathShown} (absent)`);

/**
 * .what = the legacy term hook entries in this repo's claude settings, if any
 * .why = an older toggle wrote the hook into the settings; beside the role's own hook it would
 *        run twice, so `get` names it and every write removes it
 */
const getLegacyEntries = async (input: {
  repoRoot: string;
}): Promise<{
  authors: string[];
  settingsShown: string;
  layout: 'split' | 'old';
}> => {
  const target = getOneClaudeSettingsTarget({
    repoRoot: input.repoRoot,
    skill: SKILL,
  });
  const settings = await getOneClaudeSettings({ ...target, skill: SKILL });
  const state = getOneHookDeclaredState({
    settings,
    declared: TERMS_HOOK_DECLARED,
  });
  return {
    authors: asHookAuthors({ hooks: state.found }),
    settingsShown: target.pathShown,
    layout: target.layout,
  };
};

/**
 * .what = run `get`: report the state, write naught
 */
const runGet = async (input: { repoRoot: string }): Promise<void> => {
  const state = getOneTermsHookState({ repoRoot: input.repoRoot });
  const legacy = await getLegacyEntries({ repoRoot: input.repoRoot });
  emitHeader({ vibe: 'stillness', command: 'learn.terms.hook get' });
  const driftLines =
    legacy.authors.length > 0 ? [asTermsHookDriftLeaf(legacy)] : [];

  // off, with the cost named before the caller turns it on
  if (state.status === 'disabled') {
    console.log('   ├─ status = disabled');
    console.log(
      `   ├─ state = ${asStateShownText({ pathShown: state.pathShown, isFound: false })}`,
    );
    driftLines.forEach((line) => console.log(line));
    console.log(`   ├─ effect when on = ${EFFECT_TEXT}`);
    console.log('   └─ to turn it on: rhx learn.terms.hook set on');
    return;
  }

  // on, with any legacy entry named
  console.log('   ├─ status = enabled');
  console.log(`   ├─ state = ${state.pathShown}`);
  asHookLeaves({ layout: legacy.layout }).forEach((line) => console.log(line));
  driftLines.forEach((line) => console.log(line));
  console.log(TAKES_EFFECT_LEAF);
  console.log('   └─ to turn it off: rhx learn.terms.hook set off');
};

/**
 * .what = run `set on`, `set off`, or `del`, then report what changed
 * .why = the header names the verb as typed, so a `del` reads back as `del`
 */
const runToggle = async (input: {
  repoRoot: string;
  mode: 'on' | 'off';
  verb: string;
}): Promise<void> => {
  // any legacy settings entry removed first, in either mode, so a settings refusal writes no
  //   state; then the state itself
  const legacy = await setHookDeclaredToggle({
    repoRoot: input.repoRoot,
    mode: 'off',
    declared: TERMS_HOOK_DECLARED,
    skill: SKILL,
  });
  const result = await setTermsHookState({
    repoRoot: input.repoRoot,
    mode: input.mode,
  });
  const alsoRemoved = asTermsHookAlsoRemovedLeaf({
    authorsRemoved: legacy.authorsRemoved,
    settingsShown: legacy.target.pathShown,
  });
  const isWrite =
    ['added', 'removed'].includes(result.outcome) || alsoRemoved !== null;
  const vibe = input.mode === 'on' ? 'so it is' : 'as leaves fall';
  emitHeader({ vibe, command: `learn.terms.hook ${input.verb}` });
  console.log(`   ├─ status = ${STATUS_OF_OUTCOME[result.outcome]}`);

  // a no-op names the state and stops
  if (!isWrite) {
    console.log(
      `   └─ state = ${asStateShownText({ pathShown: result.pathShown, isFound: input.mode === 'on' })}`,
    );
    return;
  }

  // a write names the state, the hook, any legacy entry it removed, and its scope
  console.log(
    `   ├─ state = ${asStateShownText({ pathShown: result.pathShown, isFound: input.mode === 'on' })}`,
  );
  if (input.mode === 'on')
    asHookLeaves({ layout: legacy.target.layout }).forEach((line) =>
      console.log(line),
    );
  if (alsoRemoved) console.log(alsoRemoved);
  console.log(TAKES_EFFECT_LEAF);
  console.log(SCOPE_LEAF);
};

/**
 * .what = emit the --help usage to stdout
 * .why = every user-faced op explains itself on demand (rule.require.help-on-demand)
 */
const emitHelp = (): void => {
  emitHeader({ vibe: 'tend the terms', command: 'learn.terms.hook' });
  console.log(
    "   ├─ what = turn the learner's onStop term hook on or off for this clone",
  );
  console.log('   ├─ usage = rhx learn.terms.hook <verb>');
  console.log('   ├─ verbs');
  asVerbTreeLines({ indent: '   │  ' }).forEach((line) => console.log(line));
  console.log(
    '   ├─ default = disabled; the role declares the hook, and it passes every stop until a clone opts in',
  );
  console.log(`   ├─ effect when on = ${EFFECT_TEXT}`);
  console.log('   ├─ examples');
  console.log('   │  ├─ rhx learn.terms.hook get       # is it on here?');
  console.log('   │  └─ rhx learn.terms.hook set on    # turn it on');
  console.log('   ├─ exit = 0 done · 1 malfunction · 2 refused, with its fix');
  console.log(
    `   └─ state = ${TERMS_HOOK_STATE_PATH_SHOWN}, gitignored; each clone opts itself in`,
  );
};

/**
 * .what = emit a refusal to stderr, in the qualified header form
 * .why = a caller must fix it, so it is a ConstraintError, exit 2, with the fix named
 *        (rule.require.qualified-error-headers, rule.forbid.stdout-on-exit-errors)
 */
const emitRefusal = (input: { error: ConstraintError }): void => {
  // the shared parse: strip the class lead, then part the metadata bag off the headline
  const parts = asHelpfulMessageParts({
    message: asConstraintErrorHeadline({ error: input.error }),
  });
  const settings =
    typeof parts.metadata?.settings === 'string'
      ? parts.metadata.settings
      : null;
  const reason = asRefusalReasonLine({ headline: parts.headline });
  console.error(`✋ ConstraintError: ${reason}`);

  // a settings refusal names the file, where it broke (the parser's account, or the first
  //   place the shape breaks), and its fix
  if (settings) {
    const parse =
      typeof parts.metadata?.parse === 'string' ? parts.metadata.parse : null;
    const found =
      typeof parts.metadata?.found === 'string' ? parts.metadata.found : null;
    console.error(`   ├─ settings = ${settings}`);
    if (parse) console.error(`   ├─ parse = ${parse}`);
    if (found) console.error(`   ├─ found = ${found}`);
    console.error(`   └─ fix: ${parts.hint ?? 'repair the file, then rerun'}`);
    return;
  }

  // a verb refusal lists the verbs
  if (Array.isArray(parts.metadata?.args)) {
    console.error('   ├─ verbs');
    asVerbTreeLines({ indent: '   │  ' }).forEach((line) =>
      console.error(line),
    );
    console.error('   └─ help: rhx learn.terms.hook --help');
    return;
  }

  // any other refusal names its own fix, never the verb screen
  console.error(
    `   └─ fix: ${parts.hint ?? 'clear the cause above, then rerun the command'}`,
  );
};

/**
 * .what = cli entrypoint for the learn.terms.hook skill
 *
 * exits 0 on success, a no-op, or --help · 2 on a refusal the caller must fix
 */
export const learnTermsHook = async (): Promise<void> => {
  const repoRoot = process.cwd();
  try {
    const verb = asVerbOrHelp({ argv: process.argv });
    if (verb === 'help') return emitHelp();
    if (verb.mode === null) return await runGet({ repoRoot });
    return await runToggle({ repoRoot, mode: verb.mode, verb: verb.verb });
  } catch (error) {
    if (!(error instanceof ConstraintError)) throw error;
    emitRefusal({ error });
    process.exitCode = 2; // not process.exit, so a piped stderr drains whole
  }
};
