import { asLearnerOwedStepLines } from './asLearnerOwedStepLines';

/**
 * .what = print the step a learner skill owes next, as the last branch of its tree
 * .why = reflect and walk share the render (asLearnerOwedStepLines) and this one stdout sink,
 *        so a third learner cli reaches for it rather than copies the sink again
 */
export const emitLearnerOwedStepLines = (input: {
  step: string;
  question: string;
  prior: string[];
  cmd: string;
}): void => {
  asLearnerOwedStepLines(input).forEach((line) => console.log(line));
};
