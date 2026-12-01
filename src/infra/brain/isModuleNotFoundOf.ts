/**
 * .what = whether a load fault reports that one named module itself is not installed
 * .why = a lazy load reads only its own module's absence as "not installed"; a not-found of a
 *        module that one imports, or any other fault, is a defect and must surface
 */
export const isModuleNotFoundOf = (input: {
  error: unknown;
  name: string;
}): boolean =>
  input.error instanceof Error &&
  'code' in input.error &&
  input.error.code === 'MODULE_NOT_FOUND' &&
  input.error.message.includes(`'${input.name}'`);
