import { asConstraintRefusalText } from '@src/utils/asConstraintRefusalText';

/**
 * .what = the text init.research prints for a caller-fixable refusal: a `✋ ConstraintError:`
 *         header, then a `fix:` line and each command to run, one per line
 * .why = every init.research refusal reads as one set, whether the cli or a domain operation
 *        raised it (rule.require.errors-name-the-fix). a domain refusal declares its fix as
 *        `fix` (prose) and `run` (commands) in its metadata; any other refusal falls back to the
 *        shared renderer
 */
export const asResearchRefusalText = (input: { error: Error }): string => {
  // read the message and metadata as thrown, before helpful-errors serialized them together
  const original: unknown = Reflect.get(input.error, 'original');
  const message: unknown =
    original && typeof original === 'object'
      ? Reflect.get(original, 'message')
      : undefined;
  const metadata: unknown =
    original && typeof original === 'object'
      ? Reflect.get(original, 'metadata')
      : undefined;
  const fix: unknown =
    metadata && typeof metadata === 'object'
      ? Reflect.get(metadata, 'fix')
      : undefined;
  const run: unknown =
    metadata && typeof metadata === 'object'
      ? Reflect.get(metadata, 'run')
      : undefined;

  // a refusal that declares no fix renders through the shared renderer
  if (typeof message !== 'string' || typeof fix !== 'string')
    return asConstraintRefusalText({ message: input.error.message });

  // helpful-errors prefixes the class name it was thrown as; the header names one class only
  const messageBare = message.replace(/^[A-Za-z]+Error: /, '');

  // the header, then the fix, then each command on its own line
  const commands = Array.isArray(run)
    ? run.filter((command): command is string => typeof command === 'string')
    : [];
  return [
    `✋ ConstraintError: ${messageBare}`,
    '',
    `fix: ${fix}`,
    ...commands.map((command) => `  ${command}`),
  ].join('\n');
};
