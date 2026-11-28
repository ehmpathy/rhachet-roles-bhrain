import type { InstinctsState } from './asInstinctsStateFromText';
import { asInstinctsStateWithToggle } from './asInstinctsStateWithToggle';

const STATE: InstinctsState = {
  skeptic: {
    'question-assumptions': 'enabled',
    'question-solutions': 'enabled',
  },
  learner: { 'learn-terms': 'enabled' },
};

describe('asInstinctsStateWithToggle', () => {
  test('sets the named slugs and keeps the rest of the role', () => {
    expect(
      asInstinctsStateWithToggle({
        state: STATE,
        role: 'skeptic',
        slugs: ['question-solutions'],
        toggle: 'disabled',
      }),
    ).toEqual({
      skeptic: {
        'question-assumptions': 'enabled',
        'question-solutions': 'disabled',
      },
      learner: { 'learn-terms': 'enabled' },
    });
  });

  test('adds a role absent from the state', () => {
    expect(
      asInstinctsStateWithToggle({
        state: {},
        role: 'skeptic',
        slugs: ['question-assumptions'],
        toggle: 'enabled',
      }),
    ).toEqual({ skeptic: { 'question-assumptions': 'enabled' } });
  });

  test('a null toggle removes the role and leaves every other role', () => {
    expect(
      asInstinctsStateWithToggle({
        state: STATE,
        role: 'skeptic',
        slugs: [],
        toggle: null,
      }),
    ).toEqual({ learner: { 'learn-terms': 'enabled' } });
  });

  test('leaves the input state as found', () => {
    asInstinctsStateWithToggle({
      state: STATE,
      role: 'skeptic',
      slugs: ['question-assumptions'],
      toggle: 'disabled',
    });
    expect(STATE.skeptic?.['question-assumptions']).toEqual('enabled');
  });
});
