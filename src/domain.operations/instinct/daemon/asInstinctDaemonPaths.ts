import * as os from 'node:os';
import * as path from 'node:path';

/**
 * .what = every path of the daemon's machine state, from one home dir
 * .why = one place names the layout, so the hook, the daemon, and `get` read the same files;
 *        the home is injected so a test runs against a temp dir, never the real one
 *
 * .note = beside the dispatcher's machine meters, under `~/.rhachet/storage/` (vision q6)
 * .note = a key is a file name: a session key is made file-safe by `asInstinctDaemonSessionKey`,
 *         a breaker key by `asInstinctDaemonBreakerKey`; role and slug are slugs already
 */
export const asInstinctDaemonPaths = (input: {
  home: string | null;
}): {
  dir: string;
  locks: string;
  log: string;
  spawns: string;
  sessionsDir: string;
  sessionOf: (key: { sessionKey: string }) => string;
  cursorsDirOf: (key: { sessionKey: string }) => string;
  cursorOf: (key: { sessionKey: string; role: string; slug: string }) => string;
  outboxDirOf: (key: { sessionKey: string }) => string;
  ownerOf: (key: { version: string }) => string;
  ownersDir: string;
  launchOf: (key: { version: string }) => string;
  breakerOf: (key: { envKey: string }) => string;
} => {
  const dir = path.join(
    input.home ?? os.homedir(),
    '.rhachet',
    'storage',
    'repo=bhrain',
    'role=subconscious',
    'daemon',
  );
  const sessionsDir = path.join(dir, 'sessions');
  const ownersDir = path.join(dir, 'owners');
  return {
    dir,
    locks: path.join(dir, 'locks'),
    log: path.join(dir, 'daemon.log'),
    spawns: path.join(dir, 'spawns.json'),
    sessionsDir,
    sessionOf: (key) => path.join(sessionsDir, `${key.sessionKey}.json`),
    cursorsDirOf: (key) => path.join(dir, 'cursors', key.sessionKey),
    cursorOf: (key) =>
      path.join(dir, 'cursors', key.sessionKey, `${key.role}.${key.slug}.json`),
    outboxDirOf: (key) => path.join(dir, 'outbox', key.sessionKey),
    ownerOf: (key) => path.join(ownersDir, `v${key.version}.json`),
    ownersDir,
    launchOf: (key) => path.join(dir, 'launches', `v${key.version}.json`),
    breakerOf: (key) => path.join(dir, 'breakers', `${key.envKey}.json`),
  };
};
