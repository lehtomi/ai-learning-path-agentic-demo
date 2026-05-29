# PBI 02: `DiceRollerCard` client component, integration tests, and route page

## Directive

Create the three remaining files for the dice-roller widget: the server-component route `src/app/widgets/dice-roller/page.tsx`, the client component `src/app/widgets/dice-roller/DiceRollerCard.tsx`, and its test file `src/app/widgets/dice-roller/DiceRollerCard.test.tsx`. `DiceRollerCard.tsx` owns all four pieces of `useState` (`diceCount`, `sides`, `currentRoll`, `history`), renders the controls (dice count `<select>`, die sides `<select>`, Roll `<button>`), the results section (per-die badges and total sum, hidden until first roll), and the history section (prepend-and-slice capped at 5 entries, "No rolls yet" placeholder when empty). Visual literals match the Visual Contract in the spec exactly (card background, padding, typography, colors, focus rings). Every test that mounts the component installs a `console.error` spy and asserts zero calls (hydration guardrail). Do not hand-write `useMemo`/`useCallback` — the React Compiler handles memoization. No files outside `src/app/widgets/dice-roller/` are created or modified.

## Spec pointer

- .specs/dice-roller/spec.md#blueprint (Visual Contract, Decisions 1–4, Architecture)
- .specs/dice-roller/spec.md#contract (all remaining Definition of Done items; all Regression Guardrails; all Scenarios)

## Files in scope

- `src/app/widgets/dice-roller/page.tsx` (new, server component)
- `src/app/widgets/dice-roller/DiceRollerCard.tsx` (new, `"use client"`)
- `src/app/widgets/dice-roller/DiceRollerCard.test.tsx` (new)

## Acceptance (from spec Contract)

- [ ] `src/app/widgets/dice-roller/page.tsx` exists with no `"use client"` directive and renders `<DiceRollerCard />`.
- [ ] `src/app/widgets/dice-roller/DiceRollerCard.tsx` starts with `"use client"`.
- [ ] On initial mount, the dice count select has value `"1"` and the die sides select has value `"6"`.
- [ ] On initial mount, no result section is rendered (no die badges, no total sum display); verified by `queryByRole("list", { name: /results/i })` returning `null` or equivalent.
- [ ] On initial mount, the history section renders the text "No rolls yet"; verified by `getByText(/no rolls yet/i)`.
- [ ] The die sides select contains exactly the options `[4, 6, 8, 10, 12, 20]` and no others.
- [ ] The dice count select contains exactly the options `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]` and no others.
- [ ] Clicking the "Roll" button renders a result section containing exactly `N` die badges where `N` is the current dice count; verified with `diceCount = 3`.
- [ ] Each die badge displays a number in the range `[1, sides]`; verified with a deterministic injected `rand`.
- [ ] After clicking "Roll", the total sum display contains the arithmetic sum of all die badges; verified with a deterministic injected `rand`.
- [ ] Clicking "Roll" three times produces exactly 3 history entries.
- [ ] After 6 clicks of "Roll", the history section contains exactly 5 entries (oldest is dropped).
- [ ] Each history entry displays its roll configuration in the format `NdM` (e.g., `3d6`) and the total sum for that roll.
- [ ] The most recent roll appears as the first history entry (prepend order).
- [ ] Changing the dice count select to a new value and clicking "Roll" produces a result with the new count of die badges.
- [ ] Changing the die sides select to `20` and clicking "Roll" produces die badge values all in `[1, 20]`; verified with a deterministic injected `rand`.
- [ ] The Roll button `className` matches `/focus-visible:ring-2/` and `/focus-visible:ring-\[#3B82F6\]/`.
- [ ] The dice count select and die sides select each have a `className` matching `/focus-visible:ring-2/` and `/focus-visible:ring-\[#3B82F6\]/`.
- [ ] The card root element's `className` matches `/p-\[24px\]/` and `/rounded-\[10px\]/`.
- [ ] Every test that mounts `DiceRollerCard` installs a `console.error` spy before mounting and asserts the spy received zero calls.
- [ ] `DiceRollerCard.tsx` contains no inline `style` prop that assigns a JavaScript `number` to a CSS custom property.
- [ ] `DiceRollerCard.tsx` does not use `font-[var(--font-…)]` Tailwind shorthand; font-family is set as `[font-family:var(--font-…)]`.
- [ ] `DiceRollerCard.tsx` does not contain `useMemo` or `useCallback`.
- [ ] No file outside `src/app/widgets/dice-roller/` is created or modified.
- [ ] `npm run lint` exits `0`.
- [ ] `npm run test:run` exits `0` with no skipped tests and no `console.error` calls during any test that mounts `DiceRollerCard`.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios:
  - "Initial state on mount" (.specs/dice-roller/spec.md, Scenarios block)
  - "Roll with default settings"
  - "Roll with multiple dice"
  - "History accumulates up to 5 and then caps"
  - "History prepends most recent roll"
  - "History entry format"
  - "Changing dice count updates roll result"
  - "Changing die sides changes the valid range"
  - "Reload resets all state"
  - "No hydration mismatch on mount"
  - "Focus ring visible on Roll button"
  - "Die sides select offers only the fixed enumeration"

## Dependencies

- Requires: PBI 01 (`src/app/widgets/dice-roller/roll-dice.ts` must exist before `DiceRollerCard.tsx` can import it)

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update dice-roller` rather than improvising.
