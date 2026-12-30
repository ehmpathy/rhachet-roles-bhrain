import { asTextWithoutFences } from './asTextWithoutFences';

describe('asTextWithoutFences', () => {
  const TEST_CASES: { description: string; given: string; expect: string }[] = [
    {
      description: 'text with no fence is left as it is',
      given: 'one\n`two`\n',
      expect: 'one\n`two`\n',
    },
    {
      description: 'each closed fence is cut, and what is around it stays',
      given: 'one\n```ts\na\n```\ntwo\n  ~~~\n  b\n  ~~~\nthree',
      expect: 'one\ntwo\nthree',
    },
    {
      description: 'a fence quoted within a longer one goes with it',
      given: '````md\n```\na\n```\n````\none',
      expect: 'one',
    },
    {
      description: 'a fence never shut is left as it is',
      given: 'one\n```ts\na\ntwo',
      expect: 'one\n```ts\na\ntwo',
    },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asTextWithoutFences({ text: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
