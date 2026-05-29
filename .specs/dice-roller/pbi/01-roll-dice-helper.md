# PBI 01: Pure `rollDice` helper and unit tests

## Directive

Create the pure helper `src/app/widgets/dice-roller/roll-dice.ts` and its colocated test file `src/app/widgets/dice-roller/roll-dice.test.ts`. The helper must accept a count, a sides value, and an optional `rand` parameter (defaulting to `Math.random`), return `{ dice: number[]; total: number }`, and use only the injected `rand` — no `crypto.getRandomValues`, no imports outside the widget folder, no React dependency. The test file exercises result count, per-die min/max (using injected deterministic `rand`), total-equals-sum invariant, and the default-`rand` smoke path. No files outside `src/app/widgets/dice-roller/` are created or modified by this PBI.

## Spec pointer

- .specs/dice-roller/spec.md#architecture (Architecture — `roll-dice.ts` and `roll-dice.test.ts` entries)
- .specs/dice-roller/spec.md#contract (Definition of Done: `rollDice` items; Regression Guardrails: `rollDice` isolation)

## Files in scope

- `src/app/widgets/dice-roller/roll-dice.ts` (new)
- `src/app/widgets/dice-roller/roll-dice.test.ts` (new)

## Acceptance (from spec Contract)

- [ ] `src/app/widgets/dice-roller/roll-dice.ts` exports `rollDice(count: number, sides: number, rand?: () => number): { dice: number[]; total: number }`.
- [ ] `rollDice(3, 6)` always returns an object with `dice.length === 3`, each `dice[i]` in `[1, 6]`, and `total === dice[0] + dice[1] + dice[2]`.
- [ ] `rollDice(1, 6, () => 0)` returns `{ dice: [1], total: 1 }` (floor(0 * 6) + 1 = 1).
- [ ] `rollDice(1, 6, () => 0.9999)` returns `{ dice: [6], total: 6 }` (floor(0.9999 * 6) + 1 = 6).
- [ ] `rollDice(1, 20, () => 0.9999)` returns `{ dice: [20], total: 20 }`.
- [ ] `rollDice` does not import from any file outside `src/app/widgets/dice-roller/`.
- [ ] No file outside `src/app/widgets/dice-roller/` is created or modified.
- [ ] `npm run lint` exits `0`.
- [ ] `npm run test:run` exits `0` with no skipped tests (the two new test files pass; no existing tests regress).

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios:
  - "Roll with default settings" (.specs/dice-roller/spec.md, Scenarios block) — pure helper invariants
  - "Roll with multiple dice" — result count and total correctness
  - "Changing die sides changes the valid range" — per-die max boundary

## Dependencies

- Requires: none

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update dice-roller` rather than improvising.
