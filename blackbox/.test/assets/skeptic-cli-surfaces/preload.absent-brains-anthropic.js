/**
 * .what = a node preload that makes `rhachet-brains-anthropic` read as not installed
 * .why = the surfaces suite runs the real cli in a temp repo that resolves the package from the
 *        repo's own node_modules; a consumer who never installed it meets the same
 *        MODULE_NOT_FOUND this preload throws, so `set --as enabled` shows its refusal
 * .note = loaded by `NODE_OPTIONS=--require <this file>`; every other module resolves as ever
 */
const Module = require('node:module');

const resolveReal = Module._resolveFilename;
Module._resolveFilename = function resolveFilename(request, ...rest) {
  if (request === 'rhachet-brains-anthropic') {
    const error = new Error(
      "Cannot find module 'rhachet-brains-anthropic'\nRequire stack:\n- the cli",
    );
    error.code = 'MODULE_NOT_FOUND';
    throw error;
  }
  return resolveReal.call(this, request, ...rest);
};
