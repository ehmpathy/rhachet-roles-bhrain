import { given, then, when } from 'test-fns';

import { asInstinctDaemonDelTree } from './asInstinctDaemonDelTree';

describe('asInstinctDaemonDelTree', () => {
  given('[case1] the sessions dir was removed', () => {
    when('[t0] del renders', () => {
      const tree = asInstinctDaemonDelTree({ removed: '/h/daemon/sessions' });

      then('it names the removed dir', () => {
        expect(tree).toContain('├─ removed: /h/daemon/sessions');
      });

      then('it names what stays', () => {
        expect(tree).toContain('└─ kept: cursors, outboxes, toggles');
      });

      then('the tree matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });
});
