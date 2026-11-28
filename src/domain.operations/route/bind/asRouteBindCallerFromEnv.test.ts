import { asRouteBindCallerFromEnv } from './asRouteBindCallerFromEnv';

const TEST_CASES = [
  {
    description: 'a human shell names no seat and no key',
    given: { env: {} },
    expect: { seat: null, key: null, keyValid: true },
  },
  {
    description: 'the seat is the first segment of RHACHET_CLONE_SERIAL',
    given: { env: { RHACHET_CLONE_SERIAL: 'beta-7f3e9a02' } },
    expect: { seat: 'beta', key: null, keyValid: true },
  },
  {
    description: 'ROUTEWORK_SEAT outranks the serial',
    given: { env: { ROUTEWORK_SEAT: 'gamma', RHACHET_CLONE_SERIAL: 'beta-1' } },
    expect: { seat: 'gamma', key: null, keyValid: true },
  },
  {
    description: 'ROUTE_OWNER_SEAT outranks both',
    given: {
      env: {
        ROUTE_OWNER_SEAT: 'delta',
        ROUTEWORK_SEAT: 'gamma',
        RHACHET_CLONE_SERIAL: 'beta-1',
      },
    },
    expect: { seat: 'delta', key: null, keyValid: true },
  },
  {
    description:
      'ROUTE_OWNER_SEAT set and empty names no seat, past the serial',
    given: { env: { ROUTE_OWNER_SEAT: '', RHACHET_CLONE_SERIAL: 'beta-1' } },
    expect: { seat: null, key: null, keyValid: true },
  },
  {
    description: 'a seat shaped as a path is no seat',
    given: { env: { ROUTEWORK_SEAT: '../etc' } },
    expect: { seat: null, key: null, keyValid: true },
  },
  {
    description: 'a valid key rides beside the seat',
    given: { env: { RHACHET_CLONE_SERIAL: 'beta-1', ROUTE_BIND_KEY: 'k1' } },
    expect: { seat: 'beta', key: 'k1', keyValid: true },
  },
  {
    description: 'a key shaped as a path is invalid',
    given: { env: { RHACHET_CLONE_SERIAL: 'beta-1', ROUTE_BIND_KEY: '../x' } },
    expect: { seat: 'beta', key: '../x', keyValid: false },
  },
  {
    description: 'an empty key is no key',
    given: { env: { RHACHET_CLONE_SERIAL: 'beta-1', ROUTE_BIND_KEY: '' } },
    expect: { seat: 'beta', key: null, keyValid: true },
  },
];

describe('asRouteBindCallerFromEnv', () => {
  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asRouteBindCallerFromEnv({ env: thisCase.given.env })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
