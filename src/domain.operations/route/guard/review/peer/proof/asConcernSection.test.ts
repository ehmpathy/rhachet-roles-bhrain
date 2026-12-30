import { asConcernSection } from './asConcernSection';

describe('asConcernSection', () => {
  const TEST_CASES: {
    description: string;
    given: { text: string; about: string };
    expect: string | null;
  }[] = [
    {
      description: 'the section runs to the next title',
      given: {
        text: '# taken\n\n## blocker.1\none\n\n## blocker.2\ntwo',
        about: 'blocker.1',
      },
      expect: 'one\n',
    },
    {
      description: 'the last section runs to the end',
      given: {
        text: '## blocker.1\none\n## blocker.2\ntwo',
        about: 'blocker.2',
      },
      expect: 'two',
    },
    {
      description: 'a title may say more after the ordinal',
      given: { text: '## `blocker.1` — the cut\none', about: 'blocker.1' },
      expect: 'one',
    },
    {
      description: 'blocker.10 never answers for blocker.1',
      given: { text: '## blocker.10\nten', about: 'blocker.1' },
      expect: null,
    },
    {
      description: 'a title within the section stays in it',
      given: {
        text: '## blocker.1\none\n### proof\nmore\n## blocker.2\ntwo',
        about: 'blocker.1',
      },
      expect: 'one\n### proof\nmore',
    },
    {
      description: 'a title one mark deep is read too, with those beneath it',
      given: {
        text: '# blocker.1\none\n## proof\nmore\n# blocker.2\ntwo',
        about: 'blocker.1',
      },
      expect: 'one\n## proof\nmore',
    },
    {
      description: 'a comment in code quoted within a fence cuts naught',
      given: {
        text: '## blocker.1\n```sh\n# free the board\n```\n- reachable: yes\n## blocker.2\ntwo',
        about: 'blocker.1',
      },
      expect: '- reachable: yes',
    },
    {
      description: 'a title of another concern, quoted in a fence, ends naught',
      given: {
        text: '## blocker.2\n```md\n## blocker.3\n```\n- reachable: yes',
        about: 'blocker.2',
      },
      expect: '- reachable: yes',
    },
    {
      description: 'a title quoted in a fence never answers for its concern',
      given: {
        text: '## blocker.2\n```md\n## blocker.3\n```\n- reachable: yes',
        about: 'blocker.3',
      },
      expect: null,
    },
    {
      description: 'a comment in code quoted with no fence cuts naught',
      given: {
        text: '## blocker.1\n[REPAIR] now it says\n# free the board\n- reachable: yes\n## blocker.2\ntwo',
        about: 'blocker.1',
      },
      expect: '[REPAIR] now it says\n# free the board\n- reachable: yes',
    },
    {
      description: 'a nitpick ends a blocker as a blocker does',
      given: {
        text: '## blocker.1\none\n## nitpick.1\ntwo',
        about: 'blocker.1',
      },
      expect: 'one',
    },
    {
      description: 'a concern never titled has none',
      given: { text: '[REPAIR] blocker.1 is repaired', about: 'blocker.1' },
      expect: null,
    },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asConcernSection(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
