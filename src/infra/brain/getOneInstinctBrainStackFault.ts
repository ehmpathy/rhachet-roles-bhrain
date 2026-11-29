import { getOneBrainsAnthropicModuleOrNull } from './getOneBrainsAnthropicModuleOrNull';

/**
 * .what = the mark of a current brains stack: the versionless haiku tier, at haiku 5.5's context
 * .why = the patch this repo applies to `rhachet-brains-anthropic@0.4.3` binds the haiku tier to
 *        5.5, honors `tools: []`, and marks the system prompt for the cache; an unpatched install
 *        binds the tier to 4.5 (200K context), runs tools, and caches naught, so its asks cost more
 *        than the measured figures. the 1M context is the one runtime mark the two stacks differ on,
 *        the same mark `anthropicHaikuIsTheCachedInstinctBrain.test.ts` clamps
 */
const ATOM_OF_HAIKU_TIER = 'claude/haiku';
const CONTEXT_OF_HAIKU_5_5 = 1_000_000;

/**
 * .what = why the instinct brain cannot be asked here, or null when it can
 * .why = `instinct.of set --as enabled` reads it, so a consumer learns at enable time, with the
 *        fix; each ask reads it too (`stepInstinct`), so a stack that regressed after enable
 *        faults loud in the trail before it bills, never asks on unmeasured figures
 * .note = the context holds the external package's value, never this repo's getter; a test
 *         passes a fake module to drive the absent and old-stack branches
 */
export const getOneInstinctBrainStackFault = (
  input: { slug: string },
  context: {
    brains: Pick<
      NonNullable<ReturnType<typeof getOneBrainsAnthropicModuleOrNull>>,
      'getBrainReplsByAnthropic' | 'getBrainAtomsByAnthropic'
    > | null;
  } = { brains: getOneBrainsAnthropicModuleOrNull() },
): { fault: string; hint: string } | null => {
  const brains = context.brains;
  if (!brains)
    return {
      fault: 'the brain package rhachet-brains-anthropic is not installed',
      hint: 'npm install --save-dev rhachet-brains-anthropic',
    };
  const isReplRegistered = brains
    .getBrainReplsByAnthropic()
    .some((repl) => repl.slug === input.slug);
  if (!isReplRegistered)
    return {
      fault: `the brain ${input.slug} is not registered by rhachet-brains-anthropic`,
      hint: 'upgrade rhachet-brains-anthropic to a release that registers it',
    };
  const haiku = brains
    .getBrainAtomsByAnthropic()
    .find((atom) => atom.slug === ATOM_OF_HAIKU_TIER);
  const isStackCurrent =
    (haiku?.spec.gain.size.context.tokens ?? 0) >= CONTEXT_OF_HAIKU_5_5;
  if (!isStackCurrent)
    return {
      fault: `the installed rhachet-brains-anthropic binds ${ATOM_OF_HAIKU_TIER} to an older haiku than the 5.5 this brain is measured on`,
      hint: 'upgrade rhachet-brains-anthropic to a release with haiku 5.5; until it ships, the instinct cannot be enabled here',
    };
  return null;
};
