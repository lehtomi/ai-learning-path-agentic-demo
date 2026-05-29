# Feature: Dice Roller Widget

## Blueprint

### Context

The learner asked to "dice roller widget. I want to pick how many dice (1–10) and how many sides each die has (common options: 4, 6, 8, 10, 12, 20), hit a Roll button, and see each die's result plus the total sum. Keep a short history of the last 5 rolls visible below. Single widget, client-side only, no persistence across reloads." The widget is self-contained under `src/app/widgets/dice-roller/`, mounted by a server `page.tsx` and driven by a single client component `DiceRollerCard.tsx`. It inherits the shared page chrome from `src/app/layout.tsx` (background `#030712`, max-width `1280px`, padding) and requires no cross-widget imports or shared state.

The intake (`.specs/_intake/dice-roller.md`) surfaced six open questions about display layout, control shape, history order, initial state, empty history, and history entry metadata. This spec resolves all of them to their simplest defaults:

- **Initial state:** 1 die, 6 sides (1d6). No result visible; the history section shows an empty-state placeholder.
- **Dice count control:** a `<select>` element offering `1` through `10` as options.
- **Die sides control:** a `<select>` element offering the fixed enumeration `4, 6, 8, 10, 12, 20`.
- **Per-die results display:** a flex-wrapped row of individual die face values, each rendered as a small badge.
- **Total sum display:** a larger display value rendered below the per-die badges.
- **History entry structure:** each entry records the roll configuration (`NdM`) plus the individual die results and the total sum. Timestamp is omitted in v1.
- **History order:** most recent roll at the top (prepend on each roll).
- **Empty history:** a short placeholder text "No rolls yet" is visible when history is empty.

Because there is no Figma reference, the Visual Contract below is proposed from the design-contract template defaults.

### Visual Contract (proposed — confirm with learner)

All literals are drawn from `.specs/_templates/design-contract.md`. No values outside that template's option sets are introduced here.

**Card surface — Option A (Standard, Pomodoro-aligned)**
- Background: `#101828`
- Border: `1px solid #1E2939`
- Border radius: `10px`
- Padding: `24px` on all four sides (`p-[24px]`)
- Width: intrinsic (card fills the container up to max-width)

**Typography — Scale 2 (Compact)**
- Card title: Space Grotesk Bold `20px / 24px`
- Body / label text: Inter `14px / 20px`
- Die result badge value: Space Grotesk Bold `20px / 24px`
- Total sum display: Space Grotesk Bold `48px / 48px`
- Caption / secondary: Inter `12px / 16px`, color `#99A1AF`

**Spacing — Rhythm 1 (8-grid)**
- Gap between major card sections (controls → results → history): `gap-[32px]`
- Gap between grouped controls (label + select): `gap-[16px]` in a flex row
- Gap between die face badges: `gap-[8px]`
- Gap between history entries: `gap-[8px]`

**Color palette — Blue (default, Pomodoro-aligned)**
- Roll button: background `#155DFC`, text `#FFFFFF`, height `44px`, border radius `8px`
- Focus rings: `focus-visible:ring-2 focus-visible:ring-[#3B82F6]`
- Primary text: `#FFFFFF`
- Secondary text / labels: `#99A1AF`
- Die badge background: `#1E2939`
- Die badge text: `#FFFFFF`
- Total sum: `#FFFFFF`

**Button shape — Option C (Rectangle)**
- Height: `44px`, auto width, border radius `8px`
- Label: "Roll"

**Select controls**
- Height: `40px`, background `#0B1220`, border `1px solid #1E2939`, border radius `8px`
- Text: `#FFFFFF`, Inter `14px`
- Focus: `outline-none ring-2 ring-[#3B82F6]`

### Decisions

**Decision 1 (2026-05-29):** The die sides choices are the fixed enumeration `[4, 6, 8, 10, 12, 20]` — not a free numeric input. This matches the learner's stated "(common options: …)" phrasing.

**Decision 2 (2026-05-29):** History is bounded at 5 entries using a prepend-and-slice strategy: on each roll, the new entry is prepended to the array and the array is truncated to the first 5 elements. The oldest entry is silently dropped when the 6th roll occurs.

**Decision 3 (2026-05-29):** Random generation uses `Math.floor(Math.random() * sides) + 1` per die, where `Math.random` is injected as a parameter to the pure `rollDice` helper to allow deterministic testing. No `crypto.getRandomValues`.

**Decision 4 (2026-05-29):** All state (dice count, die sides, current roll result, history) lives in `DiceRollerCard.tsx` via `useState`. No persistence layer (`localStorage`, `sessionStorage`, URL params, server). Reloading the page resets everything to the initial state.

### Architecture

