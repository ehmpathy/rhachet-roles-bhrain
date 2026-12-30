/**
 * .what = the nine questions an answer to a concern can owe, each with what it asks
 * .why = every refusal that finds one open prints what it asks, so the words live once
 */
export const PROOF_QUESTIONS = {
  reachable: 'can it occur, from a real start?',
  rational: 'is its chance well above zero?',
  relevant: 'is it inside the scope, or exposed by it?',
  hazardous: 'does the deferral expose a behavioral issue?',
  pointless: 'is it more work to explain and run later than to do now?',
  bothersome: 'does it make instant rework of what is still greenfield?',
  baseless: 'did you argue it away, and not check the code or the docs?',
  reckless: 'if you are wrong, is the harm one that cannot be undone?',
  orphaned: 'does it leave work behind with no cascade?',
} as const;

export type ProofKey = keyof typeof PROOF_QUESTIONS;

/** the three a concession owes a `yes` on, and a dispute a `no` on one of */
export const PROOF_KEYS_OF_CONCERN = [
  'reachable',
  'rational',
  'relevant',
] as const satisfies readonly ProofKey[];

/** the three a repair put off owes a `no` on */
export const PROOF_KEYS_OF_DEFERRAL = [
  'hazardous',
  'pointless',
  'bothersome',
] as const satisfies readonly ProofKey[];

/**
 * .what = what a driver wrote as the answer to one question
 */
export interface ProofAnswer {
  key: ProofKey;
  /** `open` = absent or `?`. `unclear` = a word that is neither yes nor no */
  answer: 'yes' | 'no' | 'open' | 'unclear';
  /** the text as written, or null where the line is absent */
  value: string | null;
  /** the first word as written: the one an unclear answer is refused by */
  word: string | null;
  /** what follows the yes or the no; null where naught does */
  why: string | null;
}

/**
 * .what = reads one written answer: its yes or no, and the why after it
 * .why = `pass` and `fail` read both ways ("hazardous: pass"), so only a yes or a no is an
 *        answer, told by its first word, in any case
 *
 * .note = a why that is still the `<…>` a refusal's template drew is no why
 */
export const asProofAnswer = (input: {
  key: ProofKey;
  value: string | null | undefined;
}): ProofAnswer => {
  const value = input.value?.trim() ?? null;
  const matched = (value ?? '').match(/^[`*_"']*([a-z]+)([\s\S]*)$/i);
  const word = matched?.[1] ?? null;
  const why = asWhyWritten({ text: matched?.[2] ?? '' });

  const wordLowered = word?.toLowerCase();
  const answer = ((): ProofAnswer['answer'] => {
    if (wordLowered === 'yes' || wordLowered === 'no') return wordLowered;
    return word ? 'unclear' : 'open';
  })();
  return { key: input.key, answer, value, word, why };
};

/**
 * .what = the why in a stretch of text, once the marks ahead of it are gone; null where none is
 * .why = `yes.` and `yes. <why>` each leave some text, and neither says why
 * .note = a quote or a backtick that opens the why is part of it: only one that shuts the word
 *         ahead is a mark
 */
export const asWhyWritten = (input: { text: string }): string | null => {
  const why = input.text
    .replace(/^(?:[\s.,:;—–-]|[`*_"']+(?=[\s.,:;]|$))+/, '')
    .trim();
  if (!why || /^<[^>]*>$/.test(why)) return null;
  return why;
};
