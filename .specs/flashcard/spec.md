# Feature: Flashcard Study Widget

## Blueprint

### Context

The learner wants a self-contained, client-side flashcard study UI for basic web development concepts. A single card is displayed at a time showing a term on its front face and a definition on its back face. Clicking the card flips it with a 3D CSS animation. Below the card, two buttons navigate the deck: "Got it" removes the card from the queue (incrementing the completion counter), and "Review later" defers the current card by appending it to the end of the deck (without incrementing the counter). The session ends when all cards have been marked "Got it." There is no persistence across page reloads; the deck resets to its hardcoded initial state on every load.

This widget lives at `src/app/widgets/flashcard/` and inherits the platform's shared chrome from `src/app/layout.tsx` (background `#030712`, max-width `1280px`, `48px` padding).

### Decisions

1. **End-of-deck behavior.** When the learner clicks "Got it" on the last card in the deck, a "Session complete" screen is displayed in place of the card and buttons. The deck does not loop. (From intake O1.)
2. **Counter semantics.** The counter displays `"<completed> of <total> done"` (e.g. `"3 of 5 done"`). `completed` increments only on "Got it"; clicking "Review later" leaves `completed` unchanged. `total` is always the initial deck size (5). (From intake O2.)
3. **Flip animation.** The card rotates on the X axis (vertical flip, top-to-bottom) using CSS 3D perspective. Duration is `~400ms`, easing `ease-in-out`. The front face is visible when `rotateX(0deg)` and the back face when `rotateX(180deg)`. The `backface-visibility: hidden` technique is used to hide the reverse face during rotation. (From intake O3/O6.)
4. **Card is an interactive button; action buttons are separate.** The full card area is a focusable `<button type="button">` that flips the card on click, Enter, or Space. The "Got it" and "Review later" `<button type="button">` elements live below the card and never trigger a flip. (From intake O4.)
5. **Seed content.** Five hardcoded flashcards covering: HTML, CSS, JavaScript, the DOM, and HTTP. Term/definition pairs are chosen by `@Dev`; no external content source is required. (From intake O5.)
6. **State is session-only.** All state is held in `useState` inside the widget's client component. Nothing is written to `localStorage`, `sessionStorage`, cookies, or the URL. Reloading the page resets the deck to its initial state.
7. **No cross-widget imports.** The widget folder (`src/app/widgets/flashcard/`) is self-contained and deletable in one `rm -rf`. It does not import from any other widget folder.

### Architecture

- **New files (created by this spec):**
  - `src/app/widgets/flashcard/page.tsx` — server component route at `/widgets/flashcard`. Renders the page heading and mounts `<FlashcardWidget />`.
  - `src/app/widgets/flashcard/FlashcardWidget.tsx` — `"use client"` component. Owns all deck and flip state: `deck` (remaining cards, array), `completed` (number), `isFlipped` (boolean). Renders the card, action buttons, counter, and session-complete screen.
  - `src/app/widgets/flashcard/FlashcardWidget.test.tsx` — Vitest + Testing Library tests covering flip, "Got it", "Review later", counter, end-of-deck, and a11y queries.
  - `src/app/widgets/flashcard/flashcards.ts` — exports the `FLASHCARDS` constant (array of `{ term: string; definition: string }`), 5 items.
- **Dependencies:**
  - Tailwind CSS v4 (PostCSS pipeline) for all styling.
  - No external libraries beyond what the platform already includes.
- **Constraints:**
  - `FlashcardWidget.tsx` must carry `"use client"` because it uses `useState`.
  - `page.tsx` must remain a server component (no `"use client"`).
  - The flip animation is driven entirely by CSS transitions; no JS animation library is used.
  - The CSS custom property `--progress` pattern from the Pomodoro widget is NOT used here; flip state is encoded as a boolean `isFlipped` applied as a Tailwind class.
  - `prefers-reduced-motion`: when the user prefers reduced motion, the flip transition must be instantaneous (duration `0`). Apply via a Tailwind `motion-safe:` variant on the transition utility.
  - No `useMemo`/`useCallback` for memoization — the React Compiler is enabled.

### Visual Contract (proposed — confirm with learner)

No Figma reference was provided. The following literals are derived from `.specs/_templates/design-contract.md`, defaulting to Pomodoro-aligned values for consistency with the existing widget.

