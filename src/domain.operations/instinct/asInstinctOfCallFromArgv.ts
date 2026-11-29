/**
 * .what = one `rhx instinct.of` call: the role, its narrow, and the verb
 */
export type InstinctOfCall = {
  role: string;
  to: string | null;
  transcript: string | null;
  when: 'hook.onBoot' | 'hook.onStop' | null;
  verb:
    | { kind: 'get' }
    | { kind: 'set'; as: 'enabled' | 'disabled' }
    | { kind: 'del' }
    | { kind: 'run' };
};

/**
 * .what = the fault an absent `--role` halts on
 * .why = the cli matches it to add the roles a caller may pass, a read the pure parse cannot make
 */
export const INSTINCT_OF_FAULT_OF_ROLE_ABSENT = '--role <role> is required';

/**
 * .what = the flags `rhx instinct.of` reads, plus the outer dispatcher's own
 * .why = `rhachet run --skill <x> --repo <y> --role <z>` forwards its argv whole; `--role` is
 *        both the dispatcher's and this skill's, and names the same role in each
 */
const FLAGS_VALUED = new Set(['role', 'to', 'transcript', 'when', 'as']);
const FLAGS_DISPATCH = new Set(['skill', 'repo']);

/**
 * .what = the first value of a flag, or null
 */
const asFlagValue = (input: {
  argv: string[];
  name: string;
}): string | null => {
  const index = input.argv.indexOf(`--${input.name}`);
  return index === -1 ? null : (input.argv[index + 1] ?? '');
};

/**
 * .what = the words of the argv: every arg that is no flag and no flag's value
 */
const asWords = (input: { argv: string[] }): string[] =>
  input.argv.filter(
    (arg, index) =>
      !arg.startsWith('--') &&
      !(index > 0 && input.argv[index - 1]!.startsWith('--')),
  );

/**
 * .what = the verb named by the one word, or the fault that names the bad word
 */
const asVerb = (input: {
  word: string | null;
  as: string | null;
}): InstinctOfCall['verb'] | { fault: string } => {
  if (input.word === null) return { kind: 'run' };
  if (input.word === 'get') return { kind: 'get' };
  if (input.word === 'del') return { kind: 'del' };
  if (input.word !== 'set')
    return { fault: `unknown verb "${input.word}"; use get, set, or del` };
  // a bad value is echoed back, so the human sees what was read
  if (input.as === null)
    return { fault: 'set needs --as enabled or --as disabled' };
  if (input.as !== 'enabled' && input.as !== 'disabled')
    return {
      fault: `set needs --as enabled or --as disabled, not --as ${input.as}`,
    };
  return { kind: 'set', as: input.as };
};

/**
 * .what = parse the argv into one call, or the fault that halts it
 * .why = an unknown flag, a bad value, or a stray word halts before any read, with the fix
 */
export const asInstinctOfCallFromArgv = (input: {
  argv: string[];
}): { call: InstinctOfCall } | { fault: string } => {
  const argv = input.argv.filter((arg) => arg !== '--');

  // reject an unknown flag
  const unknown = argv
    .filter((arg) => arg.startsWith('--'))
    .filter((arg) => {
      const name = arg.slice(2);
      return !FLAGS_VALUED.has(name) && !FLAGS_DISPATCH.has(name);
    });
  if (unknown.length > 0)
    return { fault: `unrecognized flag(s): ${unknown.join(', ')}` };

  // each valued flag owes a value
  const blank = [...FLAGS_VALUED, ...FLAGS_DISPATCH].find((name) => {
    const value = asFlagValue({ argv, name });
    return value !== null && (value === '' || value.startsWith('--'));
  });
  if (blank) return { fault: `--${blank} needs a value` };

  // the role is required
  const role = asFlagValue({ argv, name: 'role' });
  if (!role) return { fault: INSTINCT_OF_FAULT_OF_ROLE_ABSENT };

  // the role lands in a shell command the toggle writes, so it is a kebab name, never free text
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(role))
    return { fault: `--role takes a kebab-case role name, got "${role}"` };

  // the when, a closed set
  const when = asFlagValue({ argv, name: 'when' });
  if (when !== null && when !== 'hook.onBoot' && when !== 'hook.onStop')
    return { fault: `--when takes hook.onBoot or hook.onStop, got "${when}"` };

  // the verb: at most one word
  const words = asWords({ argv });
  if (words.length > 1) return { fault: `unexpected word "${words[1]}"` };
  const as = asFlagValue({ argv, name: 'as' });
  const verb = asVerb({ word: words[0] ?? null, as });
  if ('fault' in verb) return verb;
  if (verb.kind !== 'set' && as !== null)
    return { fault: '--as goes with set only' };
  if (verb.kind !== 'run' && when !== null)
    return { fault: `--when goes with a run, never with ${verb.kind}` };

  const to = asFlagValue({ argv, name: 'to' });
  const transcript = asFlagValue({ argv, name: 'transcript' });
  return { call: { role, to, transcript, when, verb } };
};
