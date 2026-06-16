# Topic: Flashcard Study Widget

## Learner Decisions (resolving /challenge objections)

Captured 2026-06-16 in response to Critic objections after first `/challenge` pass.

- **[O1] End-of-deck behavior:** "Show 'Session complete'" — when the learner clicks 'Got it' on the last card, display a completion message/screen. The deck does not loop.
- **[O2] Counter semantics:** "Cards completed / total" — the numerator increments on 'Got it' only; 'Review later' does not advance the counter. Counter shows progress toward completing all cards (e.g. "3 of 5 done").
- **[O3+O6] Animation + flip axis:** "3D X-axis, ~400ms" — card rotates vertically (top-to-bottom) with CSS 3D perspective, easing over ~400ms ease-in-out. Assertable via `className` containing the transition utility.
- **[O4] Click/interaction surface:** "Card is a button, buttons outside" — the entire card area is a focusable `<button>` (click/Enter/Space flips). The 'Got it' and 'Review later' buttons live below the card and never trigger a flip.
- **[O5] Seed content:** Delegated to Dev — pick any 5 from {HTML, CSS, JavaScript, DOM, HTTP} with appropriate term/definition pairs.

## Sources

- Raw signal (user input, 2026-06-16): "Flashcard study widget. I want a UI that displays a single flashcard at a time. The front should show a 'Term' and the back should show the 'Definition'. When I click the card, it should flip over using a smooth CSS animation. Below the card, add two buttons: 'Got it' (moves to the next card) and 'Review later' (moves the card to the end of the deck). Start with a hardcoded array of 5 basic web development concepts. Show a counter like 'Card 1 of 5'. Single widget, client-side only, no persistence across reloads"

## Patterns

### Core Interaction Model

- **Single-card display loop:** "displays a single flashcard at a time" with explicit term/definition sides (quoted excerpt)
- **Flip animation on click:** "When I click the card, it should flip over using a smooth CSS animation" (quoted excerpt)
- **Card progression:** Two control buttons below the card for navigation
  - "Got it" button: advances to the next card (quoted excerpt)
  - "Review later" button: defers the card by moving it to the end of the deck (quoted excerpt)

### Data & State

- **Hardcoded, minimal dataset:** "Start with a hardcoded array of 5 basic web development concepts" (quoted excerpt)
- **No persistence:** "client-side only, no persistence across reloads" (quoted excerpt)
- **In-memory deck manipulation:** "Review later" implies runtime reordering of the card list

### UI Elements

- **Card display:** front side shows 'Term', back side shows 'Definition' (quoted excerpt)
- **Progress counter:** "Show a counter like 'Card 1 of 5'" (quoted excerpt)
- **Navigation buttons:** "Got it" and "Review later" (quoted excerpt)
- **Smooth CSS animation:** CSS (not JS-driven) flip effect (hypothesis: author favors CSS transitions/animations)

### Scope Boundary

- **Single widget:** "Single widget, client-side only" (quoted excerpt)
- **No cross-widget dependencies:** no mention of shared state, APIs, or integration with other widgets

## Open Questions

1. **Flip animation direction & perspective:** Does the card flip horizontally (left-to-right), vertically (top-to-bottom), or use 3D perspective? CSS provides multiple flip patterns; does the learner have a preference?
2. **Card progress on deck reorder:** When a card is moved to the end via "Review later", does the progress counter reset to "Card 1 of N" or continue from its current number? (e.g., if reviewing card 3 of 5, and it goes to the end, is the next displayed card #4, making it "Card 4 of 5", or does it restart at "Card 1 of 5"?)
3. **End-of-deck state:** What happens when the learner clicks "Got it" on the final card? Does the study session end, or does it loop back to the beginning?
4. **Definition of "smooth":** Animation duration? Easing function? (e.g., `cubic-bezier(...)`, `ease-in-out`)
5. **Content:** What are the 5 "basic web development concepts" to use as seed data? (e.g., HTML, CSS, JavaScript, DOM, HTTP)

## Candidate Problems

- **Problem 1:** Implement a single-card, client-side flashcard study UI with click-to-flip animation and deck navigation ("Got it" advances, "Review later" defers to end of deck).
- **Problem 2:** Render a progress counter ("Card X of Y") that updates as the learner navigates or defers cards.
- **Problem 3:** Style and animate the flip effect using CSS transitions, ensuring smooth visual feedback on interaction.
- **Problem 4:** Manage in-memory deck state (reordering cards when deferred, advancing to the next card, detecting when the study session completes).
