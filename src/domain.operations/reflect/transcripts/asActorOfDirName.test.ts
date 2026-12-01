import { asActorOfDirName } from './asActorOfDirName';

const TEST_CASES = [
  {
    description: 'the actor.via. prefix is dropped',
    given: { name: 'actor.via.ambient' },
    expect: { output: 'ambient' },
  },
  {
    description: 'a name without the prefix is kept whole',
    given: { name: 'ambient' },
    expect: { output: 'ambient' },
  },
  {
    description: 'only a prefix at the start is dropped',
    given: { name: 'x.actor.via.y' },
    expect: { output: 'x.actor.via.y' },
  },
];

describe('asActorOfDirName', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asActorOfDirName(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
