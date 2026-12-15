import type { Reflection } from './Reflection';

/**
 * .what = the label of the record a reflection made in a given turn, if any
 * .why = the Stop hook reads it to tell a turn that progressed from a stall
 */
export const getOneReflectionRecordOfTurn = (input: {
  reflection: Reflection;
  turn: number;
}): string | null => {
  const records = [
    ...input.reflection.depths.map((depth) => ({
      label: `depth ${depth.n}`,
      turn: depth.turn,
    })),
    ...input.reflection.wides.map((wide) => ({
      label: `wide ${wide.k}`,
      turn: wide.turn,
    })),
  ];
  return records.find((record) => record.turn === input.turn)?.label ?? null;
};
