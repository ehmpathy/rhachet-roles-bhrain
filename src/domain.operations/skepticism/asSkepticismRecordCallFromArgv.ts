/**
 * .what = one `rhx skepticism.record` call: `set` one record, or `get` each with its verdict
 */
export type SkepticismRecordCall =
  | {
      verb: 'set';
      slug: string;
      claim: string;
      read: string;
      source: { path: string } | { command: string; exit: number };
    }
  | { verb: 'get'; slug: string | null };

/**
 * .what = the flags the skill reads, plus the outer dispatcher's own
 * .why = `rhachet run --skill <x> --repo <y> --role <z>` forwards its argv whole, so its flags
 *        pass through, and are read by none here
 */
const FLAGS_VALUED = new Set([
  'slug',
  'claim',
  'read',
  'source-path',
  'source-command',
  'source-exit',
]);
const FLAGS_DISPATCH = new Set(['skill', 'repo', 'role']);
const FLAGS_OF_SET_ONLY = [
  'claim',
  'read',
  'source-path',
  'source-command',
  'source-exit',
];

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
 * .what = the source of a `set`: a file, or a command and its exit code, never both
 */
const asSource = (input: {
  argv: string[];
}):
  | { source: { path: string } | { command: string; exit: number } }
  | { fault: string } => {
  const sourcePath = asFlagValue({ argv: input.argv, name: 'source-path' });
  const command = asFlagValue({ argv: input.argv, name: 'source-command' });
  const exitRaw = asFlagValue({ argv: input.argv, name: 'source-exit' });
  if (sourcePath && (command || exitRaw))
    return {
      fault:
        'name one source: --source-path, or --source-command with --source-exit',
    };
  if (sourcePath) return { source: { path: sourcePath } };
  if (!command || exitRaw === null)
    return {
      fault:
        'set needs a source: --source-path <file>, or --source-command <cmd> --source-exit <code>',
    };
  const exit = Number(exitRaw);
  if (!Number.isInteger(exit))
    return { fault: `--source-exit "${exitRaw}" is not an integer` };
  return { source: { command, exit } };
};

/**
 * .what = parse the argv into one call, or the fault that halts it
 * .why = an unknown flag, a bad value, or a stray word halts before any write, with the fix
 */
export const asSkepticismRecordCallFromArgv = (input: {
  argv: string[];
}): { call: SkepticismRecordCall } | { fault: string } => {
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

  // one verb
  const words = asWords({ argv });
  if (words.length > 1)
    return { fault: `one verb at most; found ${words.join(', ')}` };
  const word = words[0] ?? 'get';
  const slug = asFlagValue({ argv, name: 'slug' });

  // get reads --slug alone; a set-only flag on get (or on the bare default) is a set that forgot its verb
  const setOnly = FLAGS_OF_SET_ONLY.filter(
    (name) => asFlagValue({ argv, name }) !== null,
  );
  if (word === 'get' && setOnly.length > 0)
    return {
      fault: `get reads only --slug, but ${setOnly.map((name) => `--${name}`).join(', ')} ${setOnly.length === 1 ? 'is a flag' : 'are flags'} of set; add the word set to write a record`,
    };
  if (word === 'get') return { call: { verb: 'get', slug } };
  if (word !== 'set')
    return { fault: `unknown verb "${word}"; use set or get` };

  // set: the slug, the claim, the read, and one source
  const claim = asFlagValue({ argv, name: 'claim' });
  const read = asFlagValue({ argv, name: 'read' });
  if (!slug || !claim || !read)
    return {
      fault:
        'set needs --slug, --claim, --read, and a source: --source-path <file>, or --source-command <cmd> --source-exit <code>',
    };
  const source = asSource({ argv });
  if ('fault' in source) return source;
  return { call: { verb: 'set', slug, claim, read, source: source.source } };
};
