import { asLineValue } from './asLineValue';

describe('asLineValue', () => {
  const TEST_CASES: {
    description: string;
    given: { text: string; key: string };
    expect: string | null;
  }[] = [
    {
      description: 'a bullet',
      given: { text: '- reachable: yes. a cut', key: 'reachable' },
      expect: 'yes. a cut',
    },
    {
      description: 'no bullet',
      given: { text: 'reachable: yes. a cut', key: 'reachable' },
      expect: 'yes. a cut',
    },
    {
      description: 'a bold key',
      given: { text: '- **reachable:** yes. a cut', key: 'reachable' },
      expect: 'yes. a cut',
    },
    {
      description: 'a line that wraps is read whole',
      given: {
        text: '- reachable: yes. a cut\n  at the last slot\n- rational: no. rare',
        key: 'reachable',
      },
      expect: 'yes. a cut at the last slot',
    },
    {
      description: 'a line with naught after its key',
      given: { text: '- reachable:', key: 'reachable' },
      expect: '',
    },
    {
      description: 'a key within the words of another line',
      given: { text: 'is it reachable: we ask', key: 'reachable' },
      expect: null,
    },
    {
      description: 'a line quoted in a fence, above the answer, is passed by',
      given: {
        text: '```ts\nreachable: ask,\n```\n- reachable: yes. a cut',
        key: 'reachable',
      },
      expect: 'yes. a cut',
    },
    {
      description: 'a line quoted in a fence, below the answer, is passed by',
      given: {
        text: '- reachable: yes. a cut\n  ~~~\n  reachable: ask,\n  ~~~',
        key: 'reachable',
      },
      expect: 'yes. a cut',
    },
    {
      description: 'a line quoted in a fence alone is no answer',
      given: { text: '```md\n- later: x.md\n```\n', key: 'later' },
      expect: null,
    },
    {
      description: 'a fence quoted within a longer fence is passed by whole',
      given: {
        text: '````md\n```\n- later: a.md\n```\n- later: b.md\n````\n- later: c.md',
        key: 'later',
      },
      expect: 'c.md',
    },
    {
      description: 'a fence never shut hides no answer below it',
      given: {
        text: '```ts\nconst a = 1;\n- reachable: yes. a cut',
        key: 'reachable',
      },
      expect: 'yes. a cut',
    },
    {
      description:
        'a line quoted with no fence, above the answer, is passed by',
      given: {
        text: 'reachable: ask,\n- reachable: yes. a cut',
        key: 'reachable',
      },
      expect: 'yes. a cut',
    },
    {
      description: 'a key never written',
      given: { text: '- rational: no. rare', key: 'reachable' },
      expect: null,
    },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asLineValue(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
