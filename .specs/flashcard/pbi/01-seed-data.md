# PBI 01: Seed data

## Directive

Create `src/app/widgets/flashcard/flashcards.ts` exporting a single `FLASHCARDS` constant — an array of exactly 5 objects conforming to `{ term: string; definition: string }`. The terms cover HTML, CSS, JavaScript, the DOM, and HTTP. The file is pure TypeScript with no imports from the rest of the codebase. It must never be mutated at runtime; consumers spread or slice it to derive working arrays.

Scope is limited to this one file. No component code, no route, no test file.

## Spec pointer

- .specs/flashcard/spec.md#decisions (Decision 5 — Seed content)
- .specs/flashcard/spec.md#architecture (flashcards.ts entry)
- .specs/flashcard/spec.md#regression-guardrails (FLASHCARDS constant never mutated)

## Files in scope

- `src/app/widgets/flashcard/flashcards.ts`

## Acceptance (from spec Contract)

- [ ] `src/app/widgets/flashcard/flashcards.ts` exists and exports a `FLASHCARDS` constant.
- [ ] `FLASHCARDS` is an array of exactly 5 objects, each with `term: string` and `definition: string` properties.
- [ ] The 5 terms span HTML, CSS, JavaScript, the DOM, and HTTP (one card per topic).
- [ ] The file contains no `"use client"` directive and no imports from other widget folders.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios: none assigned to this file directly; the DoD items above are the verification contract.

## Dependencies

- Requires: none

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update flashcard` rather than improvising.
