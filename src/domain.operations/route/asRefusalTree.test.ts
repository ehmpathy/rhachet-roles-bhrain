import { getStdoutFormDefects } from '@src/domain.operations/cli/stdout/getStdoutFormDefects';

import { asRefusalFact, asRefusalTree } from './asRefusalTree';

describe('asRefusalTree', () => {
  test('a headline, its facts, and the way out nested beneath the last branch', () => {
    const tree = asRefusalTree({
      headline: 'blocker.1 cannot wait',
      leaves: [
        'in: .cascades/CL001-reader.md',
        asRefusalFact({ key: 'hazardous', value: 'yes', why: 'it doubles' }),
        asRefusalFact({ key: 'pointless', value: 'no' }),
        { line: 'choose one', children: ['repair it now', 'or dispute it'] },
      ],
    });
    expect(tree).toEqual(
      [
        'blocker.1 cannot wait',
        '   ├─ in: .cascades/CL001-reader.md',
        '   ├─ hazardous    yes   it doubles',
        '   ├─ pointless    no',
        '   └─ choose one',
        '      ├─ repair it now',
        '      └─ or dispute it',
      ].join('\n'),
    );
    expect(getStdoutFormDefects({ text: tree })).toEqual([]);
  });

  test('a branch with leaves that is not the last keeps its trunk', () => {
    expect(
      asRefusalTree({
        headline: 'blocker.1 cannot wait',
        leaves: [
          { line: 'either', children: ['repair it now'] },
          'or dispute it',
        ],
      }),
    ).toEqual(
      [
        'blocker.1 cannot wait',
        '   ├─ either',
        '   │  └─ repair it now',
        '   └─ or dispute it',
      ].join('\n'),
    );
  });
});
