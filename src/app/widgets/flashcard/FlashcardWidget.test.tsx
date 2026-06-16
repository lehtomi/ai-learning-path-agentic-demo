import { describe, it, expect, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { FlashcardWidget } from "./FlashcardWidget";
import { FLASHCARDS } from "./flashcards";

function getCardButton(): HTMLButtonElement {
  return screen.getByRole("button", {
    name: /show (term|definition)/i,
  }) as HTMLButtonElement;
}

function getGotItButton(): HTMLButtonElement {
  return screen.getByRole("button", { name: /got it/i }) as HTMLButtonElement;
}

function getReviewLaterButton(): HTMLButtonElement {
  return screen.getByRole("button", {
    name: /review later/i,
  }) as HTMLButtonElement;
}

function mountWithConsoleSpy() {
  const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  const result = render(<FlashcardWidget />);
  const hydrationRegex =
    /Hydration|did not match|server rendered HTML didn't match/i;
  for (const call of errorSpy.mock.calls) {
    const first = call[0];
    if (typeof first === "string") {
      expect(first).not.toMatch(hydrationRegex);
    }
  }
  errorSpy.mockRestore();
  return result;
}

describe("FlashcardWidget", () => {
  it("mounts without a hydration warning (console.error spy)", () => {
    mountWithConsoleSpy();
  });

  it("shows the first card term on the front face at startup", () => {
    mountWithConsoleSpy();
    expect(screen.getByText(FLASHCARDS[0].term)).toBeInTheDocument();
    expect(screen.getByText(/0 of 5 done/)).toBeInTheDocument();
  });

  it("counter text matches /\\d+ of 5 done/ format", () => {
    mountWithConsoleSpy();
    expect(screen.getByText(/\d+ of 5 done/)).toBeInTheDocument();
  });

  it("card button className contains transition, duration-[400ms], and ease-in-out (via motion-safe)", () => {
    mountWithConsoleSpy();
    const card = getCardButton();
    expect(card.className).toMatch(/motion-safe:transition/);
    expect(card.className).toMatch(/motion-safe:duration-\[400ms\]/);
    expect(card.className).toMatch(/motion-safe:ease-in-out/);
  });

  it("clicking the card toggles isFlipped — className gets rotateX(180deg) class", () => {
    mountWithConsoleSpy();
    const card = getCardButton();
    // Front face: no rotateX(180deg) on the outer button
    expect(card.className).not.toMatch(/rotateX\(180deg\)/);

    act(() => {
      card.click();
    });
    // Flipped: className contains rotateX(180deg)
    expect(card.className).toMatch(/rotateX\(180deg\)/);
  });

  it("clicking the card a second time flips it back to front", () => {
    mountWithConsoleSpy();
    const card = getCardButton();

    act(() => {
      card.click();
    });
    expect(card.className).toMatch(/rotateX\(180deg\)/);

    act(() => {
      card.click();
    });
    // Back to front: no rotateX(180deg) transform on the outer button
    expect(card.className).not.toMatch(/\[transform:rotateX\(180deg\)\]/);
  });

  it('"Got it" advances to the next card and increments the counter by 1', () => {
    mountWithConsoleSpy();
    // Initially showing card 0
    expect(screen.getByText(FLASHCARDS[0].term)).toBeInTheDocument();
    expect(screen.getByText(/0 of 5 done/)).toBeInTheDocument();

    act(() => {
      getGotItButton().click();
    });

    expect(screen.getByText(/1 of 5 done/)).toBeInTheDocument();
    expect(screen.getByText(FLASHCARDS[1].term)).toBeInTheDocument();
  });

  it('"Got it" resets the card to its front face (isFlipped becomes false)', () => {
    mountWithConsoleSpy();
    const card = getCardButton();

    // Flip first
    act(() => {
      card.click();
    });
    expect(card.className).toMatch(/rotateX\(180deg\)/);

    // Got it should advance and reset flip
    act(() => {
      getGotItButton().click();
    });

    // After advancing, new card should show the front face
    const newCard = getCardButton();
    expect(newCard.className).not.toMatch(/\[transform:rotateX\(180deg\)\]/);
    expect(screen.getByText(/1 of 5 done/)).toBeInTheDocument();
  });

  it('"Review later" advances to the next card without incrementing the counter', () => {
    mountWithConsoleSpy();
    expect(screen.getByText(FLASHCARDS[0].term)).toBeInTheDocument();
    expect(screen.getByText(/0 of 5 done/)).toBeInTheDocument();

    act(() => {
      getReviewLaterButton().click();
    });

    // Counter stays at 0
    expect(screen.getByText(/0 of 5 done/)).toBeInTheDocument();
    // Card 2 (index 1) is now shown
    expect(screen.getByText(FLASHCARDS[1].term)).toBeInTheDocument();
  });

  it("deferred card reappears at the end of the deck after deferring card 1", () => {
    mountWithConsoleSpy();
    // Defer card 0 (FLASHCARDS[0])
    act(() => {
      getReviewLaterButton().click();
    });

    // Got it on cards 1, 2, 3, 4 (indices 1-4)
    for (let i = 1; i < 5; i++) {
      expect(screen.getByText(FLASHCARDS[i].term)).toBeInTheDocument();
      act(() => {
        getGotItButton().click();
      });
    }

    // Now the deferred card 0 should appear again
    expect(screen.getByText(FLASHCARDS[0].term)).toBeInTheDocument();
    expect(screen.getByText(/4 of 5 done/)).toBeInTheDocument();
  });

  it('session completes after "Got it" on all 5 cards — shows "Session complete!" and no card/action buttons', () => {
    mountWithConsoleSpy();

    for (let i = 0; i < 5; i++) {
      act(() => {
        getGotItButton().click();
      });
    }

    expect(screen.getByText("Session complete!")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /show (term|definition)/i }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: /got it/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /review later/i })).toBeNull();
  });

  it('action buttons ("Got it" and "Review later") do not flip the card — no rotateX(180deg) class appears', () => {
    mountWithConsoleSpy();
    const card = getCardButton();

    // Ensure front face
    expect(card.className).not.toMatch(/\[transform:rotateX\(180deg\)\]/);

    act(() => {
      getGotItButton().click();
    });
    // After "Got it", card advances — new card should be on front face
    const newCard = getCardButton();
    expect(newCard.className).not.toMatch(/\[transform:rotateX\(180deg\)\]/);
  });

  it("card button and both action buttons have focus-visible:ring-2 and focus-visible:ring-[#3B82F6] classes", () => {
    mountWithConsoleSpy();
    const card = getCardButton();
    const gotIt = getGotItButton();
    const reviewLater = getReviewLaterButton();

    expect(card.className).toContain("focus-visible:ring-2");
    expect(card.className).toContain("focus-visible:ring-[#3B82F6]");
    expect(gotIt.className).toContain("focus-visible:ring-2");
    expect(gotIt.className).toContain("focus-visible:ring-[#3B82F6]");
    expect(reviewLater.className).toContain("focus-visible:ring-2");
    expect(reviewLater.className).toContain("focus-visible:ring-[#3B82F6]");
  });

  it("both card faces have [backface-visibility:hidden] in className", () => {
    const { container } = mountWithConsoleSpy();
    const faces = container.querySelectorAll(
      "[class*='backface-visibility:hidden']",
    );
    expect(faces.length).toBe(2);
  });
});
