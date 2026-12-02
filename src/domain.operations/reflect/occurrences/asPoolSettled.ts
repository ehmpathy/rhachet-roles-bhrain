/**
 * .what = settles `each` over every item, at most `size` at once, results in item order
 * .why = a work queue: a slot that frees takes the next item at once, so one large file
 *        never holds idle the slots beside it, and no item waits on a peer's failure
 *
 * .note = deliberate mutation: the queue cursor, the count, and the result slots are
 *         private to this call; the caller receives a fresh list
 */
export const asPoolSettled = async <TItem, TValue>(input: {
  items: TItem[];
  size: number;
  each: (item: TItem) => Promise<TValue>;
  onSettle: (settledSoFar: number) => void;
}): Promise<{ item: TItem; result: PromiseSettledResult<TValue> }[]> => {
  const results: PromiseSettledResult<TValue>[] = new Array(input.items.length);
  const state = { next: 0, settled: 0 };

  // each slot takes the next item until the queue is empty
  const slot = async (): Promise<void> => {
    while (state.next < input.items.length) {
      const index = state.next;
      state.next += 1;
      const [result] = await Promise.allSettled([
        input.each(input.items[index]!),
      ]);
      results[index] = result!;
      state.settled += 1;
      input.onSettle(state.settled);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(input.size, input.items.length) }, slot),
  );

  return input.items.map((item, index) => ({ item, result: results[index]! }));
};
