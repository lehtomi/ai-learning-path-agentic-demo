import { FlashcardWidget } from "./FlashcardWidget";

export default function FlashcardPage() {
  return (
    <div className="flex flex-col gap-[32px]">
      {/* Page heading block */}
      <div className="flex flex-col gap-[8px]">
        <h1 className="bg-gradient-to-r from-[#51A2FF] to-[#AD46FF] bg-clip-text [font-family:var(--font-space-grotesk)] text-[36px] leading-[40px] font-bold text-transparent">
          Flashcard Study
        </h1>
        <p className="[font-family:var(--font-inter)] text-[16px] leading-[24px] text-[#99A1AF]">
          Click a card to flip it — mark it done or review it later.
        </p>
      </div>

      {/* Card area */}
      <FlashcardWidget />
    </div>
  );
}
