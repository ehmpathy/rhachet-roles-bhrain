import { getOwnInvocationArgs } from '@src/domain.operations/cli/getOwnInvocationArgs';
import { asLearnerRefusal } from '@src/domain.operations/learn/asLearnerRefusal';

/**
 * .what = argv parsed into a verb and its flags, for a learner skill whose flags each take a value
 * .why = reflect and walk read argv the same way; a flag the skill does not read is refused, so
 *        a typo never passes silent, and one parser keeps the two from drift
 */
export const asLearnerArgsParsed = (input: {
  argv: string[];
  skill: string;
  flagsKnown: readonly string[];
}): { verb: string | null; flags: Record<string, string>; isHelp: boolean } => {
  // help wins over all else
  const args = getOwnInvocationArgs(input.argv);
  if (args.includes('--help') || args.includes('-h'))
    return { verb: null, flags: {}, isHelp: true };

  // .note = deliberate mutation: a flag consumes the token after it, so the walk steps by two
  const flags: Record<string, string> = {};
  const positional: string[] = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]!;
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    if (!input.flagsKnown.includes(arg))
      throw asLearnerRefusal({
        skill: input.skill,
        reason: `unknown flag '${arg}'`,
        leaves: [],
        fix: `rhx ${input.skill} --help`,
      });
    const value = args[index + 1];
    if (value === undefined || input.flagsKnown.includes(value))
      throw asLearnerRefusal({
        skill: input.skill,
        reason: `${arg} needs a value`,
        leaves: [],
        fix: `pass it as ${arg} '<value>'; see rhx ${input.skill} --help`,
      });
    // a flag given twice is refused, so the run never silently keeps the last value
    if (flags[arg.slice(2)] !== undefined)
      throw asLearnerRefusal({
        skill: input.skill,
        reason: `${arg} is given more than once`,
        leaves: [],
        fix: `pass ${arg} once`,
      });
    flags[arg.slice(2)] = value;
    index += 1;
  }

  // one verb at most
  if (positional.length > 1)
    throw asLearnerRefusal({
      skill: input.skill,
      reason: `unexpected argument '${positional[1]}'`,
      leaves: [],
      fix: `rhx ${input.skill} --help`,
    });
  return { verb: positional[0] ?? null, flags, isHelp: false };
};
