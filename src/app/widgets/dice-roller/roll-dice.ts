export function rollDice(
  count: number,
  sides: number,
  rand: () => number = Math.random,
): { dice: number[]; total: number } {
  const dice = Array.from({ length: count }, () => Math.floor(rand() * sides) + 1);
  const total = dice.reduce((sum, v) => sum + v, 0);
  return { dice, total };
}
