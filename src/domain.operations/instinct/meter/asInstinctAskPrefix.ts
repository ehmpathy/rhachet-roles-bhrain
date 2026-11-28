import { createHash } from 'node:crypto';
import type { InstinctAskArgsRecord } from './InstinctAskRecord';

/**
 * .what = the cached system prefix of one ask: the hash of its briefs in order, its size, and
 *         each brief's share
 * .why = two asks with one hash sent one prefix, so a cache read of zero between them within the
 *        cache reach is a miss, not a cold start; the per-brief chars are the locus of the input
 *        lever, where a cut would land
 */
export const asInstinctAskPrefix = (input: {
  briefs: Array<{ path: string; content: string }>;
}): InstinctAskArgsRecord['prefix'] => {
  const hash = createHash('sha256');
  input.briefs.forEach((brief) => hash.update(brief.content));
  const briefs = input.briefs.map((brief) => ({
    path: brief.path,
    chars: brief.content.length,
  }));
  return {
    sha256: hash.digest('hex'),
    chars: briefs.reduce((sum, brief) => sum + brief.chars, 0),
    briefs,
  };
};
