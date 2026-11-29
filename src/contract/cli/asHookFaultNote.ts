import { asHelpfulMessageParts } from './asHelpfulMessageParts';

const LENGTH_OF_HINT_MAX = 80;

/**
 * .what = the stderr note of a hook that failed open: one 💥 header, the fault's headline, its hint
 * .why = a hook fault exits 1, so its stderr is shown; the note names the class once and the fix
 *        as a leaf, never a nested header nor a raw json bag (rule.require.qualified-error-headers,
 *        rule.require.stdout-is-treestruct)
 */
export const asHookFaultNote = (input: {
  scope: string;
  error: unknown;
}): string => {
  const message =
    typeof input.error === 'object' &&
    input.error !== null &&
    'message' in input.error
      ? String(input.error.message)
      : String(input.error);
  const parts = asHelpfulMessageParts({ message });
  // drop the class lead, then the scope lead the headline may repeat, so the line names each once
  const headlineBare = parts.headline.replace(
    /^(✋ ConstraintError|💥 MalfunctionError): /,
    '',
  );
  const leadOfScope = `${input.scope}: `;
  const headlineOfScope = headlineBare.startsWith(leadOfScope)
    ? headlineBare.slice(leadOfScope.length)
    : headlineBare;
  // a camelCase function name lead (`withSimpleMutex: `) is a dependency's internal, not for a human
  const headline = headlineOfScope.replace(/^[a-z][A-Za-z]*: /, '');

  // a dependency may fold its fix into the message as a second sentence: the first names the
  // cause, the rest is what a human does about it. a hint the error's bag carries wins
  const [, causeOfSentence, hintOfSentence] =
    headline.match(/^([^\n]+?)\. ([^\n]+)$/) ?? [];
  const cause = parts.hint || !causeOfSentence ? headline : causeOfSentence;
  const hintFull = parts.hint ?? hintOfSentence ?? null;
  // a dependency's hint may run on past one line with its own reassurance; the first clause is the fix
  const hint =
    hintFull && hintFull.length > LENGTH_OF_HINT_MAX
      ? hintFull.split(/[;.] /)[0]!.replace(/\.$/, '')
      : hintFull;
  return [
    `💥 MalfunctionError: ${input.scope} failed open, the stop passes`,
    `   └─ cause: ${cause}`,
    // a column-0 `hint:` after a blank line, as every ConstraintError frame lays it
    ...(hint ? ['', `hint: ${hint}`] : []),
    '',
  ].join('\n');
};
