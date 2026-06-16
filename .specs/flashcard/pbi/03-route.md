# PBI 03: Route page

## Directive

Create `src/app/widgets/flashcard/page.tsx` as a server component (no `"use client"`) that serves the `/widgets/flashcard` route. It renders the page heading block ("Flashcard Study" title and subtitle) and mounts `<FlashcardWidget />`. All styling follows the Visual Contract literals in the spec: Space Grotesk Bold 36px gradient heading, Inter Regular 16px muted subtitle, 8px gap between heading and subtitle, 32px gap between the header block and the card area.

Scope is limited to this one file. It does not add new state, does not import from other widget folders, and does not carry a `"use client"` directive.

## Spec pointer

- .specs/flashcard/spec.md#architecture (page.tsx entry)
- .specs/flashcard/spec.md#visual-contract-proposed--confirm-with-learner (Page heading block)
- .specs/flashcard/spec.md#definition-of-done (DoD item 1, 14–16)
- .specs/flashcard/spec.md#regression-guardrails (no "use client" on page.tsx, no cross-widget imports)

## Files in scope

- `src/app/widgets/flashcard/page.tsx`

## Acceptance (from spec Contract)

- [ ] `src/app/widgets/flashcard/page.tsx` exists and contains no `"use client"` directive.
- [ ] The page renders a heading with the text `"Flashcard Study"` and a subtitle with the prescribed muted text.
- [ ] The page mounts `<FlashcardWidget />` imported from `./FlashcardWidget`.
- [ ] The file imports nothing from `src/app/widgets/` directories other than its own.
- [ ] `npm run lint` passes with no errors on the new file.
- [ ] `npm run build` succeeds (the route is reachable at `/widgets/flashcard`).

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run && npm run build`
- Scenarios: "Card starts on the front face showing the term" (Gherkin — the page must mount without error for this scenario to be reachable).

## Dependencies

- Requires: PBI 02 (FlashcardWidget.tsx must exist before page.tsx can import it)

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update flashcard` rather than improvising.
