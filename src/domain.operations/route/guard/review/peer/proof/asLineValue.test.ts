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