**Page chrome** (owned by `src/app/layout.tsx`, not overridden):

- Background: `#030712`, max-width `1280px`, padding `48px`.

**Page heading:**

- Text: `"Flashcard Study"`, Space Grotesk Bold `36px / 40px`, gradient `linear-gradient(90deg, #51A2FF 0%, #AD46FF 100%)` clipped to text.
- Below heading: subtitle `"Click a card to flip it — mark it done or review it later."`, Inter Regular `16px / 24px`, color `#99A1AF`.
- Gap between heading and subtitle: `8px`.
- Gap between header block and card area: `32px` (Rhythm 1).

**Card:**

- Surface Option A: background `#101828`, border `1px solid #1E2939`, radius `10px`, padding `33px`.
- Fixed width `360px`. Height is intrinsic (content-driven), minimum `200px`.
- The card is rendered as a `<button>` with the above surface values applied.
- Front face label: `"Term"`, Inter Regular `12px / 16px`, color `#99A1AF`, uppercase.
- Front face term text: Space Grotesk Bold `24px / 32px`, color `#FFFFFF`.
- Back face label: `"Definition"`, Inter Regular `12px / 16px`, color `#99A1AF`, uppercase.
- Back face definition text: Inter Regular `16px / 24px`, color `#FFFFFF`.
- Focus ring: `focus-visible:ring-2 focus-visible:ring-[#3B82F6]`.

**Counter:**

- Text format: `"<N> of 5 done"`, Inter Regular `14px / 20px`, color `#99A1AF`, centered.
- Gap between card and counter: `16px`.

**Action buttons:**

- Layout: two buttons side by side, `gap-[12px]`, centered below the counter.
- Shape Option C — Rectangle: auto width × `44px` height, radius `8px`, `12px` horizontal padding.
- "Got it" (primary): background `#155DFC`, text `#FFFFFF`, Inter Regular `14px / 20px`.
- "Review later" (secondary): background `#1E2939`, text `#FFFFFF`, Inter Regular `14px / 20px`.
- Focus ring on both: `focus-visible:ring-2 focus-visible:ring-[#3B82F6]`.
- Gap between counter/buttons and session-complete area: `16px`.

**Session-complete screen:**

- Replaces the card, counter, and buttons area entirely.
- Heading: `"Session complete!"`, Space Grotesk Bold `24px / 32px`, color `#FFFFFF`, centered.
- Subtext: `"All 5 cards reviewed."`, Inter Regular `16px / 24px`, color `#99A1AF`, centered.
- Gap between heading and subtext: `8px`.

**Spacing rhythm (Rhythm 1, 8-grid):** primary gaps are `8px`, `16px`, `32px`.

**Color palette (Blue / Pomodoro-aligned):**

- Primary action: `#155DFC`.
- Secondary action / surface: `#1E2939`.
- Accent / focus: `#3B82F6`.
- Disabled text: `#6B7280`.

---

## Contract

### Definition of Done

- [ ] `src/app/widgets/flashcard/page.tsx` exists as a server component (no `"use client"`) and renders `<FlashcardWidget />`.
- [ ] `src/app/widgets/flashcard/FlashcardWidget.tsx` exists with `"use client"` directive.
- [ ] `src/app/widgets/flashcard/flashcards.ts` exports exactly 5 `{ term, definition }` objects in a `FLASHCARDS` constant.
- [ ] The card element is a `<button>` whose `className` contains `transition` and `duration-[400ms]` (or `duration-400`) and `ease-in-out`, assertable via `card.className`.
- [ ] Clicking the card toggles `isFlipped`; the flipped card's `className` contains a rotate class (e.g. `rotate-x-180` or equivalent Tailwind arbitrary value).
- [ ] The counter text matches `/\d+ of 5 done/` and is queryable via `getByText`.
- [ ] Clicking "Got it" advances to the next card; the counter's completed number increments by 1.
- [ ] Clicking "Review later" advances to the next card without incrementing the counter's completed number; the deferred card reappears later in the session.
- [ ] After clicking "Got it" on all 5 cards, the session-complete heading `"Session complete!"` is visible and the card button is not rendered.
- [ ] The "Got it" and "Review later" buttons are `<button type="button">` elements; clicking them does NOT flip the card (confirmed by observing `isFlipped` state does not change solely from an action-button click).
- [ ] The card button has `focus-visible:ring-2` and both action buttons have `focus-visible:ring-2` classes in their `className`.
- [ ] The transition utility includes a `motion-safe:` prefix (or equivalent `@media (prefers-reduced-motion: no-preference)` guard) so the flip is instantaneous when the user prefers reduced motion.
- [ ] `FlashcardWidget.test.tsx` exists with at minimum: flip toggle test, "Got it" counter test, "Review later" no-counter-increment test, end-of-deck test, and a `console.error` spy that fails the test suite if React emits a hydration warning during any mount.
- [ ] `npm run lint` passes with no errors on the new files.
- [ ] `npm run build` succeeds.
- [ ] `npm run test:run` passes with no skipped tests.

