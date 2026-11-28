import { asInstinctRecordsOwnerSlug } from './asInstinctRecordsOwnerSlug';
import type { InstinctToggle } from './asInstinctsStateFromText';

/**
 * .what = whether this instinct owns the stop's record check (`asInstinctRecordsOwnerSlug`)
 * .why = a soft child decides alone, with no pour to hand ownership to, so it asks the one rule
 */
export const isInstinctRecordsOwner = (input: {
  instincts: Array<{ slug: string; toggle: InstinctToggle }>;
  slug: string;
}): boolean => asInstinctRecordsOwnerSlug(input) === input.slug;
