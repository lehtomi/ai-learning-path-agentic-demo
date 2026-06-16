# PBI 02: Widget component and test suite

## Directive

Create `src/app/widgets/flashcard/FlashcardWidget.tsx` and its colocated test file `src/app/widgets/flashcard/FlashcardWidget.test.tsx`. These two files land as one atomic unit — the component is not considered done until its test suite passes.

`FlashcardWidget.tsx` is a `"use client"` component that owns all deck and flip state: `deck` (remaining cards array), `completed` (number), and `isFlipped` (boolean). It imports `FLASHCARDS` from `./flashcards`. It renders: the card as a focusable `<button type="button">` with CSS 3D flip animation; a counter matching `/\d+ of 5 done/`; "Got it" and "Review later" `<button type="button">` elements that never trigger a flip; and the session-complete screen once all cards are marked done. All styling uses Tailwind CSS v4 utilities as specified in the Visual Contract. No `useMemo`/`useCallback` are introduced.

`FlashcardWidget.test.tsx` covers the full scenario set from the spec: flip toggle, "Got it" counter increment, "Review later" no-increment, deferred card reappearance, end-of-deck completion screen, action buttons not triggering flip, and a `console.error` spy that fails if React emits a hydration warning during any mount.

Scope is limited to these two files. The route (`page.tsx`) is not created here.

## Spec pointer

- .specs/flashcard/spec.md#architecture (FlashcardWidget.tsx and FlashcardWidget.test.tsx entries)
- .specs/flashcard/spec.md#visual-contract-proposed--confirm-with-learner (all card, counter, button, session-complete literals)
- .specs/flashcard/spec.md#scenarios (all Gherkin scenarios)
- .specs/flashcard/spec.md#definition-of-done (DoD items 2–13, 15–16)

## Files in scope

- `src/app/widgets/flashcard/FlashcardWidget.tsx`
- `src/app/widgets/flashcard/FlashcardWidget.test.tsx`

## Acceptance (from spec Contract)

- [ ] `FlashcardWidget.tsx` carries `"use client"` as its first line.
- [ ] The card element is a `<button type="button">` whose `className` contains `transition`, `duration-[400ms]` (or `duration-400`), and `ease-in-out`.
- [ ] The flip transition is guarded with a `motion-safe:` variant so the duration is effectively zero when the user prefers reduced motion.
- [ ] Clicking the card toggles `isFlipped`; the flipped card's `className` contains a `rotate-x-180` (or equivalent Tailwind arbitrary) class.
- [ ] The counter text matches `/\d+ of 5 done/` and is queryable via `getByText`.
- [ ] Clicking "Got it" advances to the next card and increments the completed count by 1; the card resets to its front face.
- [ ] Clicking "Review later" advances to the next card without incrementing the completed count; the deferred card reappears later.
- [ ] After "Got it" on all 5 cards, `"Session complete!"` is visible and the card button and action buttons are absent from the DOM.
- [ ] Clicking "Got it" or "Review later" never applies the rotate class to the card (action buttons do not flip).
- [ ] The card button has `focus-visible:ring-2` and `focus-visible:ring-[#3B82F6]` in its `className`; both action buttons carry the same focus-ring classes.
- [ ] `backface-visibility: hidden` (or its Tailwind equivalent) is applied to both card faces.
- [ ] `FLASHCARDS` constant from `flashcards.ts` is never mutated; deck updates use derived copies.
- [ ] No `useMemo`/`useCallback` appear in `FlashcardWidget.tsx`.
- [ ] `FlashcardWidget.test.tsx` includes: flip toggle test, "Got it" counter test, "Review later" no-increment test, deferred-card-reappearance test, end-of-deck test, action-buttons-do-not-flip test, and a `console.error` spy on every mount.
- [ ] `npm run lint` passes with no errors on the new files.
- [ ] `npm run test:run` passes with no skipped tests.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios: all Gherkin scenarios in .specs/flashcard/spec.md#scenarios except "Deck resets on page reload" (browser-only, not testable under jsdom).

## Dependencies

- Requires: PBI 01 (flashcards.ts must exist before FlashcardWidget.tsx can import FLASHCARDS)

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update flashcard` rather than improvising.
