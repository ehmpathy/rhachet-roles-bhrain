import type { ReviewRunMetricsRealized } from '@src/domain.objects/Reviewer/ReviewRunMetricsRealized';

/**
 * .what = the thought tokens one brain answer reports, or null where the host tells none
 *
 * .why = the run's record says how many output tokens went to thought, or that the host does
 *        not tell (#972). `rhachet-brains-openrouter` carves `thought` out of `output` on
 *        `metrics.size.tokens`, and `null`s it where the host reports none. rhachet's own type
 *        declares no slot for it yet, so the field rides at runtime beside the declared ones
 *        and is read here by shape, never by an `as` cast. any other brain yields null
 *
 * .note = a host that thinks but does not tell reads null too. null means "unreported", never
 *         "none" — so a null never proves a lack of look, and the lookless test reads output
 *         tokens, which every host reports (`isReviewAnswerLookless`)
 */
export const asReviewThoughtOfAnswer = (input: {
  answer: object;
}): ReviewRunMetricsRealized['thought'] => {
  // walk the path by shape; any absent level is unreported
  const metrics = 'metrics' in input.answer ? input.answer.metrics : null;
  if (typeof metrics !== 'object' || metrics === null) return null;
  const size = 'size' in metrics ? metrics.size : null;
  if (typeof size !== 'object' || size === null) return null;
  const tokens = 'tokens' in size ? size.tokens : null;
  if (typeof tokens !== 'object' || tokens === null) return null;

  // a count is kept only where it is a finite number
  const thought = 'thought' in tokens ? tokens.thought : null;
  return typeof thought === 'number' && Number.isFinite(thought)
    ? thought
    : null;
};
