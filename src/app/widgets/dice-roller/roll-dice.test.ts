import { describe, it, expect } from 'vitest';
import { rollDice } from './roll-dice';

describe('rollDice', () => {
  it('returns the correct number of dice', () => {
    const { dice } = rollDice(3, 6);
    expect(dice).toHaveLength(3);
  });

  it('returns dice values in [1, sides] using default rand', () => {
    const { dice } = rollDice(10, 6);
    for (const v of dice) {
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(6);
    }
  });

  it('total equals sum of dice', () => {
    const { dice, total } = rollDice(3, 6);
    expect(total).toBe(dice[0] + dice[1] + dice[2]);
  });

  it('rollDice(1, 6, () => 0) returns { dice: [1], total: 1 }', () => {
    const result = rollDice(1, 6, () => 0);
    expect(result).toEqual({ dice: [1], total: 1 });
  });

  it('rollDice(1, 6, () => 0.9999) returns { dice: [6], total: 6 }', () => {
    const result = rollDice(1, 6, () => 0.9999);
    expect(result).toEqual({ dice: [6], total: 6 });
  });

  it('rollDice(1, 20, () => 0.9999) returns { dice: [20], total: 20 }', () => {
    const result = rollDice(1, 20, () => 0.9999);
    expect(result).toEqual({ dice: [20], total: 20 });
  });

  it('default rand smoke path: rollDice(3, 6) produces valid results', () => {
    const { dice, total } = rollDice(3, 6);
    expect(dice).toHaveLength(3);
    for (const v of dice) {
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(6);
    }
    expect(total).toBe(dice.reduce((s, v) => s + v, 0));
  });
});
