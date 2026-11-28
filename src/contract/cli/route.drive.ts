import { BadRequestError } from 'helpful-errors';

import { asCliOptionsOfArgs } from '@src/domain.operations/cli/asCliOptionsOfArgs';
import { getInvocationArgs } from '@src/domain.operations/cli/getInvocationArgs';
import { emitReviewRefusal } from '@src/domain.operations/emitReviewRefusal';
import { stepRouteDrive } from '@src/domain.operations/route/stepRouteDrive';

import { asConstraintErrorHeader } from './asConstraintErrorHeader';
import { setRouteBindKeyFromArgs } from './setRouteBindKeyFromArgs';

/**
 * .what = the route flags that take no value, as the `cli/route` barrel declares them
 * .why = the parse must refuse a bare value flag the same way on both entries
 */
const ROUTE_FLAGS_BOOLEAN = ['help', 'full', 'say', 'hard', 'soft'] as const;

/**
 * .what = cli entrypoint for the route.drive skill, as an isolated subpath
 * .why = every boot and every turn end of every seat runs route.drive. through the `cli/route`
 *        barrel each call loaded ~1,350 modules (every review, guard, and bind op) before it could
 *        echo one stone. this entry imports the drive step and the arg parse alone, so the call
 *        that a front hands to stock costs a small part of that
 *        (rule.require.isolated-cli-subpath-exports)
 *
 * .note = says and exits as the barrel's `routeDrive` does: same parse, same usage-error boundary
 *         (a BadRequestError reads as the formatted header, exit 2)
 * .note = `--help` forwards to the barrel's `routeDrive`, which owns the one help text. the barrel
 *         loads on that path alone, so no hook call pays for it
 */
export const routeDrive = async (): Promise<void> => {
  try {
    const parsed = asCliOptionsOfArgs({
      args: getInvocationArgs(process.argv),
      booleans: ROUTE_FLAGS_BOOLEAN,
    });

    // a value flag typed bare must not run on a default, nor on the word 'true'
    if (parsed.valueless.length > 0) {
      emitReviewRefusal({
        kind: 'constraint',
        headline: `${parsed.valueless.map((key) => `--${key}`).join(', ')} given with no value`,
        lines: [
          `   └─ fix: ${parsed.valueless.map((key) => `--${key} <value>`).join(' ')}, or see --help`,
        ],
      });
      return process.exit(2);
    }

    const options = parsed.options;

    // a --bind-key names the driver for every bind read below this edge (#872)
    setRouteBindKeyFromArgs({ options });

    // help: the barrel owns the text
    if (options.help) {
      const { routeDrive: routeDriveViaBarrel } = await import(
        '@src/contract/cli/route'
      );
      return await routeDriveViaBarrel();
    }

    // parse --when parameter
    const when =
      options.when === 'hook.onBoot' || options.when === 'hook.onStop'
        ? options.when
        : undefined;

    const result = await stepRouteDrive({
      route: options.route,
      when,
    });

    if (result.emit?.stdout) {
      console.log(result.emit.stdout);
    }

    if (result.emit?.stderr) {
      if (result.emit.stderr.reason) {
        console.error(result.emit.stderr.reason);
      }
      process.exit(result.emit.stderr.code);
    }
  } catch (error) {
    // allowlist BadRequestError: format nicely and exit 2
    if (error instanceof BadRequestError) {
      console.error(asConstraintErrorHeader({ error }));
      process.exit(2);
    }
    // rethrow unexpected errors (no failhide)
    throw error;
  }
};
