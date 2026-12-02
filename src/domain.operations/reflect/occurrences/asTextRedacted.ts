import * as path from 'path';

import { computeProjectSlug } from '@src/domain.operations/transcript/computeProjectSlug';

/**
 * .what = the shapes of personal info a transcript passage can carry
 */
const HOME_OF_ANY_USER = /\/(?:home|Users)\/[^/\s'"`]+/g;
const HOME_SLUG_OF_ANY_USER = /-(?:home|Users)-[A-Za-z0-9]+(?=-)/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const SECRET =
  /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|xox[abprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16})\b/g;

/**
 * .what = a passage with the human's personal info cut out
 * .why = a reflection's output is read, pasted, and cited; a ref captured from it must not
 *        carry the human's home path, username, email, name, or a secret
 *
 * .note = names come from the caller (the git identity of this machine), each matched whole
 *         and case-blind; a name the caller cannot know is caught by a read of the ref
 * .note = order matters: paths go first, so a username inside a path is cut with its path
 */
export const asTextRedacted = (input: {
  text: string;
  home: string;
  names: string[];
}): string => {
  const user = path.basename(input.home);
  const homeSlug = computeProjectSlug({ cwd: input.home });
  const words = [...input.names, user].filter((word) => word.length >= 3);
  return words.reduce(
    (text, word) =>
      text.replace(
        new RegExp(
          `\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
          'gi',
        ),
        '<name>',
      ),
    input.text
      .split(input.home)
      .join('~')
      .replace(HOME_OF_ANY_USER, '~')
      .split(homeSlug)
      .join('~')
      .replace(HOME_SLUG_OF_ANY_USER, '~')
      .replace(EMAIL, '<email>')
      .replace(SECRET, '<secret>'),
  );
};