- **New files (created by this spec):**
  - `src/app/widgets/dice-roller/page.tsx` — server component route for `/widgets/dice-roller`; renders `<DiceRollerCard />` with no additional chrome.
  - `src/app/widgets/dice-roller/DiceRollerCard.tsx` — `"use client"` component owning: `diceCount` state (1–10, default `1`), `sides` state (one of `[4,6,8,10,12,20]`, default `6`), `currentRoll` state (`{ dice: number[]; total: number } | null`), `history` state (array of `{ config: string; dice: number[]; total: number }`, max 5 entries). Calls `rollDice(diceCount, sides)` on Roll button click. No persistence outside `useState`.
  - `src/app/widgets/dice-roller/roll-dice.ts` — pure helper `rollDice(count: number, sides: number, rand?: () => number): { dice: number[]; total: number }`. `rand` defaults to `Math.random`. Each element of `dice` is `Math.floor(rand() * sides) + 1`; `total` is the sum.
  - `src/app/widgets/dice-roller/roll-dice.test.ts` — unit tests for `rollDice` (result count, min/max per die, total equals sum, deterministic when rand is injected).
  - `src/app/widgets/dice-roller/DiceRollerCard.test.tsx` — Vitest + Testing Library coverage of the initial render, roll action, per-die badges, total sum display, history accumulation and cap, and a11y queries. Every test that mounts the component installs a `console.error` spy and asserts it receives zero calls (hydration guardrail).

- **No files outside `src/app/widgets/dice-roller/` are created or modified by this spec.** `src/app/layout.tsx` and `src/app/page.tsx` are left untouched.

- **Dependencies:**
  - `lucide-react` — already in the project (used by the pomodoro widget). Verify presence in `package.json` before adding.

- **Constraints:**
  - The widget must be fully deletable via `rm -rf src/app/widgets/dice-roller/` with zero impact on any other widget or route.
  - No import from any other widget folder (`src/app/widgets/pomodoro/`, etc.).
  - No addition to `src/lib/`.
  - `rollDice` must use only the injected `rand` (defaulting to `Math.random()`); no `crypto.getRandomValues`.
  - React Compiler is enabled (`next.config.ts → reactCompiler: true`); do not hand-write `useMemo` / `useCallback` for memoization.
  - No inline `style` prop that assigns a JavaScript `number` (not `string`) to a CSS custom property (Constitution hydration rule).
  - No `font-[var(--font-…)]` Tailwind shorthand for font-family; use `[font-family:var(--font-…)]` (Constitution hydration rule).
  - Die sides options are the fixed enumeration `[4, 6, 8, 10, 12, 20]`; no free numeric input.

## Contract

### Definition of Done

- [ ] `src/app/widgets/dice-roller/page.tsx` exists and is a server component (no `"use client"` directive on the file); it renders `<DiceRollerCard />`.
- [ ] `src/app/widgets/dice-roller/DiceRollerCard.tsx` exists and starts with `"use client"`.
- [ ] `src/app/widgets/dice-roller/roll-dice.ts` exports `rollDice(count: number, sides: number, rand?: () => number): { dice: number[]; total: number }`.
- [ ] `rollDice(3, 6)` always returns an object with `dice.length === 3` and each `dice[i]` in `[1, 6]` and `total === dice[0] + dice[1] + dice[2]`.
- [ ] `rollDice` with an injected deterministic `rand` returns consistent, testable results (verified by supplying `() => 0` and `() => 0.9999` and asserting the expected min/max per-die values).
- [ ] On initial mount, the dice count select has value `"1"` and the die sides select has value `"6"`.
- [ ] On initial mount, no result section is rendered (no die badges, no total sum display). Verified by `queryByRole("list", { name: /results/i })` returning `null` or equivalent.
- [ ] On initial mount, the history section renders text "No rolls yet". Verified by `getByText(/no rolls yet/i)`.
- [ ] Clicking the "Roll" button renders a result section containing exactly `N` die badges, where `N` is the current dice count. Verified by counting badge elements after a click with `diceCount = 3`.
- [ ] Each die badge displays a number in the range `[1, sides]`. Verified with a deterministic injected `rand`.
- [ ] After clicking "Roll", the total sum display contains the arithmetic sum of all die badges. Verified with a deterministic injected `rand`.
- [ ] The die sides select contains exactly the options `[4, 6, 8, 10, 12, 20]` and no others. Verified by querying all `<option>` elements within the sides select and asserting their values.
- [ ] The dice count select contains exactly the options `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]` and no others.
- [ ] Clicking "Roll" three times produces three history entries. Verified by querying history entry elements and asserting `length === 3`.
- [ ] After 6 clicks of "Roll", the history section contains exactly 5 entries (the oldest is dropped). Verified by querying history entry elements and asserting `length === 5`.
- [ ] Each history entry displays its roll configuration in the format `NdM` (e.g., `3d6`) and the total sum for that roll.
- [ ] Changing the dice count select to a new value and clicking "Roll" produces a result with the new count of die badges.
- [ ] Changing the die sides select to `20` and clicking "Roll" produces die badge values all in `[1, 20]` (verified with a deterministic injected `rand`).
- [ ] The Roll button has a visible `focus-visible:ring-2 focus-visible:ring-[#3B82F6]` focus ring (verified by `className` regex `/focus-visible:ring-2.*focus-visible:ring-\[#3B82F6\]/` or equivalent substring checks).
- [ ] The dice count select and die sides select each have a visible `focus-visible:ring-2 focus-visible:ring-[#3B82F6]` focus ring (same verification).
- [ ] The card root element's `className` matches `/p-\[24px\]/` and `/rounded-\[10px\]/`.
- [ ] `npm run test:run` exits `0` with no skipped tests and no `console.error` calls during any test that mounts `DiceRollerCard` (a `console.error` spy is installed in every such test).
- [ ] `npm run lint` exits `0`.
- [ ] No file outside `src/app/widgets/dice-roller/` is created or modified.