### Regression Guardrails

- The widget folder `src/app/widgets/flashcard/` imports nothing from `src/app/widgets/` directories other than its own (Constitution: no cross-widget imports).
- `src/app/widgets/flashcard/page.tsx` must not carry `"use client"` (Constitution: server components by default).
- No `// @ts-ignore`, no `--no-verify`, no skipped tests (Constitution: bypassing quality gates forbidden).
- `backface-visibility: hidden` (or its Tailwind equivalent) is applied to both card faces; the back face is not visible through the front face in any browser.
- The deck array mutated by "Got it" and "Review later" is a copy derived from state — the `FLASHCARDS` constant in `flashcards.ts` is never mutated at runtime.
- No `useMemo`/`useCallback` introduced (React Compiler is enabled — `next.config.ts` `reactCompiler: true`).
- CSS custom property assigned to an inline `style` prop uses a `string` value, not a bare `number` (Constitution: hydration-unsafe numeric custom-property pattern is forbidden).

### Scenarios

```gherkin
Scenario: Card starts on the front face showing the term
  Given the flashcard widget is loaded
  When the first card is displayed
  Then the card button is visible
  And the text of the first card's term is visible
  And the counter reads "0 of 5 done"

Scenario: Clicking the card flips it to show the definition
  Given the flashcard widget is loaded and the first card is showing its front face
  When the user clicks the card button
  Then the card's className contains a rotateX-180 class
  And the first card's definition text is rendered in the DOM

Scenario: Clicking the card a second time flips it back to the front
  Given the first card has been flipped to show its definition
  When the user clicks the card button again
  Then the card's className does not contain a rotateX-180 class

Scenario: "Got it" advances to the next card and increments the counter
  Given the flashcard widget is loaded and card 1 is displayed
  When the user clicks "Got it"
  Then the counter reads "1 of 5 done"
  And card 2's term is now displayed
  And the card is showing its front face (isFlipped is false)

Scenario: "Got it" does not flip the card before advancing
  Given the first card is displayed on its front face
  When the user clicks "Got it"
  Then the widget advances to card 2 without the card rotating (no flip class is applied before the transition)

Scenario: "Review later" advances to the next card without incrementing the counter
  Given the flashcard widget is loaded and card 1 is displayed
  When the user clicks "Review later"
  Then the counter still reads "0 of 5 done"
  And card 2's term is now displayed

Scenario: Deferred card reappears at the end of the deck
  Given the flashcard widget is loaded and card 1 has been deferred via "Review later"
  When the user clicks "Got it" on cards 2, 3, 4, and 5 in sequence
  Then card 1 (the previously deferred card) is displayed again

Scenario: Session completes when the last card is marked "Got it"
  Given the flashcard widget is loaded
  When the user clicks "Got it" on all 5 cards in sequence
  Then the text "Session complete!" is visible
  And the card button is not in the DOM
  And the "Got it" and "Review later" buttons are not in the DOM

Scenario: Action buttons do not flip the card
  Given the first card is displayed on its front face
  When the user clicks "Got it"
  Then the card does not receive the rotateX-180 class at any point during the "Got it" action

Scenario: Deck resets on page reload
  Given the user has navigated through 3 cards
  When the page is reloaded
  Then the counter reads "0 of 5 done"
  And the first card's term is displayed

Scenario: Flip animation is suppressed under prefers-reduced-motion
  Given the user has set their OS to "reduce motion"
  When the card button is clicked
  Then the card's className contains the motion-safe transition guard
  And no animated transition plays (duration is effectively zero)
```
