import { given, then, when } from 'test-fns';

import { formatRouteDriveNeedsApproval } from './formatRouteDriveNeedsApproval';

const HALT = {
  route: '.behavior/v2026_12_29.cancel-lesson',
  stone: '5.1.execution',
  brain: null,
  effort: null,
};
const CL_OPEN = {
  name: 'CL001-audit-field-name',
  kind: 'later' as const,
  repo: 'ehmpathy/svc-audit',
  status: 'waits' as const,
};
const CR_OPEN = {
  name: 'CR001-notify-resend',
  kind: 'reseed' as const,
  repo: 'ehmpathy/svc-notify',
  status: 'waits' as const,
};
const DISPUTE_UNSURE = {
  name: 'F007-email-not-in-promise',
  confidence: '70%',
  disputes: 'rules-lane/i3/blocker.3',
};

/**
 * .what = the approval halt, as a human reads it, with and without what is still owed
 */
describe('formatRouteDriveNeedsApproval', () => {
  given('[case1] a route at its approval halt', () => {
    when('[t0] two cascades wait, and one dispute is unsure', () => {
      const stdout = formatRouteDriveNeedsApproval({
        ...HALT,
        cascades: [CL_OPEN, CR_OPEN],
        disputes: [DISPUTE_UNSURE],
      });
      then('each is listed: its name, kind, and repo, or its percent', () => {
        expect(stdout).toContain(
          'CL001-audit-field-name   later    ehmpathy/svc-audit',
        );
        expect(stdout).toContain(
          'CR001-notify-resend      reseed   ehmpathy/svc-notify',
        );
        expect(stdout).toContain(
          'F007-email-not-in-promise   70%   rules-lane/i3/blocker.3',
        );
      });
      then('the halt matches the snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });
    });

    when('[t1] naught is open', () => {
      const stdout = formatRouteDriveNeedsApproval({
        ...HALT,
        cascades: [],
        disputes: [],
      });
      then('it says no word of either', () => {
        expect(stdout).not.toContain('cascade');
        expect(stdout).not.toContain('dispute');
      });
      then('the halt matches the snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });
    });

    when('[t2] one cascade was dropped, and one was sent', () => {
      const stdout = formatRouteDriveNeedsApproval({
        ...HALT,
        cascades: [
          { ...CL_OPEN, status: 'dropped' },
          { ...CR_OPEN, status: 'sent' },
        ],
        disputes: [],
      });
      then('neither is listed, nor is their title', () => {
        expect(stdout).not.toContain('cascade');
        expect(stdout).not.toContain('CL001');
        expect(stdout).not.toContain('CR001');
      });
    });

    when('[t3] only a cascade is open', () => {
      const stdout = formatRouteDriveNeedsApproval({
        ...HALT,
        cascades: [CL_OPEN],
        disputes: [],
      });
      then('the disputes have no title', () => {
        expect(stdout).toContain('cascades, to send at the shipgate');
        expect(stdout).not.toContain('disputes under');
      });
      then('the halt matches the snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });
    });

    when('[t4] only a dispute is open', () => {
      const stdout = formatRouteDriveNeedsApproval({
        ...HALT,
        cascades: [],
        disputes: [DISPUTE_UNSURE],
      });
      then('the cascades have no title', () => {
        expect(stdout).toContain('disputes under 90%');
        expect(stdout).not.toContain('cascades, to send');
      });
      then('the halt matches the snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });
    });

    when('[t5] a cascade names no repo', () => {
      const stdout = formatRouteDriveNeedsApproval({
        ...HALT,
        cascades: [{ ...CL_OPEN, repo: null }],
        disputes: [],
      });
      then('its repo reads as unknown, never as absent from the list', () => {
        expect(stdout).toContain('CL001-audit-field-name   later   ?');
      });
      then('the halt matches the snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });
    });
  });
});
