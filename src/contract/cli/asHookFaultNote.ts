import { asHelpfulMessageParts } from './asHelpfulMessageParts';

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
  const headline = headlineBare.startsWith(leadOfScope)
    ? headlineBare.slice(leadOfScope.length)
    : headlineBare;
  return [
    `💥 MalfunctionError: ${input.scope} failed open, the stop passes: ${headline}`,
    // the fix is a leaf under a `hint` label, never a `hint:` key (forbidConnectiveColonRows)
    ...(parts.hint ? [`   └─ hint`, `      └─ ${parts.hint}`] : []),
    '',
  ].join('\n');
};