### Regression Guardrails

- Deleting `src/app/widgets/dice-roller/` leaves the rest of the repo in a passing `npm run test:run` state.
- `DiceRollerCard.tsx` must not contain any inline `style` prop that assigns a JavaScript `number` (not `string`) to a CSS custom property (Constitution hydration rule).
- `DiceRollerCard.tsx` must not use the `font-[var(--font-…)]` Tailwind shorthand for font-family; the canonical form is `[font-family:var(--font-…)]` (Constitution hydration rule).
- The die sides select must only ever render the fixed enumeration `[4, 6, 8, 10, 12, 20]` as options; introducing a free numeric input or any additional option is a regression unless this guardrail is amended in a future dated block.
- History must never exceed 5 entries regardless of the number of rolls; a 6th roll silently drops the oldest entry.
- `rollDice` must not import from or depend on any file outside `src/app/widgets/dice-roller/`.

### Scenarios

```gherkin
Scenario: Initial state on mount
  Given the user navigates to "/widgets/dice-roller"
  When the page mounts
  Then a select for dice count is visible with the selected value "1"
  And a select for die sides is visible with the selected value "6"
  And a button with accessible name "Roll" is visible
  And no die result badges are visible
  And no total sum display is visible
  And the text "No rolls yet" is visible in the history section

Scenario: Roll with default settings
  Given the widget is in its initial state (1 die, 6 sides)
  When the user clicks the "Roll" button
  Then a result section appears containing exactly 1 die badge
  And the die badge displays a number between 1 and 6 inclusive
  And a total sum display appears showing the same value as the single die badge
  And the history section contains exactly 1 entry
  And that entry displays the configuration "1d6" and the roll total

Scenario: Roll with multiple dice
  Given the user has selected dice count "3" and die sides "8"
  When the user clicks the "Roll" button
  Then the result section contains exactly 3 die badges
  And each badge displays a number between 1 and 8 inclusive
  And the total sum display shows the arithmetic sum of all three badge values

Scenario: History accumulates up to 5 and then caps
  Given the user has clicked "Roll" 6 times with any settings
  When the history section is inspected
  Then it contains exactly 5 entries
  And the oldest roll is no longer represented in the history

Scenario: History prepends most recent roll
  Given the user has clicked "Roll" once (result A) and then again (result B)
  When the history section is inspected
  Then the first history entry corresponds to result B (the most recent)
  And the second history entry corresponds to result A

Scenario: History entry format
  Given the user has selected 2 dice and 12 sides
  When the user clicks "Roll"
  Then the history entry contains the text "2d12"
  And the history entry displays the total sum for that roll

Scenario: Changing dice count updates roll result
  Given the user changes the dice count select to "5"
  When the user clicks the "Roll" button
  Then the result section contains exactly 5 die badges

Scenario: Changing die sides changes the valid range
  Given the user changes the die sides select to "20"
  When the user clicks the "Roll" button
  Then each die badge displays a number between 1 and 20 inclusive

Scenario: Reload resets all state
  Given the user has rolled and the history contains 3 entries
  When the page is reloaded (component is remounted with no external state)
  Then the dice count select shows "1"
  And the die sides select shows "6"
  And no die badges or total sum are visible
  And the text "No rolls yet" is visible in the history section

Scenario: No hydration mismatch on mount
  Given a console.error spy is installed before mounting DiceRollerCard
  When the component is mounted
  Then the spy receives zero calls matching /Hydration|did not match|server rendered HTML didn't match/i

Scenario: Focus ring visible on Roll button
  Given the card is rendered
  When the "Roll" button receives keyboard focus
  Then the button's className includes "focus-visible:ring-2" and "focus-visible:ring-[#3B82F6]"

Scenario: Die sides select offers only the fixed enumeration
  Given the card is rendered
  When the die sides select options are inspected
  Then the options are exactly [4, 6, 8, 10, 12, 20] and no others
```
