import { asInstinctPrompt } from './asInstinctPrompt';

describe('asInstinctPrompt', () => {
  test('the judged text sits whole between the markers, after the task', () => {
    const prompt = asInstinctPrompt({ text: 'the tests pass.\nship it.' });
    expect(prompt).toContain('<<<TEXT\nthe tests pass.\nship it.\nTEXT>>>');
    expect(prompt.indexOf('judge it against the rules')).toBeLessThan(
      prompt.indexOf('<<<TEXT'),
    );
  });

  test('the task lines are byte-stable across texts: only the tail varies', () => {
    const one = asInstinctPrompt({ text: 'a' });
    const two = asInstinctPrompt({ text: 'b' });
    expect(one.slice(0, one.indexOf('<<<TEXT'))).toEqual(
      two.slice(0, two.indexOf('<<<TEXT')),
    );
  });

  test('the prompt matches the snapshot', () => {
    expect(
      asInstinctPrompt({ text: 'the deploy targets prep.' }),
    ).toMatchSnapshot();
  });
});
