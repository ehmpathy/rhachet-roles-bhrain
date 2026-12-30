import { asCascadeLaterRefusal } from './asCascadeLaterRefusal';

describe('asCascadeLaterRefusal', () => {
  const asRefusal = (lines: string[]): string | null =>
    asCascadeLaterRefusal({
      text: ['---', 'repo: here', ...lines, '---', '', '# the reader'].join(
        '\n',
      ),
      path: '.cascades/CL001-reader.md',
      wayOut: 'repair it now',
    });

  test('three `no` may wait, and a head owes no why', () => {
    expect(
      asRefusal(['hazardous: no', 'pointless: no', 'bothersome: no']),
    ).toEqual(null);
  });

  // 🔴 clamp. `pointless    yes` alone reads as "this work is pointless", so a driver would drop it
  test('a `yes` with no why prints the question it said yes to', () => {
    const refusal = asRefusal([
      'hazardous: no',
      'pointless: yes',
      'bothersome: no',
    ]);
    expect(refusal).toContain(
      'pointless    yes   is it more work to explain and run later than to do now?',
    );
  });

  const REFUSED = [
    {
      description: 'one `yes` cannot wait, and is named with its why',
      given: [
        'hazardous: no',
        'pointless: no',
        'bothersome: yes. the reader ships in this very pull',
      ],
    },
    {
      description: 'two `yes` are both named',
      given: ['hazardous: yes', 'pointless: yes', 'bothersome: no'],
    },
    {
      description: 'a line never written is asked for',
      given: ['hazardous: no', 'pointless: no'],
    },
    {
      description: 'a `pass` reads both ways',
      given: ['hazardous: pass', 'pointless: no', 'bothersome: no'],
    },
  ];
  REFUSED.forEach((thisCase) =>
    test(thisCase.description, () => {
      const refusal = asRefusal(thisCase.given);
      expect(refusal).toContain('CL001-reader');
      expect(refusal).toMatchSnapshot();
    }),
  );
});
