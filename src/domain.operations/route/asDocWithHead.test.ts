import { asDocWithHead } from './asDocWithHead';

describe('asDocWithHead', () => {
  const TEST_CASES = [
    {
      description: 'a head and a body are parted',
      given: '---\nrework: clean\nconfidence: 70%\n---\n\n# F07\n\nthe case.',
      expect: {
        head: { rework: 'clean', confidence: '70%' },
        body: '\n# F07\n\nthe case.',
      },
    },
    {
      description: 'a doc with no head is all body',
      given: '# F07\n\nthe case.',
      expect: { head: {}, body: '# F07\n\nthe case.' },
    },
    {
      description: 'a head never shut is all body, so its words are not lost',
      given: '---\nrework: clean\n\n# F07',
      expect: { head: {}, body: '---\nrework: clean\n\n# F07' },
    },
    {
      description: 'a value with a colon in it is read whole',
      given: '---\nhazardous: no. the audit reads both: old and new\n---\n',
      expect: {
        head: { hazardous: 'no. the audit reads both: old and new' },
        body: '',
      },
    },
    {
      description: 'a blank, a `~`, and a `null` each read as null',
      given: '---\ntask: null\nverdict:\nrepo: ~\n---\n',
      expect: { head: { task: null, verdict: null, repo: null }, body: '' },
    },
    {
      description: 'a comment and a pair of quotes are shed',
      given:
        '---\nrework: dirty # must exceed clean\nrepo: "ehmpathy/surf"\n---\n',
      expect: { head: { rework: 'dirty', repo: 'ehmpathy/surf' }, body: '' },
    },
    {
      description: 'a `#` within a word is no comment',
      given: '---\ntask: ehmpathy/surf#12\n---\n',
      expect: { head: { task: 'ehmpathy/surf#12' }, body: '' },
    },
    {
      description: 'windows line ends read the same',
      given: '---\r\nrework: clean\r\n---\r\nbody',
      expect: { head: { rework: 'clean' }, body: 'body' },
    },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asDocWithHead({ text: thisCase.given })).toEqual(thisCase.expect);
    }),
  );
});
