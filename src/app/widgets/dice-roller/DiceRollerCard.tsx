"use client";

import { useState } from "react";
import { rollDice } from "./roll-dice";

const SIDES_OPTIONS = [4, 6, 8, 10, 12, 20] as const;
const DICE_COUNT_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

type RollResult = {
  dice: number[];
  total: number;
};

type HistoryEntry = {
  config: string;
  dice: number[];
  total: number;
};

interface DiceRollerCardProps {
  rand?: () => number;
}

export function DiceRollerCard({ rand }: DiceRollerCardProps = {}) {
  const [diceCount, setDiceCount] = useState(1);
  const [sides, setSides] = useState(6);
  const [currentRoll, setCurrentRoll] = useState<RollResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  function handleRoll() {
    const result = rollDice(diceCount, sides, rand);
    setCurrentRoll(result);
    const entry: HistoryEntry = {
      config: `${diceCount}d${sides}`,
      dice: result.dice,
      total: result.total,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 5));
  }

  return (
    <div
      className="bg-[#101828] border border-[#1E2939] rounded-[10px] p-[24px] flex flex-col gap-[32px] [font-family:var(--font-inter)]"
      aria-label="Dice roller"
    >
      {/* Title */}
      <h1 className="text-[20px] leading-[24px] font-bold text-[#FFFFFF] [font-family:var(--font-space-grotesk)]">
        Dice Roller
      </h1>

      {/* Controls */}
      <div className="flex flex-row gap-[16px] items-end flex-wrap">
        <div className="flex flex-col gap-[8px]">
          <label
            htmlFor="dice-count"
            className="text-[14px] leading-[20px] text-[#99A1AF] [font-family:var(--font-inter)]"
          >
            Number of dice
          </label>
          <select
            id="dice-count"
            value={diceCount}
            onChange={(e) => setDiceCount(Number(e.target.value))}
            className="h-[40px] bg-[#0B1220] border border-[#1E2939] rounded-[8px] px-[12px] text-[#FFFFFF] text-[14px] [font-family:var(--font-inter)] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            {DICE_COUNT_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-[8px]">
          <label
            htmlFor="die-sides"
            className="text-[14px] leading-[20px] text-[#99A1AF] [font-family:var(--font-inter)]"
          >
            Die sides
          </label>
          <select
            id="die-sides"
            value={sides}
            onChange={(e) => setSides(Number(e.target.value))}
            className="h-[40px] bg-[#0B1220] border border-[#1E2939] rounded-[8px] px-[12px] text-[#FFFFFF] text-[14px] [font-family:var(--font-inter)] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            {SIDES_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleRoll}
          className="h-[44px] px-[20px] bg-[#155DFC] text-[#FFFFFF] text-[14px] [font-family:var(--font-inter)] rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] hover:opacity-90"
        >
          Roll
        </button>
      </div>

      {/* Results */}
      {currentRoll !== null && (
        <div className="flex flex-col gap-[16px]">
          <ul
            aria-label="Results"
            className="flex flex-row flex-wrap gap-[8px] list-none p-0 m-0"
          >
            {currentRoll.dice.map((value, i) => (
              <li
                key={i}
                className="bg-[#1E2939] rounded-[8px] px-[12px] py-[8px] text-[#FFFFFF] text-[20px] leading-[24px] font-bold [font-family:var(--font-space-grotesk)]"
              >
                {value}
              </li>
            ))}
          </ul>
          <div
            aria-label="Total"
            className="text-[48px] leading-[48px] font-bold text-[#FFFFFF] [font-family:var(--font-space-grotesk)]"
          >
            {currentRoll.total}
          </div>
        </div>
      )}

      {/* History */}
      <div className="flex flex-col gap-[8px]">
        <h2 className="text-[14px] leading-[20px] text-[#99A1AF] [font-family:var(--font-inter)]">
          History
        </h2>
        {history.length === 0 ? (
          <p className="text-[12px] leading-[16px] text-[#99A1AF] [font-family:var(--font-inter)]">
            No rolls yet
          </p>
        ) : (
          <ul aria-label="History" className="flex flex-col gap-[8px] list-none p-0 m-0">
            {history.map((entry, i) => (
              <li
                key={i}
                className="text-[14px] leading-[20px] text-[#FFFFFF] [font-family:var(--font-inter)]"
              >
                <span className="text-[#99A1AF]">{entry.config}</span>
                {" — "}
                <span>{entry.total}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
