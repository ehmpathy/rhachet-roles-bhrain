import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = whether a record is kept by the slug filter: no slug keeps each; a slug keeps its own
 */
export const isSkepticismRecordOfSlug = (input: {
  record: SkepticismRecord;
  slug: string | null;
}): boolean => input.slug === null || input.record.slug === input.slug;
