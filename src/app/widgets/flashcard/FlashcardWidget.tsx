"use client";

import { useState } from "react";
import { FLASHCARDS } from "./flashcards";

export function FlashcardWidget() {
  const [deck, setDeck] = useState<(typeof FLASHCARDS)[number][]>([
    ...FLASHCARDS,
  ]);
  const [completed, setCompleted] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const totalCards = FLASHCARDS.length;
  const currentCard = deck[0];
  const isSessionComplete = deck.length === 0;

  function handleFlip() {
    setIsFlipped((prev) => !prev);
  }

  function handleGotIt() {
    setIsFlipped(false);
    setDeck((prev) => prev.slice(1));
    setCompleted((prev) => prev + 1);
  }

  function handleReviewLater() {
    setIsFlipped(false);
    setDeck((prev) => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  }

  if (isSessionComplete) {
    return (
      <div className="flex flex-col items-center gap-[8px]">
        <h2 className="text-center [font-family:var(--font-space-grotesk)] text-[24px] leading-[32px] font-bold text-white">
          Session complete!
        </h2>
        <p className="text-center [font-family:var(--font-inter)] text-[16px] leading-[24px] text-[#99A1AF]">
          All 5 cards reviewed.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-[16px]">
      {/* Card with 3D perspective container */}
      <div className="min-h-[200px] w-[360px] [perspective:1000px]">
        <button
          type="button"
          onClick={handleFlip}
          aria-label={isFlipped ? "Show term" : "Show definition"}
          className={[
            "relative min-h-[200px] w-full rounded-[10px] border border-[#1E2939] bg-[#101828] p-[33px]",
            "cursor-pointer text-left",
            "[transform-style:preserve-3d]",
            "motion-safe:transition motion-safe:duration-[400ms] motion-safe:ease-in-out",
            "focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none",
            isFlipped
              ? "[transform:rotateX(180deg)]"
              : "[transform:rotateX(0deg)]",
          ].join(" ")}
        >
          {/* Front face — term */}
          <div className="absolute inset-0 flex flex-col gap-[8px] p-[33px] [backface-visibility:hidden]">
            <span className="[font-family:var(--font-inter)] text-[12px] leading-[16px] text-[#99A1AF] uppercase">
              Term
            </span>
            <span className="[font-family:var(--font-space-grotesk)] text-[24px] leading-[32px] font-bold text-white">
              {currentCard.term}
            </span>
          </div>

          {/* Back face — definition */}
          <div className="absolute inset-0 flex [transform:rotateX(180deg)] flex-col gap-[8px] p-[33px] [backface-visibility:hidden]">
            <span className="[font-family:var(--font-inter)] text-[12px] leading-[16px] text-[#99A1AF] uppercase">
              Definition
            </span>
            <span className="[font-family:var(--font-inter)] text-[16px] leading-[24px] text-white">
              {currentCard.definition}
            </span>
          </div>
        </button>
      </div>

      {/* Counter */}
      <p className="text-center [font-family:var(--font-inter)] text-[14px] leading-[20px] text-[#99A1AF]">
        {completed} of {totalCards} done
      </p>

      {/* Action buttons */}
      <div className="flex justify-center gap-[12px]">
        <button
          type="button"
          onClick={handleGotIt}
          className="h-[44px] rounded-[8px] bg-[#155DFC] px-[12px] [font-family:var(--font-inter)] text-[14px] leading-[20px] text-white focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none"
        >
          Got it
        </button>
        <button
          type="button"
          onClick={handleReviewLater}
          className="h-[44px] rounded-[8px] bg-[#1E2939] px-[12px] [font-family:var(--font-inter)] text-[14px] leading-[20px] text-white focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:outline-none"
        >
          Review later
        </button>
      </div>
    </div>
  );
}
