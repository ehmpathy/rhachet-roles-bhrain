import { BadRequestError } from 'helpful-errors';

import { getInvocationArgs } from '@src/domain.operations/cli/getInvocationArgs';
import {
  asRouteBindCallerFromEnv,
  type RouteBindCaller,
} from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';
import { asRouteStackStdout } from '@src/domain.operations/route/stack/asRouteStackStdout';
import { stepRouteStackGet } from '@src/domain.operations/route/stack/stepRouteStackGet';
import { stepRouteStackPop } from '@src/domain.operations/route/stack/stepRouteStackPop';
import { stepRouteStackPush } from '@src/domain.operations/route/stack/stepRouteStackPush';

import { asConstraintErrorHeader } from './asConstraintErrorHeader';

/**
 * .what = the shell surface for the route stack: `route.stack push | pop | get`
 * .why = a driver steps aside onto a subgoal route and returns to the stone it left (#870).
 *        an isolated cli subpath, so it loads no brain and no review modules
 *        (rule.require.isolated-cli-subpath-exports); the bind ops run in process, never as
 *        nested `rhx` calls
 */
export const routeStack = async (): Promise<void> => {
  try {
    const { verb, options } = parseRouteStackArgs({
      tokens: getInvocationArgs(process.argv),
    });
    if (verb === 'help' || options.help === 'true') {
      console.log(HELP_OF_ROUTE_STACK);
      return;
    }
    const caller = asRouteBindCallerOfInvocation({ options });
    const cwd = process.cwd();

    if (verb === 'push') {
      const route = getRequiredOption({
        options,
        key: 'route',
        example: '.behavior/<route>',
      });
      const result = await stepRouteStackPush(
        { route, why: options.why ?? '', cwd },
        { caller },
      );
      console.log(asRouteStackStdout({ verb: 'push', ...result }));
      return;
    }

    if (verb === 'pop') {
      const result = await stepRouteStackPop(
        { from: options.from ?? null, cwd },
        { caller },
      );
      console.log(asRouteStackStdout({ verb: 'pop', ...result }));
      return;
    }

    const result = await stepRouteStackGet({ cwd }, { caller });
    if (options.output === 'json') {
      console.log(
        JSON.stringify({
          branch: result.branch,
          bound: result.bound,
          depth: result.frames.length,
          stack: result.frames,
        }),
      );
      return;
    }
    console.log(asRouteStackStdout({ verb: 'get', ...result }));
  } catch (error) {
    // a constraint renders as its header, exit 2; all else rethrows (rule.forbid.failhide)
    if (error instanceof BadRequestError) {
      console.error(asConstraintErrorHeader({ error }));
      process.exit(2);
    }
    throw error;
  }
};

/**
 * .what = the usage block of route.stack
 */
const HELP_OF_ROUTE_STACK = [
  '🦉 a step aside, then back',
  '',
  '🗿 route.stack',
  '   ├─ usage',
  "   │  ├─ rhx route.stack push --route <route> [--why '<why>']",
  '   │  ├─ rhx route.stack pop [--from <route>]',
  '   │  └─ rhx route.stack get [--output json]',
  '   │',
  '   ├─ flags',
  '   │  ├─ --route     the subgoal route to bind (push; required)',
  '   │  ├─ --why       why the step aside, kept on the frame (push)',
  '   │  ├─ --from      pop only while this route is bound (pop)',
  '   │  ├─ --output    json for a machine read (get)',
  '   │  └─ --bind-key  the driver key of a second driver under one seat',
  '   │',
  "   └─ example: rhx route.stack push --route .behavior/v2026_11_28.sub-y --why 'schema subgoal'",
].join('\n');

/**
 * .what = the verb and `--key value` options of an invocation
 * .why = a light parser, so this subpath pulls in no shared cli module; a stray value or an
 *        unknown verb is refused, never dropped (rule.forbid.failhide)
 */
const parseRouteStackArgs = (input: {
  tokens: string[];
}): {
  verb: 'push' | 'pop' | 'get' | 'help';
  options: Record<string, string>;
} => {
  const [verbRaw, ...rest] = input.tokens;
  const verb = asRouteStackVerb({ verbRaw });
  const options: Record<string, string> = {};
  let keyOpen: string | null = null;
  for (const token of rest) {
    if (token.startsWith('--')) {
      if (keyOpen) options[keyOpen] = 'true';
      keyOpen = token.slice(2);
      continue;
    }
    if (!keyOpen)
      throw new BadRequestError(`unexpected argument "${token}"`, {
        hint: 'route.stack takes a verb, then --flag value pairs; see rhx route.stack --help',
      });
    options[keyOpen] = token;
    keyOpen = null;
  }
  if (keyOpen) options[keyOpen] = 'true';
  return { verb, options };
};

/**
 * .what = the verb of an invocation; none or a flag first reads as help
 */
const asRouteStackVerb = (input: {
  verbRaw: string | undefined;
}): 'push' | 'pop' | 'get' | 'help' => {
  const { verbRaw } = input;
  if (!verbRaw || verbRaw === '--help' || verbRaw === '-h') return 'help';
  if (verbRaw === 'push' || verbRaw === 'pop' || verbRaw === 'get')
    return verbRaw;
  throw new BadRequestError(`route.stack has no verb "${verbRaw}"`, {
    hint: 'the verbs are push, pop, get; see rhx route.stack --help',
  });
};

/**
 * .what = a required option's value, or a constraint that names the flag to add
 */
const getRequiredOption = (input: {
  options: Record<string, string>;
  key: string;
  example: string;
}): string => {
  const value = input.options[input.key];
  if (!value || value === 'true')
    throw new BadRequestError(`--${input.key} is required`, {
      hint: `e.g. --${input.key} ${input.example}`,
    });
  return value;
};

/**
 * .what = the bind caller the env names, with `--bind-key` over ROUTE_BIND_KEY
 * .why = a second driver under one seat names its key per call (#872)
 */
const asRouteBindCallerOfInvocation = (input: {
  options: Record<string, string>;
}): RouteBindCaller => {
  const bindKey = input.options['bind-key'];
  const env =
    bindKey && bindKey !== 'true'
      ? { ...process.env, ROUTE_BIND_KEY: bindKey }
      : process.env;
  return asRouteBindCallerFromEnv({ env });
};
