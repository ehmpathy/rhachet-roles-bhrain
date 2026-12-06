/**
 * .what = the most questions one probe round may dispatch
 * .why = the session prefix is drawn so every name up to this count holds its own port; a round
 *        past it could collide, so the stones cap a round here
 */
export const PROBE_QUESTIONS_PER_ROUND_MAX = 30;

/**
 * .what = every bhrowser session name a research route may open
 * .why = the aim session, then one session per question per round (v1 = emit, v2 = remit). the
 *        prefix is chosen so all of them hold distinct ports, so the full set must be enumerable
 */
export const getAllProbeSessionNames = (input: {
  prefix: string;
}): string[] => {
  const questions = Array.from(
    { length: PROBE_QUESTIONS_PER_ROUND_MAX },
    (_, index) => index + 1,
  );
  const rounds = ['v1', 'v2'];
  return [
    `${input.prefix}-aim`,
    ...rounds.flatMap((round) =>
      questions.map((question) => `${input.prefix}-${round}-q${question}`),
    ),
  ];
};
