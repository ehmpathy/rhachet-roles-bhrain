import { createHash } from 'node:crypto';

/**
 * .what = the file-safe key of one brain env: `default` for none, else a short hash of its path
 * .why = a breaker guards one login; two sessions under one brain dir share its fate
 */
export const asInstinctDaemonBreakerKey = (input: {
  brainEnv: string | null;
}): string =>
  input.brainEnv === null
    ? 'default'
    : createHash('sha256').update(input.brainEnv).digest('hex').slice(0, 16);
