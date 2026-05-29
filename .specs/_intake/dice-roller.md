# Topic: Dice Roller Widget

## Sources

Raw signal (learner statement):
> "Dice roller widget. I want to pick how many dice (1–10) and how many sides each die has (common options: 4, 6, 8, 10, 12, 20), hit a Roll button, and see each die's result plus the total sum. Keep a short history of the last 5 rolls visible below. Single widget, client-side only, no persistence across reloads."

## Patterns

### P1: Input Controls — Dice Count & Sides
- Dice count: selectable range 1–10
- Die sides: predefined options (4, 6, 8, 10, 12, 20)
- Citation: "pick how many dice (1–10) and how many sides each die has (common options: 4, 6, 8, 10, 12, 20)"
- Observation: Die sides are not arbitrary — they are enumerated from a fixed menu, not a free numeric input.

### P2: Roll Action & Output
- Trigger: "hit a Roll button"
- Primary output: "each die's result plus the total sum"
- Citation: "hit a Roll button, and see each die's result plus the total sum"
- Observation: The learner wants both granular (per-die) and aggregate (total) results visible simultaneously.

### P3: Roll History
- Retention: "short history of the last 5 rolls"
- Location: "visible below" (implies below the roll button and current results)
- Scope: 5 rolls maximum
- Citation: "Keep a short history of the last 5 rolls visible below"
- Observation: History is bounded and likely ordered (most recent first or last).
- (hypothesis) History resets on page reload — the learner explicitly states "no persistence across reloads," which suggests history is held in volatile state (React state or similar).

### P4: Scope & Persistence Boundary
- Scope: "Single widget"
- Persistence: "client-side only, no persistence across reloads"
- Citation: "Single widget, client-side only, no persistence across reloads"
- Observation: No localStorage, sessionStorage, database, or server-side state. History is reset on every reload.
- (hypothesis) This widget does not depend on shared mutable state across other widgets and can be deleted in one `rm -rf`.

### P5: No Explicit UI Layout or Styling Preferences
- Observation: The signal specifies *what* to show (dice count, sides, roll button, results, history) but not *how* — no wireframe, design mockup, or layout preference referenced.
- (hypothesis) Layout and styling follow the app's default Tailwind conventions and dark theme (per `layout.tsx`).

## Open Questions

1. **History Entry Structure:** What metadata should each history entry display? (e.g., timestamp, roll timestamp, dice count + sides, the individual die results, the sum, or only the sum?)
2. **History Entry Order:** Should the most recent roll appear at the top or bottom of the history list?
3. **Input Control UI Shape:** Should dice count and die sides be dropdowns, radio buttons, spinners, or another pattern?
4. **Visual Separation of Results:** How should "each die's result" vs. "total sum" be laid out? (e.g., die results as a list, sum as a highlighted total below?)
5. **Initial State:** What are the default values for dice count and die sides when the widget first loads? (e.g., 1d6?)
6. **Empty History:** How should the history section appear when there are no rolls yet? (e.g., empty, a placeholder, hidden?)

## Candidate Problems

- **P1a:** Design and implement the dice-count and die-sides input controls using Tailwind + Next.js.
- **P2a:** Implement the roll calculation (generate N random integers between 1 and M, compute the sum).
- **P2b:** Display roll results (per-die list + sum) on the canvas after the Roll button is pressed.
- **P3a:** Implement a fixed-size (5-roll) history queue that displays all past rolls below the results.
- **P4a:** Ensure all state is client-side React state (no persistence); confirm the widget is self-contained and deletable.
