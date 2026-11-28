import { asIsoDateStamp } from 'iso-time';

import { asSkepticismContradictionReason } from './asSkepticismContradictionReason';
import type { SkepticismRecord } from './SkepticismRecord';

const RECORD: SkepticismRecord = {
  slug: 'stage-is-prep',
  claim: 'it deploys to prep',
  read: 'serverless.yml:3, stage: prep',
  source: { kind: 'path', path: 'serverless.yml', sha256: 'abc' },
  on: asIsoDateStamp('2026-11-27'),
};

const TEST_CASES = [
  {
    description: 'a case that does not parse names the rewrite',
    given: {
      slug: 'stage-is-prep',
      isFault: true,
      record: null,
      verdict: null,
    },
    expect:
      'record "stage-is-prep" does not parse; rewrite it via rhx skepticism.record set',
  },
  {
    description: 'no case names the write, or a guess: mark',
    given: {
      slug: 'stage-is-prep',
      isFault: false,
      record: null,
      verdict: null,
    },
    expect:
      'record "stage-is-prep" is absent; write it via rhx skepticism.record set, or mark the claim with a guess: marker',
  },
  {
    description: 'a gone source names the source',
    given: {
      slug: 'stage-is-prep',
      isFault: false,
      record: RECORD,
      verdict: 'gone' as const,
    },
    expect:
      'record "stage-is-prep" is stale: its source serverless.yml is gone; read again',
  },
  {
    description: 'a changed source names the source and the day it was read',
    given: {
      slug: 'stage-is-prep',
      isFault: false,
      record: RECORD,
      verdict: 'changed' as const,
    },
    expect:
      'record "stage-is-prep" is stale: its source serverless.yml changed since 2026-11-27; read it again',
  },
  {
    description: 'a record that holds yields no reason',
    given: {
      slug: 'stage-is-prep',
      isFault: false,
      record: RECORD,
      verdict: 'holds' as const,
    },
    expect: null,
  },
];

describe('asSkepticismContradictionReason', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asSkepticismContradictionReason(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
